using System.Buffers.Binary;
using System.Text;
using System.Text.Json;
using RemoteTerm.Api;
using RemoteTerm.Data;
using RemoteTerm.Radio;
using Json = System.Collections.Generic.Dictionary<string, object?>;

namespace RemoteTerm.Mesh;

public sealed record RadioOptions(string? Port, int Baud);

/// <summary>Drží spojení s rádiem (s automatickým obnovením), synchronizuje data a odesílá zprávy.</summary>
public sealed partial class RadioService(RadioOptions options, Store store, Hub hub, ILogger<RadioService> log, EventLog events) : BackgroundService
{
    public EventLog Events => events;
    public RadioClient? Client { get; private set; }
    public SelfInfo? Self { get; private set; }
    public DeviceInfo? Device { get; private set; }
    public Json? Stats { get; private set; }
    public string? ConnectionInfo { get; private set; }

    volatile bool _ready, _paused;
    long _observation;
    string? _lastError;
    readonly string?[] _slots = new string?[64];                 // slot rádia -> klíč kanálu
    readonly Dictionary<string, (long Message, DateTime Expires)> _acks = new();
    readonly SemaphoreSlim _sendLock = new(1, 1);
    CancellationTokenSource _wake = new();

    public bool Connected => Client is not null;
    public bool Ready => _ready;

    public RadioClient Require() => _ready && Client is { } c ? c : throw new RadioException("Rádio není připojeno");

    public object Health()
    {
        bool connected = Connected, initializing = connected && !_ready;
        return new
        {
            status = connected && _ready ? "ok" : "degraded",
            radio_connected = connected,
            radio_initializing = initializing,
            radio_state = _paused ? "paused" : initializing ? "initializing" : connected ? "connected" : "disconnected",
            connection_info = ConnectionInfo,
            app_info = new { version = "0.1.0-dotnet", commit_hash = (string?)null },
            radio_device_info = Device is { } d && connected ? new
            {
                model = d.Model, firmware_build = d.Build, firmware_version = d.Version,
                max_contacts = d.MaxContacts, max_channels = d.MaxChannels
            } : null,
            radio_stats = Stats,
            database_size_mb = Math.Round(new FileInfo(store.Path).Length / 1048576.0, 2),
            oldest_undecrypted_timestamp = store.Db.One("SELECT MIN(timestamp) AS t FROM raw_packets WHERE message_id IS NULL")?.LongN("t"),
            fanout_statuses = new Json(),
            bots_disabled = true,
            bots_disabled_source = "env",
            basic_auth_enabled = !string.IsNullOrEmpty(Environment.GetEnvironmentVariable("MESHCORE_BASIC_AUTH_USERNAME"))
        };
    }

    void BroadcastHealth() => hub.Broadcast("health", Health());

    public void Pause() { _paused = true; _wake.Cancel(); }
    public void Resume() { _paused = false; _wake.Cancel(); }

    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        while (!stop.IsCancellationRequested)
        {
            if (_wake.IsCancellationRequested) _wake = new CancellationTokenSource();
            using var cts = CancellationTokenSource.CreateLinkedTokenSource(stop, _wake.Token);
            try
            {
                if (!_paused) await RunSession(cts.Token);
            }
            catch (OperationCanceledException) { }
            catch (Exception e)
            {
                log.LogWarning("Rádio: {Error}", e.Message);
                // Stejná chyba se při opakovaných pokusech nezapisuje znovu
                if (e.Message != _lastError) events.Add("error", "Radio: {error}", ("error", _lastError = e.Message));
            }
            finally
            {
                bool wasConnected = Client is not null;
                _ready = false;
                if (wasConnected && _ready == false) events.Add("warn", "Radio disconnected.");
                Client?.Dispose();
                Client = null;
                ConnectionInfo = null;
                Stats = null;
                if (wasConnected || _paused) BroadcastHealth();
            }
            try { await Task.Delay(_paused ? Timeout.InfiniteTimeSpan : TimeSpan.FromSeconds(3), cts.Token); }
            catch (OperationCanceledException) { }
        }
    }

    async Task RunSession(CancellationToken stop)
    {
        var port = options.Port ?? SerialLink.AutoDetect()
            ?? throw new RadioException("Nenalezen sériový port; nastavte MESHCORE_SERIAL_PORT");
        var client = new RadioClient(port, options.Baud, log);
        Client = client;
        ConnectionInfo = $"Serial: {port}";
        BroadcastHealth();

        // Deska může po otevření portu restartovat
        for (int attempt = 1; ; attempt++)
        {
            try { Self = await client.AppStart(); break; }
            catch (RadioException) when (attempt < 4 && !client.Disconnected.IsCancellationRequested) { await Task.Delay(1000, stop); }
        }
        Device = await client.DeviceQuery();
        try { await client.SetTime((uint)Store.Now); }
        catch (RadioException e) { log.LogInformation("{Error} (rádio možná má čas napřed)", e.Message); }
        _lastError = null;
        LogRadio(port);
        await SyncContacts(client);
        try { await SyncChannels(client); }
        catch (RadioException e)
        {
            events.Add("error", "Channels could not be read: {error}", ("error", e.Message));
            throw;
        }
        if (GlobalScope().Length > 0) await ApplyFloodScope(client);
        _ready = true;
        log.LogInformation("Připojeno k {Name} na {Port}", Self.Name, port);
        BroadcastHealth();

        using var link = CancellationTokenSource.CreateLinkedTokenSource(stop, client.Disconnected);
        var periodic = Periodic(client, link.Token);
        try
        {
            await DrainMessages(client);
            await foreach (var push in client.Pushes.ReadAllAsync(link.Token))
            {
                try { await HandlePush(client, push); }
                catch (Exception e) { log.LogWarning(e, "Chyba při zpracování zprávy 0x{Code:X2}", push[0]); }
            }
        }
        finally
        {
            link.Cancel();
            try { await periodic; } catch (OperationCanceledException) { }
        }
    }

    void LogRadio(string port)
    {
        var s = Self!;
        var inv = System.Globalization.CultureInfo.InvariantCulture;
        events.Add("ok", "Connected ({port}).", ("port", port));
        events.Add("info", "Device: {name}", ("name", s.Name));
        events.Add("info", "  Node type: {type} (1=chat, 2=repeater, 3=room server, 4=sensor)", ("type", s.AdvType));
        events.Add("info", "  Key: {key}", ("key", s.PublicKey));
        events.Add("info", "  TX power: {power} dBm (max {max} dBm)", ("power", s.TxPower), ("max", s.MaxTxPower));
        events.Add("info", "  Position: {position}", ("position", string.Format(inv, "{0:0.000000}, {1:0.000000}", s.Lat, s.Lon)));
        events.Add("info", "  Radio: {radio}", ("radio", string.Format(inv, "{0} MHz, BW {1} kHz, SF{2}, CR {3}", s.Freq, s.Bw, s.Sf, s.Cr)));
        events.Add("info", "  Flags: {flags}", ("flags",
            $"multi_acks={s.MultiAcks}, loc_policy={s.AdvLocPolicy}, telemetry={s.TelemetryMode}, manual_add={(s.ManualAddContacts ? 1 : 0)}"));
        if (Device is { } d)
            events.Add("info", "  Firmware: {firmware}", ("firmware", $"{d.Version} ({d.Build}), {d.Model}"));
    }

    async Task Periodic(RadioClient client, CancellationToken stop)
    {
        for (int tick = 0; ; tick++)
        {
            try
            {
                await DrainMessages(client);          // pojistka, kdyby se ztratil push "čeká zpráva"
                if (tick % 2 == 0) await ReadStats(client);
                var settings = store.Settings();
                long interval = Number(settings["advert_interval"]);
                if (interval > 0 && Store.Now - Number(settings["last_advert_time"]) >= Math.Max(interval, 3600))
                    await Advertise(true);
            }
            catch (Exception e) { log.LogWarning("Periodická úloha: {Error}", e.Message); }
            await Task.Delay(TimeSpan.FromSeconds(30), stop);
        }
    }

    static long Number(object? v) => v switch { long l => l, JsonElement e => (long)e.GetDouble(), _ => 0 };

    async Task ReadStats(RadioClient client)
    {
        var core = await client.Stats(0);
        var radio = await client.Stats(1);
        var packets = await client.Stats(2);
        if (core is not { Length: >= 11 } || radio is not { Length: >= 14 }) return;
        uint P(int offset) => packets is not null && packets.Length >= offset + 4 ? Bin.U32(packets.AsSpan(offset)) : 0;
        Stats = new Json
        {
            ["timestamp"] = Store.Now,
            ["battery_mv"] = BinaryPrimitives.ReadUInt16LittleEndian(core.AsSpan(2)),
            ["uptime_secs"] = Bin.U32(core.AsSpan(4)),
            ["errors"] = BinaryPrimitives.ReadUInt16LittleEndian(core.AsSpan(8)),
            ["queue_len"] = core[10],
            ["noise_floor"] = BinaryPrimitives.ReadInt16LittleEndian(radio.AsSpan(2)),
            ["last_rssi"] = (sbyte)radio[4],
            ["last_snr"] = (sbyte)radio[5] / 4.0,
            ["tx_air_secs"] = Bin.U32(radio.AsSpan(6)),
            ["rx_air_secs"] = Bin.U32(radio.AsSpan(10)),
            ["packets_recv"] = P(2), ["packets_sent"] = P(6), ["flood_tx"] = P(10),
            ["direct_tx"] = P(14), ["flood_rx"] = P(18), ["direct_rx"] = P(22)
        };
        BroadcastHealth();
    }

    // ---------- kontakty a kanály ----------
    async Task SyncContacts(RadioClient client)
    {
        var contacts = await client.GetContacts();
        store.Db.Transaction(() =>
        {
            store.Db.Execute("UPDATE contacts SET on_radio = 0");
            foreach (var c in contacts) Upsert(c, heard: false);
            return true;
        });
        log.LogInformation("Z rádia načteno {Count} kontaktů", contacts.Count);
        events.Add("info", "Contacts loaded: {count} (repeaters: {repeaters}, room servers: {rooms}).",
            ("count", contacts.Count), ("repeaters", contacts.Count(c => c.Type == 2)), ("rooms", contacts.Count(c => c.Type == 3)));
    }

    public Json Upsert(RadioContact c, bool heard, bool onRadio = true)
    {
        object? lat = c.Lat is >= -90 and <= 90 && (c.Lat != 0 || c.Lon != 0) ? c.Lat : null;
        object? lon = c.Lon is >= -180 and <= 180 && (c.Lat != 0 || c.Lon != 0) ? c.Lon : null;
        long now = Store.Now;
        long? seen = heard ? now : c.LastAdvert > 0 ? Math.Min((long)c.LastAdvert, now) : null;
        store.Db.Execute("""
            INSERT INTO contacts (public_key, name, type, flags, direct_path, direct_path_len, direct_path_hash_mode,
                                  last_advert, lat, lon, on_radio, last_seen, first_seen)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(public_key) DO UPDATE SET
                name = COALESCE(NULLIF(excluded.name, ''), name), type = excluded.type, flags = excluded.flags,
                direct_path = excluded.direct_path, direct_path_len = excluded.direct_path_len,
                direct_path_hash_mode = excluded.direct_path_hash_mode, last_advert = excluded.last_advert,
                lat = COALESCE(excluded.lat, lat), lon = COALESCE(excluded.lon, lon), on_radio = excluded.on_radio,
                last_seen = COALESCE(MAX(excluded.last_seen, COALESCE(last_seen, 0)), last_seen)
            """, c.PublicKey, c.Name.Length > 0 ? c.Name : null, c.Type is >= 0 and <= 4 ? c.Type : 0, c.Flags, c.Path,
            c.PathLen, c.HashMode, (long)c.LastAdvert, lat, lon, onRadio, seen, now);
        return Store.ContactJson(store.Contact(c.PublicKey)!);
    }

    public static RadioContact ToRadio(Row r)
    {
        bool over = r.LongN("route_override_len") is not null;
        string prefix = over ? "route_override" : "direct_path";
        var len = (int)(r.LongN(over ? "route_override_len" : "direct_path_len") ?? -1);
        return new RadioContact(r.Str("public_key"), (int)r.Long("type"), (int)r.Long("flags"), len,
            (int)(r.LongN(prefix + "_hash_mode") ?? (len < 0 ? -1 : 0)),
            r.StrN(over ? "route_override_path" : "direct_path") ?? "", r.StrN("name") ?? "",
            (uint)r.Long("last_advert"), r.DoubleN("lat") ?? 0, r.DoubleN("lon") ?? 0, 0);
    }

    async Task SyncChannels(RadioClient client)
    {
        Array.Clear(_slots);
        store.Db.Execute("UPDATE channels SET on_radio = 0");
        for (int i = 0; i < Math.Min(Device!.MaxChannels, _slots.Length); i++)
        {
            var channel = await client.GetChannel(i);
            if (channel is not var (name, key) || name.Length == 0 || key.All(b => b == 0)) continue;
            var hex = Convert.ToHexString(key);
            _slots[i] = hex;
            store.Db.Execute("""
                INSERT INTO channels (key, name, is_hashtag, on_radio) VALUES (?, ?, ?, 1)
                ON CONFLICT(key) DO UPDATE SET on_radio = 1
                """, hex, name, name.StartsWith('#'));
        }
    }

    public async Task RemoveChannel(string key)
    {
        await _sendLock.WaitAsync();
        try
        {
            int slot = Array.IndexOf(_slots, key);
            if (slot < 0 || !_ready || Client is not { } client) return;
            await client.SetChannel(slot, "", new byte[16]);   // jinak by ho další synchronizace vrátila
            _slots[slot] = null;
        }
        finally { _sendLock.Release(); }
    }

    /// <summary>Slot s daným kanálem; jinak první volný, a když žádný není, poslední.</summary>
    async Task<int> SlotFor(RadioClient client, Row channel)
    {
        var key = channel.Str("key");
        int count = Math.Clamp(Device?.MaxChannels ?? 8, 1, _slots.Length);
        int slot = Array.IndexOf(_slots, key);
        if (slot >= 0) return slot;
        slot = Array.IndexOf(_slots, null, 0, count);
        if (slot < 0) slot = count - 1;
        await client.SetChannel(slot, channel.Str("name"), Convert.FromHexString(key));
        if (_slots[slot] is { } old) store.Db.Execute("UPDATE channels SET on_radio = 0 WHERE key = ?", old);
        _slots[slot] = key;
        store.Db.Execute("UPDATE channels SET on_radio = 1 WHERE key = ?", key);
        return slot;
    }

    // ---------- příjem ----------
    async Task DrainMessages(RadioClient client)
    {
        for (int i = 0; i < 500 && await client.NextMessage() is { } m; i++)
        {
            if (m.IsChannel)
            {
                // Záložní cesta: kanál se normálně dešifruje ze surového paketu, unikátní index duplicitu zahodí
                if (m.ChannelIndex < _slots.Length && _slots[m.ChannelIndex] is { } key)
                    AddChannelMessage(key, m.Text, m.SenderTimestamp, path: null, packetId: null);
            }
            else AddDirectMessage(m);
        }
    }

    void AddDirectMessage(QueuedMessage m) => store.Db.Transaction(() => { StoreDirectMessage(m); return true; });

    void StoreDirectMessage(QueuedMessage m)
    {
        if (m.TxtType == 1)
        {
            // Odpověď na CLI příkaz: předá se čekající operaci, do chatu nepatří
            if (_cli is { } waiter && m.PubKeyPrefix == waiter.Prefix) waiter.Replies.Writer.TryWrite(m);
            return;
        }
        var contact = store.ContactByPrefix(m.PubKeyPrefix!);
        var key = contact?.Str("public_key") ?? m.PubKeyPrefix!;
        var senderKey = m.Signature is null ? key : store.ContactByPrefix(m.Signature)?.Str("public_key") ?? m.Signature;
        var senderName = m.Signature is null ? contact?.StrN("name") : store.ContactByPrefix(m.Signature)?.StrN("name");
        long now = Store.Now;
        int added = store.Db.Execute("""
            INSERT OR IGNORE INTO messages (type, conversation_key, text, sender_timestamp, received_at, txt_type,
                                            signature, sender_key, sender_name)
            VALUES ('PRIV', ?, ?, ?, ?, ?, ?, ?, ?)
            """, key, m.Text, (long)m.SenderTimestamp, now, m.TxtType, m.Signature, senderKey, senderName);
        if (added == 0) return;
        var row = store.Db.One("SELECT * FROM messages WHERE id = last_insert_rowid()")!;
        store.Db.Execute("UPDATE contacts SET last_contacted = ?, last_seen = ? WHERE public_key = ?", now, now, key);
        events.Add("push", "Message from {name}", ("name", senderName ?? key[..Math.Min(12, key.Length)]));
        hub.Broadcast("message", store.MessageJson(row));
    }

    /// <summary>Uloží kanálovou zprávu. Opakované zachycení téhož paketu přidá cestu, u vlastních zpráv i potvrzení.</summary>
    long AddChannelMessage(string key, string text, uint timestamp, PathEntry? path, long? packetId, int? transport = null, string? region = null) =>
        store.Db.Transaction(() => StoreChannelMessage(key, text, timestamp, path, packetId, transport, region));

    long StoreChannelMessage(string key, string text, uint timestamp, PathEntry? path, long? packetId, int? transport, string? region)
    {
        var sender = ChannelCrypto.SenderOf(text);
        long now = Store.Now;
        var existing = store.Db.One(
            "SELECT * FROM messages WHERE type = 'CHAN' AND conversation_key = ? AND text = ? AND COALESCE(sender_timestamp, 0) = ?",
            key, text, (long)timestamp);
        if (existing is null)
        {
            var senderKey = sender is null ? null
                : store.Db.Query("SELECT public_key FROM contacts WHERE name = ? LIMIT 2", sender) is [var only] ? only.Str("public_key") : null;
            long id = store.Db.Insert("""
                INSERT INTO messages (type, conversation_key, text, sender_timestamp, received_at, paths, sender_name, sender_key,
                                      transport_code, region)
                VALUES ('CHAN', ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, key, text, (long)timestamp, now, path is null ? null : JsonSerializer.Serialize(new[] { path }), sender, senderKey,
                transport, region);
            LinkPacket(packetId, id);
            hub.Broadcast("message", store.MessageJson(store.Message(id)!));
            return id;
        }
        long messageId = existing.Long("id");
        LinkPacket(packetId, messageId);
        if (path is null) return messageId;
        var paths = Store.Paths(existing);
        paths.Add(path);
        bool mine = existing.Bool("outgoing");
        store.Db.Execute("UPDATE messages SET paths = ?, acked = acked + ? WHERE id = ?",
            JsonSerializer.Serialize(paths), mine ? 1 : 0, messageId);
        hub.Broadcast("message_acked", new { message_id = messageId, ack_count = existing.Long("acked") + (mine ? 1 : 0), paths, packet_id = packetId });
        return messageId;
    }

    void LinkPacket(long? packetId, long messageId)
    {
        if (packetId is not null) store.Db.Execute("UPDATE raw_packets SET message_id = ? WHERE id = ?", messageId, packetId);
    }

    /// <summary>Surový paket z rádia: uložit, zkusit dešifrovat známými kanály, poslat do "raw packet feedu".</summary>
    void HandleRawPacket(byte[] frame)
    {
        if (frame.Length < 5) return;
        double snr = (sbyte)frame[1] / 4.0;
        int rssi = (sbyte)frame[2];
        var raw = frame[3..];
        if (Packet.Parse(raw) is not { } packet) return;
        HearAdvert(packet, snr, rssi);

        var hash = packet.PayloadHash();
        store.Db.Execute("INSERT OR IGNORE INTO raw_packets (timestamp, data, payload_hash) VALUES (?, ?, ?)", Store.Now, raw, hash);
        long packetId = store.Db.One("SELECT id FROM raw_packets WHERE payload_hash = ?", hash)!.Long("id");

        object? info = null;
        var region = RegionOf(packet);
        if (packet.PayloadType == Packet.GroupText)
        {
            foreach (var channel in store.Db.Query("SELECT key, name FROM channels"))
            {
                if (ChannelCrypto.Decrypt(packet.Payload, Convert.FromHexString(channel.Str("key"))) is not { } m) continue;
                if (m.Flags >> 2 != 0) break;
                var path = new PathEntry(Hex.Lower(packet.Path), Store.Now, packet.HopCount, rssi, snr);
                AddChannelMessage(channel.Str("key"), m.Text, m.Timestamp, path, packetId, packet.TransportCode, region);
                info = new { channel_name = channel.Str("name"), sender = m.Sender, channel_key = channel.Str("key"), sender_timestamp = m.Timestamp, message = m.Text };
                break;
            }
        }
        hub.Broadcast("raw_packet", new
        {
            id = packetId, observation_id = Interlocked.Increment(ref _observation), timestamp = Store.Now,
            data = Hex.Lower(raw), payload_type = packet.TypeName, snr, rssi,
            decrypted = info is not null, decrypted_info = info, transport_code = packet.TransportCode, region
        });
    }

    async Task HandlePush(RadioClient client, byte[] f)
    {
        switch (f[0])
        {
            case Resp.PushLogData:
                HandleRawPacket(f);
                break;
            case Resp.PushMsgWaiting:
                events.Add("push", "Push: new messages are waiting.");
                await DrainMessages(client);
                break;
            case Resp.PushAck when f.Length >= 5:
                ConfirmAck(Hex.Lower(f.AsSpan(1, 4)));
                break;
            case Resp.PushNewAdvert when f.Length >= RadioContact.FrameLength:
                // Rádio má ruční přidávání: kontakt uložíme do databáze, ale do rádia ne
                var heard = RadioContact.Parse(f);
                events.Add("push", "Push: new node heard: {name} ({key})", ("name", heard.Name), ("key", heard.PublicKey[..12]));
                hub.Broadcast("contact", Upsert(heard, heard: true, onRadio: false));
                break;
            case Resp.PushAdvert or Resp.PushPathUpdate when f.Length >= 33:
                var key = Hex.Lower(f.AsSpan(1, 32));
                if (await client.GetContact(key) is { } contact)
                {
                    events.Add("push", f[0] == Resp.PushAdvert ? "Push: advert from {name}" : "Push: path to {name} updated",
                        ("name", contact.Name.Length > 0 ? contact.Name : key[..12]));
                    hub.Broadcast("contact", Upsert(contact, heard: true));
                }
                break;
            case Resp.PushContactDeleted when f.Length >= 33:
                store.Db.Execute("UPDATE contacts SET on_radio = 0 WHERE public_key = ?", Hex.Lower(f.AsSpan(1, 32)));
                break;
        }
    }

    void ConfirmAck(string code)
    {
        long id;
        lock (_acks)
        {
            if (!_acks.TryGetValue(code, out var pending)) return;
            id = pending.Message;
            foreach (var k in _acks.Where(x => x.Value.Message == id).Select(x => x.Key).ToList()) _acks.Remove(k);
        }
        store.Db.Execute("UPDATE messages SET acked = MAX(acked, 1) WHERE id = ?", id);
        events.Add("push", "Push: message delivery confirmed.");
        hub.Broadcast("message_acked", new { message_id = id, ack_count = 1 });
    }

    void TrackAck(string code, long message, TimeSpan timeout)
    {
        lock (_acks)
        {
            foreach (var k in _acks.Where(x => x.Value.Expires < DateTime.UtcNow).Select(x => x.Key).ToList()) _acks.Remove(k);
            _acks[code] = (message, DateTime.UtcNow + timeout + TimeSpan.FromMinutes(2));
        }
    }

    bool IsAcked(long id) => store.Message(id)?.Long("acked") > 0;

    // ---------- odesílání ----------
    public async Task<Json> SendDirect(Row contact, string text)
    {
        var client = Require();
        await _sendLock.WaitAsync();
        try
        {
            var key = contact.Str("public_key");
            // Rádio musí kontakt znát, aby zprávu zašifrovalo a přijalo potvrzení
            if (await client.GetContact(key) is null)
            {
                await client.AddOrUpdateContact(ToRadio(contact));
                store.Db.Execute("UPDATE contacts SET on_radio = 1 WHERE public_key = ?", key);
            }
            uint ts = (uint)Store.Now;
            var scope = contact.StrN("flood_scope_override");
            var sent = await WithScope(client, scope, () => client.SendDirect(key, text, ts, 0));
            long id = store.Db.Insert("""
                INSERT INTO messages (type, conversation_key, text, sender_timestamp, received_at, outgoing)
                VALUES ('PRIV', ?, ?, ?, ?, 1)
                """, key, text, (long)ts, (long)ts);
            store.Db.Execute("UPDATE contacts SET last_contacted = ? WHERE public_key = ?", (long)ts, key);
            TrackAck(sent.ExpectedAck, id, sent.SuggestedTimeout);
            var json = store.MessageJson(store.Message(id)!);
            hub.Broadcast("message", json);
            _ = Retry(client, key, text, ts, id, sent, scope);
            return json;
        }
        finally { _sendLock.Release(); }
    }

    /// <summary>Až dva další pokusy bez potvrzení; před posledním se zahodí cesta a jde to floodem.</summary>
    async Task Retry(RadioClient client, string key, string text, uint ts, long id, SentInfo sent, string? scope)
    {
        try
        {
            for (int attempt = 1; attempt <= 2; attempt++)
            {
                await Task.Delay(sent.SuggestedTimeout * 1.2 + TimeSpan.FromSeconds(1), client.Disconnected);
                if (IsAcked(id)) return;
                if (attempt == 2 && !sent.Flood) await client.ResetPath(key);
                await _sendLock.WaitAsync();
                try { sent = await WithScope(client, scope, () => client.SendDirect(key, text, ts, attempt)); }
                finally { _sendLock.Release(); }
                TrackAck(sent.ExpectedAck, id, sent.SuggestedTimeout);
            }
        }
        catch (OperationCanceledException) { }
        catch (Exception e) { log.LogWarning("Opakování zprávy {Id} selhalo: {Error}", id, e.Message); }
    }

    public async Task<Json> SendChannel(Row channel, string text)
    {
        var client = Require();
        await _sendLock.WaitAsync();
        try
        {
            var key = channel.Str("key");
            var full = $"{Self!.Name}: {text}";
            uint ts = (uint)Store.Now;
            // Stejný text ve stejné vteřině by rádio i databáze považovaly za duplikát
            while (store.Db.One("SELECT 1 FROM messages WHERE type = 'CHAN' AND conversation_key = ? AND text = ? AND sender_timestamp = ?",
                       key, full, (long)ts) is not null) ts++;
            int slot = await SlotFor(client, channel);
            // Řádek ukládáme před odesláním, aby se ozvěna od repeateru započítala jako potvrzení
            long id = store.Db.Insert("""
                INSERT INTO messages (type, conversation_key, text, sender_timestamp, received_at, outgoing, sender_name, sender_key)
                VALUES ('CHAN', ?, ?, ?, ?, 1, ?, ?)
                """, key, full, (long)ts, Store.Now, Self.Name, Self.PublicKey);
            try { await SendToSlot(client, channel, slot, text, ts); }
            catch
            {
                store.Db.Execute("DELETE FROM messages WHERE id = ?", id);
                throw;
            }
            var json = store.MessageJson(store.Message(id)!);
            hub.Broadcast("message", json);
            return json;
        }
        finally { _sendLock.Release(); }
    }

    /// <summary>Odeslání do kanálu s jeho regionem a šířkou hashe cesty.</summary>
    Task<bool> SendToSlot(RadioClient client, Row channel, int slot, string text, uint ts) =>
        WithScope(client, channel.StrN("flood_scope_override"), async () =>
        {
            int? mode = (int?)channel.LongN("path_hash_mode_override");
            if (mode is null || Device?.PathHashMode is not { } normal) { await client.SendChannel(slot, text, ts); return true; }
            await client.SetPathHashMode(mode.Value);
            try { await client.SendChannel(slot, text, ts); }
            finally { await client.SetPathHashMode(normal); }
            return true;
        });

    public async Task Resend(Row message, Row channel)
    {
        var client = Require();
        await _sendLock.WaitAsync();
        try
        {
            var text = message.Str("text");
            var prefix = $"{Self!.Name}: ";
            if (text.StartsWith(prefix, StringComparison.Ordinal)) text = text[prefix.Length..];
            await SendToSlot(client, channel, await SlotFor(client, channel), text, (uint)message.Long("sender_timestamp"));
        }
        finally { _sendLock.Release(); }
    }

    public async Task Advertise(bool flood)
    {
        await Require().Advertise(flood);
        var settings = store.Settings();
        settings["last_advert_time"] = Store.Now;
        store.SaveSettings(settings);
    }

    public async Task RefreshSelf() { Self = await Require().AppStart(); Device = await Require().DeviceQuery(); }

    public async Task Reboot()
    {
        await Require().Reboot();
        _wake.Cancel();   // zavřít port a připojit se znovu
    }

    public int DecryptHistorical(string channelKey)
    {
        var key = Convert.FromHexString(channelKey);
        int found = 0;
        foreach (var row in store.Db.Query("SELECT id, timestamp, data FROM raw_packets WHERE message_id IS NULL ORDER BY id"))
        {
            if (Packet.Parse((byte[])row["data"]!) is not { PayloadType: Packet.GroupText } p) continue;
            if (ChannelCrypto.Decrypt(p.Payload, key) is not { } m || m.Flags >> 2 != 0) continue;
            var path = new PathEntry(Hex.Lower(p.Path), row.Long("timestamp"), p.HopCount, null, null);
            var existing = store.Db.One(
                "SELECT id FROM messages WHERE type = 'CHAN' AND conversation_key = ? AND text = ? AND sender_timestamp = ?",
                channelKey, m.Text, (long)m.Timestamp);
            long id = existing?.Long("id") ?? store.Db.Insert("""
                INSERT INTO messages (type, conversation_key, text, sender_timestamp, received_at, paths, sender_name)
                VALUES ('CHAN', ?, ?, ?, ?, ?, ?)
                """, channelKey, m.Text, (long)m.Timestamp, row.Long("timestamp"), JsonSerializer.Serialize(new[] { path }), m.Sender);
            LinkPacket(row.Long("id"), id);
            if (existing is null) found++;
        }
        return found;
    }
}
