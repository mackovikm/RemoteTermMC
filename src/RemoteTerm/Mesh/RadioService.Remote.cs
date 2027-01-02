using System.Buffers.Binary;
using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading.Channels;
using RemoteTerm.Api;
using RemoteTerm.Data;
using RemoteTerm.Radio;
using Json = System.Collections.Generic.Dictionary<string, object?>;

namespace RemoteTerm.Mesh;

/// <summary>Operace se vzdálenými uzly: repeatery, telemetrie, trace, cesty, objevování a regiony.</summary>
public sealed partial class RadioService
{
    // Firmware si pamatuje jen jeden rozpracovaný dotaz, proto běží vždy jen jedna vzdálená operace
    readonly SemaphoreSlim _remote = new(1, 1);
    volatile CliWaiter? _cli;

    sealed record CliWaiter(string Prefix)
    {
        public Channel<QueuedMessage> Replies { get; } = Channel.CreateUnbounded<QueuedMessage>();
    }

    async Task<T> Remote<T>(Func<RadioClient, Task<T>> action)
    {
        Require();
        await _remote.WaitAsync();
        try { return await action(Require()); }
        finally { _remote.Release(); }
    }

    static TimeSpan Wait(SentInfo sent, double min = 10, double max = 45) =>
        TimeSpan.FromSeconds(Math.Clamp(sent.SuggestedTimeout.TotalSeconds * 1.2 + 1, min, max));

    /// <summary>Rádio musí uzel znát; ručně nastavenou cestu mu pošleme znovu.</summary>
    async Task EnsureOnRadio(RadioClient client, Row contact)
    {
        var key = contact.Str("public_key");
        if (contact.LongN("route_override_len") is not null || await client.GetContact(key) is null)
        {
            await client.AddOrUpdateContact(ToRadio(contact));
            store.Db.Execute("UPDATE contacts SET on_radio = 1 WHERE public_key = ?", key);
        }
    }

    // ---------- přihlášení ----------
    public Task<(string Status, bool Authenticated, string? Message)> Login(Row contact, string password) => Remote(async client =>
    {
        var key = contact.Str("public_key");
        await EnsureOnRadio(client, contact);
        var prefix = Convert.FromHexString(key[..12]);
        using var replies = client.Listen(f => f[0] is Resp.PushLoginOk or Resp.PushLoginFail && f.Length >= 8 && f.AsSpan(2, 6).SequenceEqual(prefix));
        for (int attempt = 0; ; attempt++)
        {
            var sent = await client.SendLogin(key, password);
            var name = contact.StrN("name") ?? key[..12];
            events.Add("info", sent.Flood ? "Login to {name} sent (flood), waiting for the reply…" : "Login to {name} sent (direct), waiting for the reply…", ("name", name));
            if (await replies.Next(Wait(sent)) is { } reply)
            {
                if (reply[0] != Resp.PushLoginOk)
                {
                    events.Add("error", "Push: login to {name} was refused.", ("name", name));
                    return ("error", false, "Uzel přihlášení odmítl (zkontrolujte heslo)");
                }
                if (reply.Length >= 14)
                    events.Add("ok", "Push: logged in to {name} (permissions {perms}, ACL {acl}, firmware level {level})",
                        ("name", name), ("perms", reply[1]), ("acl", reply[12]), ("level", reply[13]));
                else events.Add("ok", "Push: logged in to {name}", ("name", name));
                return ("ok", true, (string?)null);
            }
            if (attempt > 0 || sent.Flood) events.Add("warn", "{name} did not answer the login.", ("name", name));
            // Cesta mohla zastarat: zahodit ji a zkusit jednou floodem
            if (attempt > 0 || sent.Flood) return ("timeout", false, "Uzel neodpověděl (nedostupný, nebo špatné heslo)");
            await client.ResetPath(key);
        }
    });

    // ---------- binární dotazy ----------
    async Task<byte[]?> Binary(RadioClient client, string key, byte type, byte[] data)
    {
        using var replies = client.Listen(f => f[0] == Resp.PushBinary && f.Length >= 6);
        var sent = await client.SendBinary(key, type, data);
        return await Tagged(replies, sent);
    }

    static async Task<byte[]?> Tagged(RadioClient.Listener replies, SentInfo sent)
    {
        var deadline = DateTime.UtcNow + Wait(sent);
        while (await replies.Next(deadline - DateTime.UtcNow) is { } f)
            if (Hex.Lower(f.AsSpan(2, 4)) == sent.ExpectedAck) return f[6..];
        return null;
    }

    static ApiException NoAnswer(int status = 422) => new(status, "Uzel neodpověděl");

    public Task<Json> RepeaterStatus(Row contact) => Remote(client => Status(client, contact));

    async Task<Json> Status(RadioClient client, Row contact)
    {
        await EnsureOnRadio(client, contact);
        var d = await Binary(client, contact.Str("public_key"), 1, []);
        if (d is not { Length: >= 52 }) throw NoAnswer();
        int U16(int o) => BinaryPrimitives.ReadUInt16LittleEndian(d.AsSpan(o));
        int S16(int o) => BinaryPrimitives.ReadInt16LittleEndian(d.AsSpan(o));
        uint U32(int o) => Bin.U32(d.AsSpan(o));
        bool room = contact.Long("type") == 3;
        return new Json
        {
            ["battery_volts"] = U16(0) / 1000.0, ["tx_queue_len"] = U16(2), ["noise_floor_dbm"] = S16(4),
            ["last_rssi_dbm"] = S16(6), ["packets_received"] = U32(8), ["packets_sent"] = U32(12),
            ["airtime_seconds"] = U32(16), ["uptime_seconds"] = U32(20), ["sent_flood"] = U32(24),
            ["sent_direct"] = U32(28), ["recv_flood"] = U32(32), ["recv_direct"] = U32(36), ["full_events"] = U16(40),
            ["last_snr_db"] = S16(42) / 4.0, ["direct_dups"] = U16(44), ["flood_dups"] = U16(46),
            // Room server má na tomto místě místo příjmového času a chyb dvě počítadla příspěvků
            ["rx_airtime_seconds"] = room ? null : U32(48), ["recv_errors"] = !room && d.Length >= 56 ? U32(52) : null,
            ["posted"] = room ? U16(48) : null, ["post_pushes"] = room ? U16(50) : null
        };
    }

    public Task<List<LppSensor>> Telemetry(Row contact, int noAnswerStatus = 422) => Remote(client => Sensors(client, contact, noAnswerStatus));

    async Task<List<LppSensor>> Sensors(RadioClient client, Row contact, int noAnswerStatus)
    {
        await EnsureOnRadio(client, contact);
        return await Binary(client, contact.Str("public_key"), 3, []) is { } d ? Lpp.Decode(d) : throw NoAnswer(noAnswerStatus);
    }

    public static object ScalarSensors(IEnumerable<LppSensor> sensors) =>
        sensors.Where(s => s.value is double).Select(s => new { s.channel, s.type_name, s.value }).ToList();

    public Task<(List<(string Prefix, int Ago, double Snr)> Items, int Total)> Neighbors(Row contact) => Remote(async client =>
    {
        await EnsureOnRadio(client, contact);
        var items = new List<(string, int, double)>();
        int total = 0;
        // Stránkování: jedna odpověď pojme jen část sousedů
        for (int page = 0; page < 20; page++)
        {
            var request = new byte[10];
            request[1] = 255;                                                     // počet
            BinaryPrimitives.WriteUInt16LittleEndian(request.AsSpan(2), (ushort)items.Count);
            request[5] = 4;                                                       // délka prefixu klíče
            RandomNumberGenerator.Fill(request.AsSpan(6));
            var d = await Binary(client, contact.Str("public_key"), 6, request);
            if (d is not { Length: >= 4 }) { if (page == 0) throw NoAnswer(); break; }
            total = BinaryPrimitives.ReadInt16LittleEndian(d);
            int count = BinaryPrimitives.ReadInt16LittleEndian(d.AsSpan(2));
            int before = items.Count;
            for (int i = 0, o = 4; i < count && o + 9 <= d.Length; i++, o += 9)
                items.Add((Hex.Lower(d.AsSpan(o, 4)), Bin.I32(d.AsSpan(o + 4)), (sbyte)d[o + 8] / 4.0));
            if (items.Count == before || items.Count >= total) break;
        }
        return (items, total);
    });

    public Task<List<(string Prefix, int Permission)>> Acl(Row contact) => Remote(async client =>
    {
        await EnsureOnRadio(client, contact);
        var d = await Binary(client, contact.Str("public_key"), 5, [0, 0]) ?? throw NoAnswer();
        var list = new List<(string, int)>();
        for (int o = 0; o + 7 <= d.Length; o += 7)
            if (d.AsSpan(o, 6).IndexOfAnyExcept((byte)0) >= 0) list.Add((Hex.Lower(d.AsSpan(o, 6)), d[o + 6]));
        return list;
    });

    /// <summary>Verze firmwaru, jméno a informace o majiteli (oddělené řádky).</summary>
    public Task<(string? Version, string? Name, string? Owner)> OwnerInfo(Row contact) => Remote(async client =>
    {
        await EnsureOnRadio(client, contact);
        var d = await Binary(client, contact.Str("public_key"), 7, []) ?? throw NoAnswer();
        var parts = Bin.Str(d).Split('\n', 3);
        return ((string?)parts[0], parts.Length > 1 ? parts[1] : null, parts.Length > 2 ? parts[2] : null);
    });

    // ---------- textové příkazy (CLI) ----------
    public Task<List<QueuedMessage?>> Cli(Row contact, IReadOnlyList<string> commands, int seconds = 10) =>
        Remote(client => RunCli(client, contact, commands, seconds));

    async Task<List<QueuedMessage?>> RunCli(RadioClient client, Row contact, IReadOnlyList<string> commands, int seconds)
    {
        await EnsureOnRadio(client, contact);
        var key = contact.Str("public_key");
        var replies = new List<QueuedMessage?>();
        uint last = 0;
        foreach (var command in commands)
        {
            await DrainMessages(client);                      // staré zprávy ve frontě rádia
            var waiter = new CliWaiter(key[..12]);
            _cli = waiter;
            try
            {
                // Uzel zahazuje příkazy se stejným nebo starším časem
                last = Math.Max((uint)Store.Now, last + 1);
                await client.SendCli(key, command, last);
                using var cts = CancellationTokenSource.CreateLinkedTokenSource(client.Disconnected);
                cts.CancelAfter(TimeSpan.FromSeconds(seconds));
                try { replies.Add(await waiter.Replies.Reader.ReadAsync(cts.Token)); }
                catch (OperationCanceledException) { replies.Add(null); }
            }
            finally { _cli = null; }
            if (commands.Count > 1) await Task.Delay(250);
        }
        return replies;
    }

    public static string? CliText(QueuedMessage? m)
    {
        if (m is null) return null;
        var text = m.Text;
        return text.StartsWith("> ", StringComparison.Ordinal) ? text[2..] : text;
    }

    // ---------- trace a cesty ----------
    public Task<(List<(string Hash, double Snr)> Hops, double LastSnr, double Timeout)?> Trace(int flags, byte[] path, double? wait = null) =>
        Remote(async client =>
        {
            uint tag = (uint)Random.Shared.Next(1, int.MaxValue);
            using var replies = client.Listen(f => f[0] == Resp.PushTrace && f.Length >= 13 && Bin.U32(f.AsSpan(4)) == tag);
            var sent = await client.SendTrace(tag, flags, path);
            double seconds = wait ?? Math.Clamp(sent.SuggestedTimeout.TotalSeconds * 1.2, 5, 30);
            if (await replies.Next(TimeSpan.FromSeconds(seconds)) is not { } f) return default((List<(string, double)>, double, double)?);
            int length = f[2], width = 1 << (f[3] & 3), count = length / width;
            if (f.Length < 12 + length + count + 1) return null;
            var hops = new List<(string, double)>();
            for (int i = 0; i < count; i++)
                hops.Add((Hex.Lower(f.AsSpan(12 + i * width, width)), (sbyte)f[12 + length + i] / 4.0));
            return (hops, (sbyte)f[12 + length + count] / 4.0, seconds);
        });

    public sealed record Route(string path, int path_len, int path_hash_mode);

    public Task<(Route Out, Route Back)> DiscoverPath(Row contact) => Remote(async client =>
    {
        var key = contact.Str("public_key");
        await EnsureOnRadio(client, contact);
        var prefix = Convert.FromHexString(key[..12]);
        using var replies = client.Listen(f => f[0] == Resp.PushPathDiscovery && f.Length >= 10 && f.AsSpan(2, 6).SequenceEqual(prefix));
        var sent = await client.SendPathDiscovery(key);
        var frame = await replies.Next(Wait(sent, 15)) ?? throw NoAnswer(504);
        int o = 8;
        Route Read()
        {
            int encoded = frame[o++], hops = encoded & 0x3F, width = (encoded >> 6) + 1;
            var route = new Route(Hex.Lower(frame.AsSpan(o, hops * width)), hops, width - 1);
            o += hops * width;
            return route;
        }
        var result = (Read(), Read());
        store.Db.Execute("""
            UPDATE contacts SET direct_path = ?, direct_path_len = ?, direct_path_hash_mode = ?, direct_path_updated_at = ?
            WHERE public_key = ?
            """, result.Item1.path, result.Item1.path_len, result.Item1.path_hash_mode, Store.Now, key);
        var row = store.Contact(key)!;
        if (row.LongN("route_override_len") is null) await client.AddOrUpdateContact(ToRadio(row));
        hub.Broadcast("contact", Store.ContactJson(row));
        return result;
    });

    // ---------- objevování sousedů ----------
    public sealed class Found
    {
        public required string public_key { get; init; }
        public string? name { get; set; }
        public required string node_type { get; init; }
        public int heard_count { get; set; }
        public double? local_snr { get; set; }
        public int? local_rssi { get; set; }
        public double? remote_snr { get; set; }
    }

    public const int DiscoverySeconds = 8;

    public Task<List<Found>> DiscoverNodes(int typeFilter) => Remote(async client =>
    {
        uint tag = (uint)Random.Shared.Next(1, int.MaxValue);
        using var replies = client.Listen(f => f[0] == Resp.PushControlData && f.Length >= 18
            && (f[4] & 0xF0) == 0x90 && Bin.U32(f.AsSpan(6)) == tag);
        await client.DiscoverNodes(typeFilter, tag);
        var found = new Dictionary<string, Found>();
        var deadline = DateTime.UtcNow + TimeSpan.FromSeconds(DiscoverySeconds);
        while (await replies.Next(deadline - DateTime.UtcNow) is { } f)
        {
            int type = f[4] & 0x0F;
            // Companion odpoví jen s upraveným firmwarem
            if (type is < 1 or > 4 || f.Length < 10 + 32) continue;
            var key = Hex.Lower(f.AsSpan(10, 32));
            double snr = (sbyte)f[1] / 4.0, remote = (sbyte)f[5] / 4.0;
            int rssi = (sbyte)f[2];
            if (!found.TryGetValue(key, out var node))
                found[key] = node = new Found { public_key = key, node_type = NodeType(type) };
            node.heard_count++;
            node.local_snr = Math.Max(node.local_snr ?? snr, snr);
            node.local_rssi = Math.Max(node.local_rssi ?? rssi, rssi);
            node.remote_snr = Math.Max(node.remote_snr ?? remote, remote);
            Heard(key, null, node.node_type, snr, rssi, remote);
        }
        foreach (var node in found.Values)
        {
            if (store.Contact(node.public_key) is { } known) { node.name = known.StrN("name"); continue; }
            store.Db.Execute("INSERT INTO contacts (public_key, type, on_radio, last_seen, first_seen) VALUES (?, ?, 0, ?, ?)",
                node.public_key, node.node_type switch { "companion" => 1, "repeater" => 2, "room" => 3, _ => 4 }, Store.Now, Store.Now);
            hub.Broadcast("contact", Store.ContactJson(store.Contact(node.public_key)!));
        }
        return found.Values.OrderBy(n => n.node_type, StringComparer.Ordinal).ThenByDescending(n => n.local_snr)
            .ThenBy(n => n.public_key, StringComparer.Ordinal).ToList();
    });

    // ---------- historie telemetrie ----------
    /// <summary>Jeden sběr pro plánovač: u repeateru stav a čidla, u ostatních uzlů jen čidla.</summary>
    public async Task Collect(Row contact, bool repeater)
    {
        var key = contact.Str("public_key");
        if (!repeater)
        {
            store.RecordTelemetry("contact", key, new { lpp_sensors = ScalarSensors(await Telemetry(contact)) });
            return;
        }
        var status = await RepeaterStatus(contact);
        try { status["lpp_sensors"] = ScalarSensors(await Telemetry(contact)); }
        catch (ApiException) { }   // stav bez čidel je taky k užitku
        store.RecordTelemetry("repeater", key, status);
    }

    // ---------- regiony vzdáleného uzlu ----------
    /// <summary>Anonymní dotaz na povolené regiony; uzel odpoví jen na přímý (ne flood) dotaz.</summary>
    async Task<List<string>?> AnonRegions(RadioClient client, Row contact)
    {
        var key = contact.Str("public_key");
        await EnsureOnRadio(client, contact);
        var original = ToRadio(contact);
        var route = original.PathLen < 0 ? original with { PathLen = 0, HashMode = 0, Path = "" } : original;
        if (original.PathLen < 0) await client.AddOrUpdateContact(route);
        try
        {
            // Zpáteční cesta: stejné skoky v opačném pořadí
            var path = Convert.FromHexString(route.Path);
            int width = Math.Max(0, route.HashMode) + 1;
            var reply = new List<byte> { (byte)((route.PathLen & 0x3F) | (Math.Max(0, route.HashMode) << 6)) };
            for (int i = path.Length - width; i >= 0; i -= width) reply.AddRange(path.AsSpan(i, width));
            using var replies = client.Listen(f => f[0] == Resp.PushBinary && f.Length >= 6);
            var sent = await client.SendAnon(key, 1, [.. reply]);
            var d = await Tagged(replies, sent);
            if (d is not { Length: >= 4 }) return null;           // první 4 B jsou čas uzlu
            return Bin.Str(d.AsSpan(4)).Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList();
        }
        finally
        {
            if (original.PathLen < 0) await client.ResetPath(key);
        }
    }

    public Task<(List<RegionEntry> Regions, string? Raw, bool Truncated, string? Source)> RepeaterRegions(Row contact) => Remote(async client =>
    {
        var reply = (await RunCli(client, contact, ["region"], 10))[0];
        if (reply is not null && Regions.Parse(reply.Text) is { Count: > 0 } parsed)
            return (parsed, reply.Text, reply.Text.Length >= 158 || !reply.Text.EndsWith('\n'), (string?)"cli");
        // Bez administrátorských práv zbývá anonymní dotaz
        if (await AnonRegions(client, contact) is { } names)
            return (names.Select(n => new RegionEntry(n, 0, true, false)).ToList(), (string?)null, false, "anon");
        return (new List<RegionEntry>(), reply?.Text, false, null);
    });

    public Task<List<(string Key, string? Name, List<string>? Regions)>> SweepRegions(IReadOnlyList<Row> targets) => Remote(async client =>
    {
        var result = new List<(string, string?, List<string>?)>();
        foreach (var contact in targets)
        {
            List<string>? names = null;
            try { names = await AnonRegions(client, contact); }
            catch (RadioException e) when (!client.Disconnected.IsCancellationRequested)
            {
                log.LogInformation("Regiony {Key}: {Error}", contact.Str("public_key")[..12], e.Message);
            }
            result.Add((contact.Str("public_key"), contact.StrN("name"), names));
        }
        return result;
    });

    // ---------- flood scope (region) ----------
    string GlobalScope() => Regions.Normalize(store.Settings()["flood_scope"]?.ToString());

    /// <summary>Nastaví rádiu výchozí region z nastavení; prázdný = výchozí nastavení rádia.</summary>
    public async Task ApplyFloodScope(RadioClient? client = null)
    {
        client ??= Client;
        if (client is null || Device is null) return;
        var scope = GlobalScope();
        try { await client.SetFloodScope(scope.Length > 0 ? Regions.Key(scope) : new byte[16], Device.Protocol); }
        catch (RadioException e) { log.LogWarning("Region se nepodařilo nastavit (starší firmware?): {Error}", e.Message); }
    }

    /// <summary>Provede odeslání s regionem konverzace a pak vrátí výchozí.</summary>
    async Task<T> WithScope<T>(RadioClient client, string? scopeOverride, Func<Task<T>> send)
    {
        if (string.IsNullOrEmpty(scopeOverride)) return await send();
        await client.SetFloodScope(scopeOverride == "*" ? null : Regions.Key(scopeOverride), Device!.Protocol);
        try { return await send(); }
        finally
        {
            for (int i = 0; i < 3 && !client.Disconnected.IsCancellationRequested; i++)
            {
                try
                {
                    var scope = GlobalScope();
                    await client.SetFloodScope(scope.Length > 0 ? Regions.Key(scope) : new byte[16], Device.Protocol);
                    break;
                }
                catch (RadioException e) { log.LogWarning("Obnovení regionu selhalo: {Error}", e.Message); }
            }
        }
    }

    /// <summary>Jména regionů, se kterými se porovnává transport kód přijatých paketů.</summary>
    string? RegionOf(Packet packet)
    {
        if (packet.TransportCode is not { } code) return null;
        var names = store.SettingList("known_regions").Append(GlobalScope())
            .Concat(store.Db.Query("SELECT flood_scope_override AS s FROM channels UNION SELECT flood_scope_override FROM contacts")
                .Select(r => r.StrN("s") ?? ""));
        foreach (var name in names)
            if (Regions.Normalize(name) is { Length: > 0 } n && Regions.TransportCode(n, packet.PayloadType, packet.Payload) == code)
                return n[1..];
        return null;
    }
}
