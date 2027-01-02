using System.Text.Json;
using RemoteTerm.Data;
using RemoteTerm.Mesh;
using RemoteTerm.Radio;
using Json = System.Collections.Generic.Dictionary<string, object?>;

namespace RemoteTerm.Api;

public static partial class Endpoints
{
    static readonly string[] Permissions = ["Guest", "Read-only", "Read-write", "Admin"];

    static void MapRemote(RouteGroupBuilder api, RadioService radio, Store store, Hub hub)
    {
        var events = radio.Events;
        var db = store.Db;
        Row Get(string key) => store.Contact(key) ?? throw NotFound("Kontakt");
        Row Repeater(string key)
        {
            var row = Get(key);
            return row.Long("type") == 2 ? row : throw Bad("Kontakt není repeater");
        }
        string? NameOf(string prefix) => store.ContactByPrefix(prefix)?.StrN("name");

        // ---------- rádio ----------
        api.MapPost("/radio/discover", async (JsonElement body) =>
        {
            var target = body.Required("target");
            int filter = target switch
            {
                "repeaters" => 1 << 2, "sensors" => 1 << 4, "all" => (1 << 2) | (1 << 4),
                "neighborhood" => (1 << 1) | (1 << 2) | (1 << 3) | (1 << 4),
                _ => throw Bad("Neplatný cíl hledání")
            };
            return new { target, duration_seconds = RadioService.DiscoverySeconds, results = await radio.DiscoverNodes(filter) };
        });

        api.MapGet("/radio/neighborhood", () => radio.Neighborhood());

        api.MapPost("/radio/discover-regions", async (JsonElement body) =>
        {
            radio.Require();
            int max = Math.Clamp((int)(body.Num("max_repeaters") ?? 8), 1, 40);
            var targets = body.TryGetProperty("public_keys", out var keys) && keys.ValueKind == JsonValueKind.Array && keys.GetArrayLength() > 0
                ? keys.EnumerateArray().Select(k => store.Contact((k.GetString() ?? "").Trim())).Where(r => r is not null && r.Long("type") == 2)
                    .Select(r => r!).DistinctBy(r => r.Str("public_key")).Take(max).ToList()
                : db.Query("SELECT * FROM contacts WHERE type = 2 ORDER BY COALESCE(last_seen, 0) DESC LIMIT ?", max);
            var results = await radio.SweepRegions(targets);
            return new
            {
                repeaters_queried = results.Count,
                repeaters_answered = results.Count(r => r.Regions is not null),
                regions = results.SelectMany(r => r.Regions ?? []).Where(n => n != "*").Distinct(StringComparer.OrdinalIgnoreCase),
                results = results.Select(r => new { public_key = r.Key, name = r.Name, answered = r.Regions is not null, regions = r.Regions ?? [] })
            };
        });

        api.MapPost("/radio/trace", async (JsonElement body) =>
        {
            radio.Require();
            int width = (int)(body.Num("hop_hash_bytes") ?? 4);
            int flags = width switch { 1 => 0, 2 => 1, 4 => 2, _ => throw Bad("hop_hash_bytes musí být 1, 2 nebo 4") };
            if (!body.TryGetProperty("hops", out var hops) || hops.ValueKind != JsonValueKind.Array || hops.GetArrayLength() is 0 or > 32 || hops.GetArrayLength() * width > 64)
                throw Bad("Zadejte 1–32 skoků");
            var nodes = new List<(string Role, string? Key, string? Name, string Hash)>();
            foreach (var hop in hops.EnumerateArray())
            {
                var key = hop.Str("public_key")?.ToLowerInvariant();
                var hex = hop.Str("hop_hex")?.ToLowerInvariant();
                if ((key is null) == (hex is null)) throw Bad("Každý skok musí mít právě jedno z public_key a hop_hex");
                if (key is not null)
                {
                    ParseHex(key, 32, "Veřejný klíč");
                    var row = Get(key);
                    if (row.Long("type") != 2) throw Bad("Skokem trace může být jen repeater");
                    nodes.Add(("repeater", key, row.StrN("name"), key[..(width * 2)]));
                }
                else
                {
                    ParseHex(hex!, width, "Vlastní skok");
                    nodes.Add(("custom", null, null, hex!));
                }
            }
            var path = Convert.FromHexString(string.Concat(nodes.Select(n => n.Hash)));
            var trace = await radio.Trace(flags, path) ?? throw new ApiException(422, "Na trace nepřišla odpověď");
            if (trace.Hops.Count < nodes.Count) throw new ApiException(422, "Odpověď na trace je neúplná");
            var self = radio.Self!;
            var result = nodes.Select((n, i) => new
            {
                role = n.Role, public_key = n.Key, name = n.Name, observed_hash = (string?)trace.Hops[i].Hash, snr = (double?)trace.Hops[i].Snr
            }).ToList();
            result.Add(new { role = "local", public_key = (string?)self.PublicKey, name = (string?)self.Name, observed_hash = (string?)null, snr = (double?)trace.LastSnr });
            return new { path_len = path.Length, timeout_seconds = trace.Timeout, nodes = result };
        });

        // ---------- kontakty a kanály ----------
        api.MapPost("/contacts/{key}/trace", async (string key) =>
        {
            var contact = Get(key);
            var path = Convert.FromHexString(contact.Str("public_key")[..8]);
            var trace = await radio.Trace(2, path, 15) ?? throw new ApiException(422, "Na trace nepřišla odpověď");
            return new
            {
                remote_snr = trace.Hops.Count > 0 ? trace.Hops[0].Snr : (double?)null,
                local_snr = (double?)trace.LastSnr,
                path_len = path.Length
            };
        });
        api.MapPost("/contacts/{key}/path-discovery", async (string key) =>
        {
            var (forward, back) = await radio.DiscoverPath(Get(key));
            return new { contact = Store.ContactJson(Get(key)), forward_path = forward, return_path = back };
        });
        api.MapPost("/contacts/{key}/command", async (string key, JsonElement body) =>
        {
            var contact = Get(key);
            if (contact.Long("type") is not (2 or 3)) throw Bad("Příkazy lze posílat jen repeateru nebo room serveru");
            var command = body.Required("command").Trim();
            if (command.Length == 0 || System.Text.Encoding.UTF8.GetByteCount(command) > 160) throw Bad("Příkaz musí mít 1–160 bajtů");
            var who = contact.StrN("name") ?? key[..12];
            var shown = EventLog.Mask(command);
            var reply = (await radio.Cli(contact, [command], 20))[0];
            if (reply is null) events.Add("warn", "{name}: {command} → no answer", ("name", who), ("command", shown));
            else events.Add("info", "{name}: {command} → {reply}", ("name", who), ("command", shown), ("reply", RadioService.CliText(reply)));
            return new
            {
                command,
                response = RadioService.CliText(reply) ?? "(bez odpovědi – příkaz mohl být přesto proveden)",
                sender_timestamp = reply?.SenderTimestamp
            };
        });

        static string? Scope(JsonElement body)
        {
            var s = (body.Str("flood_scope_override") ?? "").Trim();
            return s.Length == 0 ? null : s is "*" or "0" ? "*" : Regions.Normalize(s);
        }
        api.MapPost("/contacts/{key}/flood-scope-override", (string key, JsonElement body) =>
        {
            var publicKey = Get(key).Str("public_key");
            db.Execute("UPDATE contacts SET flood_scope_override = ? WHERE public_key = ?", Scope(body), publicKey);
            var json = Store.ContactJson(Get(publicKey));
            hub.Broadcast("contact", json);
            return json;
        });
        Row Channel(string key) => store.Channel(key) ?? throw NotFound("Kanál");
        object Updated(string hex)
        {
            var json = Store.ChannelJson(Channel(hex));
            hub.Broadcast("channel", json);
            return json;
        }
        api.MapPost("/channels/{key}/flood-scope-override", (string key, JsonElement body) =>
        {
            var hex = Channel(key).Str("key");
            db.Execute("UPDATE channels SET flood_scope_override = ? WHERE key = ?", Scope(body), hex);
            return Updated(hex);
        });
        api.MapPost("/channels/{key}/path-hash-mode-override", (string key, JsonElement body) =>
        {
            var hex = Channel(key).Str("key");
            int? mode = (int?)body.Num("path_hash_mode_override");
            if (mode is < 0 or > 2) throw Bad("Šířka hashe musí být 0–2");
            db.Execute("UPDATE channels SET path_hash_mode_override = ? WHERE key = ?", mode, hex);
            return Updated(hex);
        });

        // ---------- telemetrie ----------
        api.MapPost("/contacts/{key}/telemetry", async (string key) =>
        {
            var contact = Get(key);
            var publicKey = contact.Str("public_key");
            var sensors = await radio.Telemetry(contact, 504);
            store.RecordTelemetry("contact", publicKey, new { lpp_sensors = RadioService.ScalarSensors(sensors) });
            return new { sensors, fetched_at = Store.Now, telemetry_history = store.TelemetryHistory("contact", publicKey) };
        });
        api.MapGet("/contacts/{key}/telemetry-history", (string key) => store.TelemetryHistory("contact", Get(key).Str("public_key")));

        // ---------- repeater ----------
        api.MapPost("/contacts/{key}/repeater/login", async (string key, JsonElement body) =>
        {
            var password = body.Str("password") ?? "";
            if (System.Text.Encoding.UTF8.GetByteCount(password) > 15) throw Bad("Heslo repeateru má nejvýše 15 znaků");
            var (status, authenticated, message) = await radio.Login(Repeater(key), password);
            return new { status, authenticated, message };
        });
        api.MapPost("/contacts/{key}/repeater/status", async (string key) =>
        {
            var contact = Repeater(key);
            var publicKey = contact.Str("public_key");
            var status = await radio.RepeaterStatus(contact);
            store.RecordTelemetry("repeater", publicKey, status);
            return new Json(status) { ["telemetry_history"] = store.TelemetryHistory("repeater", publicKey) };
        });
        api.MapGet("/contacts/{key}/repeater/telemetry-history", (string key) => store.TelemetryHistory("repeater", Repeater(key).Str("public_key")));
        api.MapPost("/contacts/{key}/repeater/lpp-telemetry", async (string key) => new { sensors = await radio.Telemetry(Repeater(key)) });
        api.MapPost("/contacts/{key}/repeater/neighbors", async (string key) =>
        {
            var (items, total) = await radio.Neighbors(Repeater(key));
            return new
            {
                neighbors = items.Select(n => new { pubkey_prefix = n.Prefix, name = NameOf(n.Prefix), snr = n.Snr, last_heard_seconds = n.Ago }),
                reported_count = total
            };
        });
        api.MapPost("/contacts/{key}/repeater/acl", async (string key) => new
        {
            acl = (await radio.Acl(Repeater(key))).Select(a => new
            {
                pubkey_prefix = a.Prefix, name = NameOf(a.Prefix), permission = a.Permission,
                permission_name = Permissions[a.Permission & 3]
            })
        });

        // Textové hodnoty se čtou příkazy CLI; bez odpovědi zůstane null
        async Task<Dictionary<string, object?>> Read(string key, params (string Field, string Command)[] fields)
        {
            var replies = await radio.Cli(Repeater(key), fields.Select(f => f.Command).ToList());
            var result = new Json();
            for (int i = 0; i < fields.Length; i++) result[fields[i].Field] = RadioService.CliText(replies[i]);
            return result;
        }
        api.MapPost("/contacts/{key}/repeater/node-info", (string key) =>
            Read(key, ("name", "get name"), ("lat", "get lat"), ("lon", "get lon"), ("clock_utc", "clock")));
        api.MapPost("/contacts/{key}/repeater/radio-settings", async (string key) =>
        {
            var result = await Read(key, ("firmware_version", "ver"), ("radio", "get radio"), ("tx_power", "get tx"), ("airtime_factor", "get af"),
                ("duty_cycle_limit", "get dutycycle"), ("repeat_enabled", "get repeat"), ("flood_max", "get flood.max"));
            // Starší firmware příkaz "get dutycycle" nezná
            if (result["duty_cycle_limit"] is string d && (d.StartsWith("??", StringComparison.Ordinal) || d.StartsWith("error", StringComparison.OrdinalIgnoreCase)))
                result["duty_cycle_limit"] = null;
            return result;
        });
        api.MapPost("/contacts/{key}/repeater/advert-intervals", (string key) =>
            Read(key, ("advert_interval", "get advert.interval"), ("flood_advert_interval", "get flood.advert.interval")));
        api.MapPost("/contacts/{key}/repeater/owner-info", async (string key) =>
        {
            var owner = await radio.OwnerInfo(Repeater(key));
            var guest = await radio.Cli(Repeater(key), ["get guest.password"]);
            return new { owner_info = owner.Owner, firmware_version = owner.Version, name = owner.Name, guest_password = RadioService.CliText(guest[0]) };
        });
        api.MapPost("/contacts/{key}/repeater/regions", async (string key) =>
        {
            var (regions, raw, truncated, source) = await radio.RepeaterRegions(Repeater(key));
            return new { regions, raw, truncated, source };
        });

        // ---------- room server ----------
        // Příspěvky posílá room server sám; přicházejí jako podepsané přímé zprávy
        Row Room(string key)
        {
            var row = Get(key);
            return row.Long("type") == 3 ? row : throw Bad("Kontakt není room server");
        }
        api.MapPost("/contacts/{key}/room/login", async (string key, JsonElement body) =>
        {
            var password = body.Str("password") ?? "";
            if (System.Text.Encoding.UTF8.GetByteCount(password) > 15) throw Bad("Heslo room serveru má nejvýše 15 znaků");
            var (status, authenticated, message) = await radio.Login(Room(key), password);
            return new { status, authenticated, message };
        });
        api.MapPost("/contacts/{key}/room/status", async (string key) => await radio.RepeaterStatus(Room(key)));
        api.MapPost("/contacts/{key}/room/lpp-telemetry", async (string key) => new { sensors = await radio.Telemetry(Room(key)) });
        api.MapPost("/contacts/{key}/room/acl", async (string key) => new
        {
            acl = (await radio.Acl(Room(key))).Select(a => new
            {
                pubkey_prefix = a.Prefix, name = NameOf(a.Prefix), permission = a.Permission,
                permission_name = Permissions[a.Permission & 3]
            })
        });

        // ---------- sledovaná telemetrie ----------
        void Tracked(string route, string list, bool repeatersOnly)
        {
            Dictionary<string, string> Names(IEnumerable<string> keys) =>
                keys.ToDictionary(k => k, k => store.Contact(k)?.StrN("name") ?? k[..Math.Min(12, k.Length)]);

            api.MapGet($"/settings/{route}/schedule", () => TelemetryScheduler.Schedule(store, list));
            api.MapPost($"/settings/{route}/toggle", (JsonElement body) =>
            {
                var key = body.Required("public_key").ToLowerInvariant();
                var current = store.SettingList(list);
                if (!current.Remove(key))
                {
                    var contact = Get(key);
                    if (repeatersOnly && contact.Long("type") != 2) throw Bad("Kontakt není repeater");
                    if (current.Count >= TelemetryScheduler.MaxTracked)
                        return Results.Json(new
                        {
                            detail = new Json
                            {
                                ["message"] = $"Dosažen limit {TelemetryScheduler.MaxTracked} sledovaných uzlů",
                                [list] = current, ["names"] = Names(current)
                            }
                        }, statusCode: 409);
                    current.Add(key);
                }
                var settings = store.Settings();
                settings[list] = current;
                store.SaveSettings(settings);
                return Results.Json(new Json { [list] = current, ["names"] = Names(current), ["schedule"] = TelemetryScheduler.Schedule(store, list) });
            });
        }
        Tracked("tracked-telemetry", "tracked_telemetry_repeaters", true);
        Tracked("tracked-telemetry-contacts", "tracked_telemetry_contacts", false);
        api.MapGet("/settings/tracked-telemetry/latest", () => store.SettingList("tracked_telemetry_repeaters")
            .Select(k => (k, entry: store.LatestTelemetry("repeater", k))).Where(x => x.entry is not null)
            .ToDictionary(x => x.k, x => x.entry));
    }
}
