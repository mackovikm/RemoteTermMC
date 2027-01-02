using System.Text;
using RemoteTerm.Data;
using RemoteTerm.Radio;

namespace RemoteTerm.Mesh;

/// <summary>Přímo slyšitelné uzly: z odpovědí na vyhledávání a ze zachycených advertů bez přeposlání.</summary>
public sealed partial class RadioService
{
    const int PayloadAdvert = 4;
    const int MaxNeighbors = 500;

    public sealed record Neighbor(string public_key, string? name, string node_type,
        double? snr_there, long? snr_there_at, double? snr_back, int? rssi, long heard_at);

    readonly Dictionary<string, Neighbor> _neighbors = new();

    static string NodeType(int type) => type switch { 1 => "companion", 2 => "repeater", 3 => "room", 4 => "sensor", _ => "unknown" };

    public List<Neighbor> Neighborhood()
    {
        Neighbor[] all;
        lock (_neighbors) all = [.. _neighbors.Values];
        // Jméno mohlo přibýt do kontaktů až po prvním zachycení
        return all.Select(n => store.Contact(n.public_key)?.StrN("name") is { } name ? n with { name = name } : n)
            .OrderByDescending(n => n.heard_at).ThenByDescending(n => n.snr_back).ToList();
    }

    /// <summary>snrThere = jak uzel slyšel nás; známe ho jen z odpovědi na vyhledávání.</summary>
    void Heard(string key, string? name, string type, double snrBack, int rssi, double? snrThere = null)
    {
        long now = Store.Now;
        lock (_neighbors)
        {
            _neighbors.TryGetValue(key, out var old);
            if (old is null && _neighbors.Count >= MaxNeighbors)
                _neighbors.Remove(_neighbors.MinBy(x => x.Value.heard_at).Key);
            _neighbors[key] = new Neighbor(key, name ?? old?.name, type, snrThere ?? old?.snr_there,
                snrThere is null ? old?.snr_there_at : now, snrBack, rssi, now);
        }
    }

    /// <summary>
    /// Advert přijatý bez jediného skoku jde přímo od odesílatele, takže SNR a RSSI patří jemu.
    /// Data: klíč(32) | čas(4) | podpis(64) | příznaky | [poloha 8] | [2] | [2] | [jméno]
    /// </summary>
    void HearAdvert(Packet packet, double snr, int rssi)
    {
        // Transport kód 0 = sdílený kontakt: advert vyslal někdo jiný než uzel, který popisuje
        if (packet.PayloadType != PayloadAdvert || packet.HopCount != 0 || packet.TransportCode == 0) return;
        var data = packet.Payload;
        if (data.Length < 101) return;
        int flags = data[100], o = 101;
        if ((flags & 0x10) != 0) o += 8;
        if ((flags & 0x20) != 0) o += 2;
        if ((flags & 0x40) != 0) o += 2;
        string? name = (flags & 0x80) != 0 && o < data.Length ? Bin.Str(data.AsSpan(o)) : null;
        var key = Hex.Lower(data.AsSpan(0, 32));
        if (key == Self?.PublicKey) return;
        Heard(key, string.IsNullOrEmpty(name) ? null : name, NodeType(flags & 0x0F), snr, rssi);
    }
}
