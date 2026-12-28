using System.Security.Cryptography;
using System.Text;

namespace RemoteTerm.Mesh;

public sealed record RegionEntry(string name, int depth, bool flood_allowed, bool is_home);

public static class Regions
{
    /// <summary>"", "0" a "*" = bez regionu, jinak "#název".</summary>
    public static string Normalize(string? name)
    {
        var s = (name ?? "").Trim();
        return s is "" or "0" or "*" ? "" : "#" + s.TrimStart('#').Trim();
    }

    public static byte[] Key(string name) => SHA256.HashData(Encoding.UTF8.GetBytes(Normalize(name)))[..16];

    public static int TransportCode(string name, int payloadType, byte[] payload)
    {
        var mac = HMACSHA256.HashData(Key(name), (byte[])[(byte)payloadType, .. payload]);
        int code = mac[0] | (mac[1] << 8);
        return code == 0 ? 1 : code == 0xFFFF ? 0xFFFE : code;
    }

    static bool ValidName(string s) => s == "*" || (s.Length > 0 && s.All(c => c is '-' or '$' or '#' || char.IsAsciiDigit(c) || c >= 'A'));

    /// <summary>Výpis příkazu "region": odsazený strom, " F" = povolený flood, "^" = domovský region.</summary>
    public static List<RegionEntry> Parse(string dump)
    {
        var result = new List<RegionEntry>();
        foreach (var raw in dump.Split('\n'))
        {
            var line = raw.TrimEnd('\r', ' ');
            int depth = line.Length - line.TrimStart(' ').Length;
            var name = line.Trim();
            bool flood = name.EndsWith(" F", StringComparison.Ordinal);
            if (flood) name = name[..^2].TrimEnd();
            bool home = name.EndsWith('^');
            if (home) name = name[..^1];
            if (ValidName(name)) result.Add(new RegionEntry(name, depth, flood, home));
        }
        return result;
    }
}
