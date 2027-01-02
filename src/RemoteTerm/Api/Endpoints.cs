using Microsoft.AspNetCore.Http.Features;
using System.Text.Json;
using RemoteTerm.Data;
using RemoteTerm.Mesh;
using RemoteTerm.Radio;
using Json = System.Collections.Generic.Dictionary<string, object?>;

namespace RemoteTerm.Api;

public sealed class ApiException(int status, string message) : Exception(message)
{
    public int Status { get; } = status;
}

public static partial class Endpoints
{
    static ApiException NotFound(string what) => new(404, $"{what} nenalezen");
    static ApiException Bad(string message) => new(400, message);

    static string? Str(this JsonElement e, string name) =>
        e.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;
    static double? Num(this JsonElement e, string name) =>
        e.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.Number ? v.GetDouble() : null;
    static string Required(this JsonElement e, string name) => e.Str(name) ?? throw Bad($"Chybí pole {name}");

    static byte[] ParseHex(string value, int length, string what)
    {
        if (value.Length != length * 2 || !value.All(Uri.IsHexDigit)) throw Bad($"{what} musí mít {length * 2} hex znaků");
        return Convert.FromHexString(value);
    }

    static readonly object Ok = new { status = "ok" };

    public static void Map(WebApplication app)
    {
        var api = app.MapGroup("/api");
        var radio = app.Services.GetRequiredService<RadioService>();
        var store = app.Services.GetRequiredService<Store>();
        var hub = app.Services.GetRequiredService<Hub>();
        var db = store.Db;

        api.MapGet("/health", () => radio.Health());
        api.Map("/ws", async (HttpContext ctx) =>
        {
            if (!ctx.WebSockets.IsWebSocketRequest) { ctx.Response.StatusCode = 400; return; }
            using var socket = await ctx.WebSockets.AcceptWebSocketAsync();
            await hub.Serve(socket, radio.Health(), app.Lifetime.ApplicationStopping);
        });

        MapRadio(api, radio);
        MapContacts(api, radio, store, hub);
        MapChannels(api, radio, store, hub);
        MapMessages(api, radio, store);
        MapPackets(api, radio, store);
        MapSettings(api, radio, store, hub);
        MapRemote(api, radio, store, hub);
        var events = app.Services.GetRequiredService<EventLog>();
        api.MapGet("/events", (long? after) => events.After(after ?? 0));
        MapWebRepeaters(api, radio, store, hub, app.Services.GetRequiredService<WebRepeaters>());

        MapDocs(api);
        api.MapGet("/statistics", () => Statistics.Build(store));
        api.MapGet("/fanout", () => Array.Empty<object>());
        api.MapGet("/push/conversations", () => Array.Empty<object>());
        api.MapGet("/push/subscriptions", () => Array.Empty<object>());

        // Vše ostatní z původního API zatím není přepsané
        api.Map("/{**rest}", () => Results.Json(new { detail = "Tato funkce zatím není v .NET verzi" }, statusCode: 501));
    }

    // Dokumentace: soubory Markdown ve složce docs/<jazyk>
    static void MapDocs(RouteGroupBuilder api)
    {
        string[] languages = ["cs", "en"];
        string[] order = ["usage", "installation", "development"];
        string Root() => Environment.GetEnvironmentVariable("MESHCORE_DOCS_DIR") is { Length: > 0 } dir
            ? dir : Path.Combine(AppContext.BaseDirectory, "docs");

        // Jméno se vybírá jen ze skutečných souborů, takže se nelze dostat mimo složku
        IEnumerable<string> Files(string lang)
        {
            var folder = Path.Combine(Root(), lang);
            return languages.Contains(lang) && Directory.Exists(folder)
                ? Directory.EnumerateFiles(folder, "*.md")
                    .OrderBy(f => Array.IndexOf(order, Path.GetFileNameWithoutExtension(f)) is var i and >= 0 ? i : order.Length)
                    .ThenBy(f => f, StringComparer.Ordinal)
                : [];
        }

        api.MapGet("/docs", (string? lang) => Files(lang ?? "en").Select(f => new
        {
            name = Path.GetFileNameWithoutExtension(f),
            title = File.ReadLines(f).FirstOrDefault(l => l.StartsWith("# "))?[2..].Trim() ?? Path.GetFileNameWithoutExtension(f)
        }));
        api.MapGet("/docs/{lang}/{name}", (string lang, string name) =>
            Files(lang).FirstOrDefault(f => Path.GetFileNameWithoutExtension(f) == name) is { } file
                ? Results.Text(File.ReadAllText(file), "text/markdown; charset=utf-8")
                : throw new ApiException(404, "Dokument nenalezen"));
    }

    static void MapRadio(RouteGroupBuilder api, RadioService radio)
    {
        object Config()
        {
            var s = radio.Self ?? throw new ApiException(503, "Rádio není připojeno");
            var d = radio.Device;
            return new
            {
                public_key = s.PublicKey, name = s.Name, lat = s.Lat, lon = s.Lon, tx_power = s.TxPower,
                max_tx_power = s.MaxTxPower, radio = new { freq = s.Freq, bw = s.Bw, sf = s.Sf, cr = s.Cr },
                path_hash_mode = d?.PathHashMode ?? 0, path_hash_mode_supported = d?.PathHashMode is not null,
                advert_location_source = s.AdvLocPolicy == 0 ? "off" : "current",
                multi_acks_enabled = s.MultiAcks != 0,
                telemetry_mode_base = s.TelemetryMode & 3, telemetry_mode_loc = (s.TelemetryMode >> 2) & 3,
                telemetry_mode_env = (s.TelemetryMode >> 4) & 3
            };
        }

        api.MapGet("/radio/config", () => { radio.Require(); return Config(); });
        api.MapPatch("/radio/config", async (JsonElement body) =>
        {
            var client = radio.Require();
            var self = radio.Self!;
            if (body.Str("name") is { } name) await client.SetName(name);
            double? lat = body.Num("lat"), lon = body.Num("lon");
            if (lat is not null || lon is not null)
            {
                double y = lat ?? self.Lat, x = lon ?? self.Lon;
                if (y is < -90 or > 90 || x is < -180 or > 180) throw Bad("Neplatné souřadnice");
                await client.SetCoords(y, x);
            }
            if (body.Num("tx_power") is { } power) await client.SetTxPower((int)power);
            if (body.TryGetProperty("radio", out var r) && r.ValueKind == JsonValueKind.Object)
                await client.SetRadio(r.Num("freq") ?? self.Freq, r.Num("bw") ?? self.Bw,
                    (int)(r.Num("sf") ?? self.Sf), (int)(r.Num("cr") ?? self.Cr));
            if (body.Num("path_hash_mode") is { } mode) await client.SetPathHashMode((int)mode);

            var source = body.Str("advert_location_source");
            bool? multi = body.TryGetProperty("multi_acks_enabled", out var m) && m.ValueKind is JsonValueKind.True or JsonValueKind.False
                ? m.GetBoolean() : null;
            double? bas = body.Num("telemetry_mode_base"), loc = body.Num("telemetry_mode_loc"), env = body.Num("telemetry_mode_env");
            if (source is not null || multi is not null || bas is not null || loc is not null || env is not null)
            {
                int telemetry = ((int)(bas ?? (self.TelemetryMode & 3)) & 3)
                    | (((int)(loc ?? ((self.TelemetryMode >> 2) & 3)) & 3) << 2)
                    | (((int)(env ?? ((self.TelemetryMode >> 4) & 3)) & 3) << 4);
                await client.SetOtherParams(self.ManualAddContacts, telemetry,
                    source is null ? self.AdvLocPolicy : source == "off" ? 0 : 1,
                    multi is null ? self.MultiAcks : multi.Value ? 1 : 0);
            }
            await radio.RefreshSelf();
            return Config();
        });
        api.MapPost("/radio/advertise", async (JsonElement body) =>
        {
            await radio.Advertise(body.Str("mode") != "zero_hop");
            return Ok;
        });
        api.MapPost("/radio/reboot", async () =>
        {
            await radio.Reboot();
            return new { status = "ok", message = "Rádio se restartuje" };
        });
        api.MapPost("/radio/disconnect", () =>
        {
            radio.Pause();
            return new { status = "ok", message = "Odpojeno", connected = false, paused = true };
        });
        api.MapPost("/radio/reconnect", () =>
        {
            radio.Resume();
            return new { status = "ok", message = "Připojuji", connected = radio.Ready };
        });
    }

    static void MapWebRepeaters(RouteGroupBuilder api, RadioService radio, Store store, Hub hub, WebRepeaters repeaters)
    {
        api.MapGet("/web-repeaters", () => repeaters.Status());
        api.MapGet("/web-repeaters/map", () => repeaters.OnMap());
        api.MapGet("/web-repeaters/search", (string? q) => repeaters.Search(q ?? ""));
        api.MapPost("/web-repeaters/import", async (HttpContext ctx) =>
        {
            // Vyžadovaný typ obsahu brání odeslání z cizí stránky bez povolení (CSRF)
            if (ctx.Request.ContentType != "application/octet-stream") throw new ApiException(415, "Očekávám application/octet-stream");
            if (ctx.Features.Get<IHttpMaxRequestBodySizeFeature>() is { IsReadOnly: false } limit)
                limit.MaxRequestBodySize = 64 * 1024 * 1024;
            using var body = new MemoryStream();
            await ctx.Request.Body.CopyToAsync(body, ctx.RequestAborted);
            try { return new { imported = repeaters.Import(body.ToArray()) }; }
            catch (Exception e) when (e is FormatException or JsonException)
            {
                throw new ApiException(400, e is JsonException ? "Soubor není platný JSON" : e.Message);
            }
        });
        api.MapDelete("/web-repeaters/import", () => { repeaters.ClearImport(); return Ok; });
        api.MapDelete("/web-repeaters/download", () => { repeaters.ClearDownload(); return Ok; });
        api.MapPut("/web-repeaters/source", (JsonElement body) =>
        {
            var url = body.TryGetProperty("url", out var u) ? u.GetString() : null;
            try { repeaters.SetSource(body.Required("source"), url); }
            catch (FormatException e) { throw new ApiException(400, e.Message); }
            return Ok;
        });
        api.MapPost("/web-repeaters/download", async (HttpContext ctx) =>
        {
            try { return new { count = await repeaters.Download(ctx.RequestAborted) }; }
            catch (IOException e) { throw new ApiException(502, "Stažení z mapy se nepodařilo: " + e.Message); }
        });
        api.MapPost("/web-repeaters/resolve", async (JsonElement body, CancellationToken cancel) =>
            new
            {
                matches = await repeaters.Resolve(
                    body.GetProperty("prefixes").EnumerateArray().Select(x => x.GetString() ?? ""), cancel)
            });
        // Uloží repeater z importu nebo mapy do kontaktů rádia
        api.MapPost("/web-repeaters/add", async (JsonElement body) =>
        {
            var r = repeaters.Get(body.Required("public_key")) ?? throw NotFound("Repeater");
            radio.Require();
            await radio.Require().AddOrUpdateContact(new RadioContact(r.public_key, 2, 0, -1, -1, "", r.name,
                (uint)Store.Now, r.lat, r.lon, 0));
            store.Db.Execute("""
                INSERT INTO contacts (public_key, name, type, lat, lon, on_radio, first_seen) VALUES (?, ?, 2, ?, ?, 1, ?)
                ON CONFLICT(public_key) DO UPDATE SET on_radio = 1, name = COALESCE(name, excluded.name)
                """, r.public_key, r.name, r.lat == 0 ? null : r.lat, r.lon == 0 ? null : r.lon, Store.Now);
            var json = Store.ContactJson(store.Contact(r.public_key)!);
            hub.Broadcast("contact", json);
            return json;
        });
    }

    static void MapContacts(RouteGroupBuilder api, RadioService radio, Store store, Hub hub)
    {
        var db = store.Db;
        Row Get(string key) => store.Contact(key) ?? throw NotFound("Kontakt");

        async Task Delete(string key)
        {
            var row = Get(key);
            // Nejdřív z rádia, jinak by ho další synchronizace vrátila
            if (row.Bool("on_radio") && radio.Ready) await radio.Require().RemoveContact(row.Str("public_key"));
            db.Execute("DELETE FROM contacts WHERE public_key = ?", row.Str("public_key"));
            hub.Broadcast("contact_deleted", new { public_key = row.Str("public_key") });
        }

        api.MapGet("/contacts", (int? limit, int? offset) =>
            db.Query("SELECT * FROM contacts ORDER BY COALESCE(name, public_key) LIMIT ? OFFSET ?",
                Math.Clamp(limit ?? 100, 1, 1000), Math.Max(offset ?? 0, 0)).Select(Store.ContactJson));
        api.MapGet("/contacts/repeaters/advert-paths", () => Array.Empty<object>());
        api.MapGet("/contacts/analytics", (string? public_key, string? name) =>
        {
            var contact = public_key is null ? null : Get(public_key);
            var who = contact?.StrN("name") ?? name ?? "";
            var key = contact?.Str("public_key");
            return new
            {
                lookup_type = contact is null ? "name" : "contact", name = who.Length > 0 ? who : key?[..12],
                contact = contact is null ? null : Store.ContactJson(contact), name_first_seen_at = (long?)null,
                name_history = Array.Empty<object>(),
                dm_message_count = db.Scalar("SELECT COUNT(*) FROM messages WHERE type = 'PRIV' AND conversation_key = ?", key),
                channel_message_count = db.Scalar("SELECT COUNT(*) FROM messages WHERE type = 'CHAN' AND sender_name = ?", who),
                includes_direct_messages = contact is not null, most_active_rooms = Array.Empty<object>(),
                advert_paths = Array.Empty<object>(), advert_frequency = (double?)null,
                nearest_repeaters = Array.Empty<object>(), hourly_activity = Array.Empty<object>(), weekly_activity = Array.Empty<object>()
            };
        });
        api.MapPost("/contacts", (JsonElement body) =>
        {
            var key = Hex.Lower(ParseHex(body.Required("public_key"), 32, "Veřejný klíč"));
            db.Execute("""
                INSERT INTO contacts (public_key, name, type, first_seen) VALUES (?, ?, ?, ?)
                ON CONFLICT(public_key) DO UPDATE SET name = COALESCE(excluded.name, name)
                """, key, body.Str("name"), (int)(body.Num("type") ?? 0), Store.Now);
            var json = Store.ContactJson(Get(key));
            hub.Broadcast("contact", json);
            return json;
        });
        api.MapPost("/contacts/{key}/mark-read", (string key) =>
        {
            db.Execute("UPDATE contacts SET last_read_at = ? WHERE public_key = ?", Store.Now, Get(key).Str("public_key"));
            return new { status = "ok", public_key = key };
        });
        api.MapPost("/contacts/bulk-delete", async (JsonElement body) =>
        {
            int deleted = 0;
            foreach (var item in body.GetProperty("public_keys").EnumerateArray())
                if (store.Contact(item.GetString()!) is not null) { await Delete(item.GetString()!); deleted++; }
            return new { deleted };
        });
        api.MapDelete("/contacts/{key}", async (string key) => { await Delete(key); return Ok; });
        api.MapPost("/contacts/{key}/routing-override", async (string key, JsonElement body) =>
        {
            var publicKey = Get(key).Str("public_key");
            var route = body.Required("route").Trim();
            string? path = null;
            int? length = null, mode = null;
            if (route == "-1") (path, length, mode) = ("", -1, -1);
            else if (route == "0") (path, length, mode) = ("", 0, 0);
            else if (route.Length > 0)
            {
                var hops = route.ToLowerInvariant().Split(',', StringSplitOptions.TrimEntries);
                int width = hops[0].Length;
                if (width is not (2 or 4 or 6) || hops.Any(h => h.Length != width || !h.All(Uri.IsHexDigit)) || hops.Length > 63)
                    throw Bad("Cesta musí být čárkami oddělené skoky stejné délky (1–3 bajty hex)");
                (path, length, mode) = (string.Concat(hops), hops.Length, width / 2 - 1);
                if (path.Length > 128) throw Bad("Cesta je příliš dlouhá");
            }
            store.Db.Execute("UPDATE contacts SET route_override_path = ?, route_override_len = ?, route_override_hash_mode = ? WHERE public_key = ?",
                path, length, mode, publicKey);
            var row = Get(publicKey);
            if (row.Bool("on_radio") && radio.Ready) await radio.Require().AddOrUpdateContact(RadioService.ToRadio(row));
            hub.Broadcast("contact", Store.ContactJson(row));
            return new { status = "ok", public_key = publicKey };
        });
    }

    static void MapChannels(RouteGroupBuilder api, RadioService radio, Store store, Hub hub)
    {
        var db = store.Db;
        Row Get(string key) => store.Channel(key) ?? throw NotFound("Kanál");

        (Json Channel, bool Existed) Create(string name, string? keyHex)
        {
            if (System.Text.Encoding.UTF8.GetByteCount(name) is 0 or > 32) throw Bad("Název kanálu musí mít 1–32 bajtů");
            string key;
            if (name.Equals("Public", StringComparison.OrdinalIgnoreCase)) (name, key) = ("Public", Store.PublicKeyChannel);
            else if (!string.IsNullOrEmpty(keyHex) && !name.StartsWith('#'))
            {
                key = Convert.ToHexString(ParseHex(keyHex, 16, "Klíč kanálu"));
                if (key == Store.PublicKeyChannel) throw Bad("Tento klíč patří kanálu Public");
            }
            else key = Convert.ToHexString(ChannelCrypto.KeyFromName(name));
            bool existed = store.Channel(key) is not null;
            db.Execute("INSERT INTO channels (key, name, is_hashtag) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET name = excluded.name",
                key, name, name.StartsWith('#'));
            var json = Store.ChannelJson(Get(key));
            hub.Broadcast("channel", json);
            return (json, existed);
        }

        api.MapGet("/channels", () => db.Query("SELECT * FROM channels ORDER BY name").Select(Store.ChannelJson));
        api.MapPost("/channels", (JsonElement body) => Create(body.Required("name").Trim(), body.Str("key")).Channel);
        api.MapPost("/channels/bulk-hashtag", (JsonElement body) =>
        {
            var created = new List<Json>();
            var invalid = new List<string>();
            int existing = 0, total = 0;
            bool historical = body.TryGetProperty("try_historical", out var t) && t.ValueKind == JsonValueKind.True;
            foreach (var item in body.GetProperty("channel_names").EnumerateArray())
            {
                var raw = item.GetString() ?? "";
                var name = "#" + raw.Trim().TrimStart('#').Trim();
                if (name.Length == 1 || System.Text.Encoding.UTF8.GetByteCount(name) > 32) { invalid.Add(raw); continue; }
                var (channel, existed) = Create(name, null);
                if (existed) existing++;
                else
                {
                    created.Add(channel);
                    if (historical) total += radio.DecryptHistorical((string)channel["key"]!);
                }
            }
            return new
            {
                created_channels = created, existing_count = existing, invalid_names = invalid, decrypt_started = historical,
                decrypt_total_packets = total, message = $"Vytvořeno kanálů: {created.Count}"
            };
        });
        api.MapDelete("/channels/{key}", async (string key) =>
        {
            var channel = Get(key);
            var hex = channel.Str("key");
            if (hex == Store.PublicKeyChannel) throw Bad("Kanál Public nelze smazat");
            await radio.RemoveChannel(hex);
            db.Execute("DELETE FROM channels WHERE key = ?", hex);
            hub.Broadcast("channel_deleted", new { key = hex });
            return Ok;
        });
        api.MapGet("/channels/{key}/detail", (string key) =>
        {
            var channel = Get(key);
            var hex = channel.Str("key");
            long Count(long seconds) => db.Scalar(
                "SELECT COUNT(*) FROM messages WHERE type = 'CHAN' AND conversation_key = ? AND received_at >= ?", hex, Store.Now - seconds);
            return new
            {
                channel = Store.ChannelJson(channel),
                message_counts = new { last_1h = Count(3600), last_24h = Count(86400), last_48h = Count(172800), last_7d = Count(604800), all_time = Count(Store.Now) },
                first_message_at = db.One("SELECT MIN(received_at) AS t FROM messages WHERE type = 'CHAN' AND conversation_key = ?", hex)?.LongN("t"),
                unique_sender_count = db.Scalar("SELECT COUNT(DISTINCT sender_name) FROM messages WHERE type = 'CHAN' AND conversation_key = ?", hex),
                top_senders_24h = db.Query("""
                    SELECT sender_name, MAX(sender_key) AS sender_key, COUNT(*) AS message_count FROM messages
                    WHERE type = 'CHAN' AND conversation_key = ? AND received_at >= ? AND sender_name IS NOT NULL
                    GROUP BY sender_name ORDER BY message_count DESC LIMIT 5
                    """, hex, Store.Now - 86400),
                path_hash_width_24h = Statistics.PathWidths(store, Store.Now - 86400, hex)
            };
        });
        api.MapPost("/channels/{key}/mark-read", (string key) =>
        {
            db.Execute("UPDATE channels SET last_read_at = ? WHERE key = ?", Store.Now, Get(key).Str("key"));
            return new { status = "ok", key };
        });
    }

    static void MapMessages(RouteGroupBuilder api, RadioService radio, Store store)
    {
        var db = store.Db;

        // Filtr zablokovaných odesílatelů; vlastní zprávy se neskrývají
        (string Sql, List<object?> Args) Filter(string? type, string? conversation)
        {
            var sql = "1 = 1";
            var args = new List<object?>();
            if (type is not null) { sql += " AND type = ?"; args.Add(type); }
            if (conversation is not null)
            {
                sql += " AND conversation_key = ?";
                args.Add(conversation.Length == 32 ? conversation.ToUpperInvariant() : conversation.ToLowerInvariant());
            }
            foreach (var key in store.SettingList("blocked_keys"))
            {
                sql += " AND (outgoing = 1 OR lower(COALESCE(sender_key, '')) <> ?)";
                args.Add(key.ToLowerInvariant());
            }
            foreach (var name in store.SettingList("blocked_names"))
            {
                sql += " AND (outgoing = 1 OR COALESCE(sender_name, '') <> ?)";
                args.Add(name);
            }
            return (sql, args);
        }

        api.MapGet("/messages", (int? limit, int? offset, string? type, string? conversation_key, long? before, long? before_id,
            long? after, long? after_id, string? q, bool? mentions) =>
        {
            var (sql, args) = Filter(type, conversation_key);
            var order = "received_at DESC, id DESC";
            if (!string.IsNullOrWhiteSpace(q)) sql += SearchQuery.Apply(q.Trim(), args);
            if (mentions == true)
            {
                if (string.IsNullOrEmpty(radio.Self?.Name)) return Enumerable.Empty<Json>();
                sql += " AND outgoing = 0 AND instr(text, ?) > 0";
                args.Add($"@[{radio.Self.Name}]");
            }
            if (after is not null || after_id is not null)
            {
                order = "received_at ASC, id ASC";
                if (after is not null && after_id is not null) { sql += " AND (received_at > ? OR (received_at = ? AND id > ?))"; args.AddRange([after, after, after_id]); }
                else if (after_id is not null) { sql += " AND id > ?"; args.Add(after_id); order = "id ASC"; }
                else { sql += " AND received_at > ?"; args.Add(after); }
            }
            else if (before is not null && before_id is not null)
            {
                sql += " AND (received_at < ? OR (received_at = ? AND id < ?))";
                args.AddRange([before, before, before_id]);
            }
            args.Add(Math.Clamp(limit ?? 100, 1, 1000));
            args.Add(Math.Max(offset ?? 0, 0));
            return db.Query($"SELECT * FROM messages WHERE {sql} ORDER BY {order} LIMIT ? OFFSET ?", [.. args]).Select(store.MessageJson);
        });

        api.MapGet("/messages/around/{id:long}", (long id, string? type, string? conversation_key, int? context) =>
        {
            int size = Math.Clamp(context ?? 100, 1, 500);
            var (sql, args) = Filter(type, conversation_key);
            var target = db.One($"SELECT * FROM messages WHERE {sql} AND id = ?", [.. args, id]);
            if (target is null) return new { messages = new List<Json>(), has_older = false, has_newer = false };
            long at = target.Long("received_at");
            var older = db.Query($"SELECT * FROM messages WHERE {sql} AND (received_at < ? OR (received_at = ? AND id < ?)) ORDER BY received_at DESC, id DESC LIMIT ?",
                [.. args, at, at, id, size + 1]);
            var newer = db.Query($"SELECT * FROM messages WHERE {sql} AND (received_at > ? OR (received_at = ? AND id > ?)) ORDER BY received_at, id LIMIT ?",
                [.. args, at, at, id, size + 1]);
            var all = older.Take(size).Reverse().Append(target).Concat(newer.Take(size)).Select(store.MessageJson).ToList();
            return new { messages = all, has_older = older.Count > size, has_newer = newer.Count > size };
        });

        void Fits(string text, string prefix)
        {
            // Limit firmwaru je 160 bajtů textu; u kanálu se do něj počítá i "Jméno: "
            int limit = 160 - System.Text.Encoding.UTF8.GetByteCount(prefix);
            int size = System.Text.Encoding.UTF8.GetByteCount(text);
            if (size == 0) throw Bad("Zpráva je prázdná");
            if (size > limit) throw new ApiException(422, $"Zpráva má {size} bajtů, limit je {limit}");
        }

        api.MapPost("/messages/direct", async (JsonElement body) =>
        {
            radio.Require();
            var text = body.Required("text");
            Fits(text, "");
            var destination = body.Required("destination");
            var contact = store.ContactByPrefix(destination) ?? throw NotFound("Kontakt");
            return await radio.SendDirect(contact, text);
        });
        api.MapPost("/messages/channel", async (JsonElement body) =>
        {
            radio.Require();
            var text = body.Required("text");
            Fits(text, $"{radio.Self!.Name}: ");
            var channel = store.Channel(body.Required("channel_key")) ?? throw NotFound("Kanál");
            return await radio.SendChannel(channel, text);
        });
        api.MapPost("/messages/channel/{id:long}/resend", async (long id, bool? new_timestamp) =>
        {
            radio.Require();
            var message = store.Message(id) ?? throw new ApiException(404, "Zpráva nenalezena");
            if (!message.Bool("outgoing") || message.Str("type") != "CHAN") throw Bad("Znovu poslat lze jen vlastní zprávu v kanálu");
            var channel = store.Channel(message.Str("conversation_key")) ?? throw NotFound("Kanál");
            if (new_timestamp == true)
            {
                var text = message.Str("text");
                var prefix = $"{radio.Self!.Name}: ";
                var sent = await radio.SendChannel(channel, text.StartsWith(prefix, StringComparison.Ordinal) ? text[prefix.Length..] : text);
                return Results.Json(new { status = "ok", message_id = (long)sent["id"]!, message = sent });
            }
            if (Store.Now - message.Long("sender_timestamp") > 30) throw Bad("Okno pro opakování (30 s) vypršelo");
            await radio.Resend(message, channel);
            return Results.Json(new { status = "ok", message_id = id });
        });

        api.MapGet("/read-state/unreads", () =>
        {
            var counts = new Dictionary<string, long>();
            var mentions = new Dictionary<string, bool>();
            var last = new Dictionary<string, long>();
            var first = new Dictionary<string, long?>();
            var read = new Dictionary<string, long?>();
            var token = radio.Self?.Name is { Length: > 0 } n ? $"@[{n}]" : null;

            foreach (var (table, column, type, prefix) in new[] { ("channels", "key", "CHAN", "channel-"), ("contacts", "public_key", "PRIV", "contact-") })
                foreach (var row in db.Query($"SELECT {column} AS k, last_read_at FROM {table}"))
                    read[prefix + row.Str("k")] = row.LongN("last_read_at");

            foreach (var type in new[] { "CHAN", "PRIV" })
            {
                var prefix = type == "CHAN" ? "channel-" : "contact-";
                var (sql, args) = Filter(type, null);
                foreach (var row in db.Query($"SELECT conversation_key AS k, MAX(received_at) AS t FROM messages WHERE {sql} GROUP BY conversation_key", [.. args]))
                    last[prefix + row.Str("k")] = row.Long("t");
                foreach (var row in db.Query($"SELECT id, conversation_key, text, received_at FROM messages WHERE {sql} AND outgoing = 0 ORDER BY received_at, id", [.. args]))
                {
                    var key = prefix + row.Str("conversation_key");
                    if (row.Long("received_at") <= (read.GetValueOrDefault(key) ?? 0)) continue;
                    if (type == "CHAN" && store.Channel(row.Str("conversation_key"))?.Bool("muted") != false) continue;
                    counts[key] = counts.GetValueOrDefault(key) + 1;
                    first.TryAdd(key, row.Long("id"));
                    if (token is not null && row.Str("text").Contains(token, StringComparison.OrdinalIgnoreCase)) mentions[key] = true;
                }
            }
            return new { counts, mentions, last_message_times = last, first_unread_ids = first, last_read_ats = read };
        });
        // Počet přijatých zpráv u jmen v postranním panelu: přímé zprávy (u room serveru příspěvky v něm),
        // u uživatelů navíc zprávy v kanálech (podle jména) a jejich příspěvky v room serverech.
        api.MapGet("/read-state/message-counts", () =>
        {
            var counts = new Dictionary<string, long>();
            void Add(string sql)
            {
                foreach (var row in db.Query(sql))
                    counts[row.Str("k")] = counts.GetValueOrDefault(row.Str("k")) + row.Long("n");
            }
            Add("SELECT conversation_key AS k, COUNT(*) AS n FROM messages WHERE type = 'PRIV' AND outgoing = 0 GROUP BY 1");
            Add("""
                SELECT c.public_key AS k, COUNT(*) AS n FROM messages m JOIN contacts c ON c.name = m.sender_name
                WHERE m.type = 'CHAN' AND m.outgoing = 0 AND c.type NOT IN (2, 3) GROUP BY 1
                """);
            Add("""
                SELECT c.public_key AS k, COUNT(*) AS n FROM messages m
                JOIN contacts c ON lower(c.public_key) = lower(m.sender_key)
                WHERE m.type = 'PRIV' AND m.outgoing = 0 AND lower(m.conversation_key) <> lower(c.public_key) GROUP BY 1
                """);
            return counts;
        });
        api.MapPost("/read-state/mark-all-read", () =>
        {
            long now = Store.Now;
            db.Execute("UPDATE contacts SET last_read_at = ?", now);
            db.Execute("UPDATE channels SET last_read_at = ?", now);
            return new { status = "ok", timestamp = now };
        });
    }

    static void MapPackets(RouteGroupBuilder api, RadioService radio, Store store)
    {
        var db = store.Db;

        api.MapGet("/packets", (long since, long until, long? before_timestamp, long? before_id, int? limit) =>
        {
            if (since > until) throw Bad("since nesmí být po until");
            int size = Math.Clamp(limit ?? 500, 1, 2000);
            var sql = "r.timestamp >= ? AND r.timestamp <= ?";
            var args = new List<object?> { since, until };
            if (before_timestamp is not null && before_id is not null)
            {
                sql += " AND (r.timestamp < ? OR (r.timestamp = ? AND r.id < ?))";
                args.AddRange([before_timestamp, before_timestamp, before_id]);
            }
            args.Add(size + 1);
            var rows = db.Query($"""
                SELECT r.id, r.timestamp, r.data, r.message_id, m.type, m.sender_name, m.sender_key, m.conversation_key, c.name AS channel_name
                FROM raw_packets r LEFT JOIN messages m ON m.id = r.message_id
                LEFT JOIN channels c ON m.type = 'CHAN' AND c.key = m.conversation_key
                WHERE {sql} ORDER BY r.timestamp DESC, r.id DESC LIMIT ?
                """, [.. args]);
            return new
            {
                has_more = rows.Count > size,
                packets = rows.Take(size).Select(r => new
                {
                    id = r.Long("id"), timestamp = r.Long("timestamp"), data = Hex.Lower((byte[])r["data"]!),
                    decrypted = r["message_id"] is not null,
                    decrypted_info = r["type"] is null ? null : new
                    {
                        channel_name = r.StrN("channel_name"), sender = r.StrN("sender_name"),
                        contact_key = r.Str("type") == "CHAN" ? r.StrN("sender_key") : r.StrN("conversation_key")
                    }
                })
            };
        });
        api.MapGet("/packets/undecrypted/count", () => new { count = db.Scalar("SELECT COUNT(*) FROM raw_packets WHERE message_id IS NULL") });
        api.MapGet("/packets/{id:long}", (long id) =>
        {
            var row = db.One("SELECT * FROM raw_packets WHERE id = ?", id) ?? throw new ApiException(404, "Paket nenalezen");
            var data = (byte[])row["data"]!;
            var packet = Packet.Parse(data);
            object? info = null;
            if (row.LongN("message_id") is { } messageId && store.Message(messageId) is { } m)
            {
                bool channel = m.Str("type") == "CHAN";
                info = new
                {
                    channel_name = channel ? store.Channel(m.Str("conversation_key"))?.StrN("name") : null,
                    sender = m.StrN("sender_name"), channel_key = channel ? m.Str("conversation_key") : null,
                    contact_key = channel ? m.StrN("sender_key") : m.Str("conversation_key"),
                    sender_timestamp = m.LongN("sender_timestamp"), message = m.Str("text")
                };
            }
            return new
            {
                id, timestamp = row.Long("timestamp"), data = Hex.Lower(data),
                payload_type = packet?.TypeName ?? "Unknown", snr = (double?)null, rssi = (int?)null,
                decrypted = info is not null, decrypted_info = info, transport_code = packet?.TransportCode, region = (string?)null
            };
        });
        api.MapPost("/packets/decrypt/historical", (JsonElement body) =>
        {
            if (body.Str("key_type") != "channel") throw new ApiException(501, "Zpětné dešifrování DM zatím není v .NET verzi");
            string key = body.Str("channel_key") is { Length: > 0 } hex ? Convert.ToHexString(ParseHex(hex, 16, "Klíč kanálu"))
                : Convert.ToHexString(ChannelCrypto.KeyFromName(body.Required("channel_name")));
            long total = db.Scalar("SELECT COUNT(*) FROM raw_packets WHERE message_id IS NULL");
            int found = radio.DecryptHistorical(key);
            return new { started = true, total_packets = total, message = $"Dešifrováno zpráv: {found}" };
        });
        api.MapPost("/packets/maintenance", (JsonElement body) =>
        {
            int deleted = 0;
            if (body.Num("prune_undecrypted_days") is { } days)
                deleted += db.Execute("DELETE FROM raw_packets WHERE message_id IS NULL AND timestamp < ?", Store.Now - (long)(days * 86400));
            if (body.TryGetProperty("purge_linked_raw_packets", out var p) && p.ValueKind == JsonValueKind.True)
                deleted += db.Execute("DELETE FROM raw_packets WHERE message_id IS NOT NULL");
            db.Execute("VACUUM");
            return new { packets_deleted = deleted, vacuumed = true };
        });
    }

    static void MapSettings(RouteGroupBuilder api, RadioService radio, Store store, Hub hub)
    {
        var db = store.Db;
        api.MapGet("/settings", () => store.Settings());
        api.MapPatch("/settings", async (JsonElement body) =>
        {
            var settings = store.Settings();
            foreach (var property in body.EnumerateObject())
                if (settings.ContainsKey(property.Name) && property.Value.ValueKind != JsonValueKind.Null)
                    settings[property.Name] = property.Value.Clone();
            bool scopeChanged = false;
            if (body.Str("flood_scope") is { } scope)
            {
                settings["flood_scope"] = Regions.Normalize(scope);
                scopeChanged = true;
            }
            if (body.TryGetProperty("known_regions", out var known) && known.ValueKind == JsonValueKind.Array)
                settings["known_regions"] = known.EnumerateArray().Select(x => (x.GetString() ?? "").Trim().TrimStart('#'))
                    .Where(x => x.Length is > 0 and <= 30).Distinct(StringComparer.OrdinalIgnoreCase).ToList();
            store.SaveSettings(settings);
            if (scopeChanged && radio.Ready) await radio.ApplyFloodScope();
            return store.Settings();
        });

        object ToggleList(string name, string value)
        {
            var list = store.SettingList(name);
            if (!list.Remove(value)) list.Add(value);
            var settings = store.Settings();
            settings[name] = list;
            store.SaveSettings(settings);
            return settings;
        }
        api.MapPost("/settings/blocked-keys/toggle", (JsonElement body) => ToggleList("blocked_keys", body.Required("key").ToLowerInvariant()));
        api.MapPost("/settings/blocked-names/toggle", (JsonElement body) => ToggleList("blocked_names", body.Required("name")));
        api.MapPost("/settings/favorites/toggle", (JsonElement body) =>
        {
            var type = body.Required("type");
            var id = body.Required("id");
            bool contact = type == "contact";
            var row = (contact ? store.Contact(id) : store.Channel(id)) ?? throw NotFound(contact ? "Kontakt" : "Kanál");
            bool value = !row.Bool("favorite");
            db.Execute(contact ? "UPDATE contacts SET favorite = ? WHERE public_key = ?" : "UPDATE channels SET favorite = ? WHERE key = ?",
                value, row.Str(contact ? "public_key" : "key"));
            return new { type, id, favorite = value };
        });
        api.MapPost("/settings/muted-channels/toggle", (JsonElement body) =>
        {
            var key = body.Required("key");
            var row = store.Channel(key) ?? throw NotFound("Kanál");
            bool muted = !row.Bool("muted");
            db.Execute("UPDATE channels SET muted = ? WHERE key = ?", muted, row.Str("key"));
            hub.Broadcast("channel", Store.ChannelJson(store.Channel(key)!));
            return new { key, muted };
        });
    }
}
