using System.Text.Json;
using Json = System.Collections.Generic.Dictionary<string, object?>;

namespace RemoteTerm.Data;

public sealed record PathEntry(string path, long received_at, int? path_len, int? rssi, double? snr);

/// <summary>Schéma a dotazy. Názvy sloupců i tvar JSON odpovídají původní Python aplikaci.</summary>
public sealed class Store : IDisposable
{
    public const string PublicKeyChannel = "8B3387E9C5CDEA6AC9E5EDBAA115CD72";
    public Sqlite Db { get; }
    public string Path { get; }

    public Store(string path)
    {
        Path = System.IO.Path.GetFullPath(path);
        Directory.CreateDirectory(System.IO.Path.GetDirectoryName(Path)!);
        Db = new Sqlite(Path);
        Db.Execute("PRAGMA journal_mode=WAL");
        Db.Execute("PRAGMA foreign_keys=ON");
        Db.Execute("""
            CREATE TABLE IF NOT EXISTS contacts (
                public_key TEXT PRIMARY KEY, name TEXT, type INTEGER DEFAULT 0, flags INTEGER DEFAULT 0,
                direct_path TEXT, direct_path_len INTEGER, direct_path_hash_mode INTEGER, direct_path_updated_at INTEGER,
                route_override_path TEXT, route_override_len INTEGER, route_override_hash_mode INTEGER,
                last_advert INTEGER, lat REAL, lon REAL, last_seen INTEGER, on_radio INTEGER DEFAULT 0,
                last_contacted INTEGER, first_seen INTEGER, last_read_at INTEGER, favorite INTEGER DEFAULT 0);
            CREATE TABLE IF NOT EXISTS channels (
                key TEXT PRIMARY KEY, name TEXT NOT NULL, is_hashtag INTEGER DEFAULT 0, on_radio INTEGER DEFAULT 0,
                flood_scope_override TEXT, path_hash_mode_override INTEGER, last_read_at INTEGER,
                favorite INTEGER DEFAULT 0, muted INTEGER DEFAULT 0);
            CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL, conversation_key TEXT NOT NULL,
                text TEXT NOT NULL, sender_timestamp INTEGER, received_at INTEGER NOT NULL, paths TEXT,
                txt_type INTEGER DEFAULT 0, signature TEXT, outgoing INTEGER DEFAULT 0, acked INTEGER DEFAULT 0,
                sender_name TEXT, sender_key TEXT);
            CREATE TABLE IF NOT EXISTS raw_packets (
                id INTEGER PRIMARY KEY AUTOINCREMENT, timestamp INTEGER NOT NULL, data BLOB NOT NULL,
                message_id INTEGER REFERENCES messages(id) ON DELETE SET NULL, payload_hash BLOB);
            CREATE TABLE IF NOT EXISTS app_settings (id INTEGER PRIMARY KEY CHECK (id = 1), json TEXT NOT NULL);
            CREATE UNIQUE INDEX IF NOT EXISTS idx_messages_chan_dedup
                ON messages(type, conversation_key, text, COALESCE(sender_timestamp, 0)) WHERE type = 'CHAN';
            CREATE UNIQUE INDEX IF NOT EXISTS idx_messages_priv_dedup
                ON messages(type, conversation_key, text, COALESCE(sender_timestamp, 0), COALESCE(sender_key, ''))
                WHERE type = 'PRIV' AND outgoing = 0;
            CREATE INDEX IF NOT EXISTS idx_messages_page ON messages(type, conversation_key, received_at DESC, id DESC);
            CREATE INDEX IF NOT EXISTS idx_raw_time ON raw_packets(timestamp);
            CREATE UNIQUE INDEX IF NOT EXISTS idx_raw_hash ON raw_packets(payload_hash);
            """);
        Db.Execute("""
            CREATE TABLE IF NOT EXISTS telemetry_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, public_key TEXT NOT NULL,
                timestamp INTEGER NOT NULL, data TEXT NOT NULL);
            CREATE INDEX IF NOT EXISTS idx_telemetry ON telemetry_history(kind, public_key, timestamp);
            """);
        // Sloupce přidané ve 2. etapě; databáze z 1. etapy se doplní
        AddColumn("contacts", "flood_scope_override", "TEXT");
        AddColumn("messages", "transport_code", "INTEGER");
        AddColumn("messages", "region", "TEXT");
        Db.Execute("INSERT OR IGNORE INTO channels (key, name) VALUES (?, 'Public')", PublicKeyChannel);
    }

    void AddColumn(string table, string column, string type)
    {
        if (Db.Query($"PRAGMA table_info({table})").All(r => r.Str("name") != column))
            Db.Execute($"ALTER TABLE {table} ADD COLUMN {column} {type}");
    }

    // ---------- historie telemetrie (30 dní, nejvýše 1000 záznamů na uzel) ----------
    public void RecordTelemetry(string kind, string key, object data)
    {
        Db.Execute("INSERT INTO telemetry_history (kind, public_key, timestamp, data) VALUES (?, ?, ?, ?)",
            kind, key, Now, JsonSerializer.Serialize(data));
        Db.Execute("DELETE FROM telemetry_history WHERE timestamp < ?", Now - 30 * 86400);
        Db.Execute("""
            DELETE FROM telemetry_history WHERE kind = ?1 AND public_key = ?2 AND id NOT IN
                (SELECT id FROM telemetry_history WHERE kind = ?1 AND public_key = ?2 ORDER BY id DESC LIMIT 1000)
            """, kind, key);
    }

    static Json TelemetryEntry(Row r) =>
        new() { ["timestamp"] = r.Long("timestamp"), ["data"] = JsonSerializer.Deserialize<JsonElement>(r.Str("data")) };

    public List<Json> TelemetryHistory(string kind, string key) => Db.Query(
        "SELECT timestamp, data FROM telemetry_history WHERE kind = ? AND public_key = ? AND timestamp >= ? ORDER BY timestamp, id",
        kind, key, Now - 30 * 86400).Select(TelemetryEntry).ToList();

    public Json? LatestTelemetry(string kind, string key) => Db.One(
        "SELECT timestamp, data FROM telemetry_history WHERE kind = ? AND public_key = ? ORDER BY id DESC LIMIT 1",
        kind, key) is { } row ? TelemetryEntry(row) : null;

    public static long Now => DateTimeOffset.UtcNow.ToUnixTimeSeconds();

    // ---------- kontakty ----------
    static object? Route(string? path, long? len, long? mode) =>
        len is null ? null : new { path = path ?? "", path_len = len, path_hash_mode = mode ?? (len < 0 ? -1 : 0) };

    public static Json ContactJson(Row r)
    {
        long directLen = r.LongN("direct_path_len") ?? -1;
        long? overrideLen = r.LongN("route_override_len");
        var direct = directLen >= 0 ? Route(r.StrN("direct_path"), directLen, r.LongN("direct_path_hash_mode")) : null;
        var over = Route(r.StrN("route_override_path"), overrideLen, r.LongN("route_override_hash_mode"));
        var json = new Json(r)
        {
            ["direct_path"] = string.IsNullOrEmpty(r.StrN("direct_path")) ? null : r["direct_path"],
            ["direct_path_len"] = directLen,
            ["direct_path_hash_mode"] = r.LongN("direct_path_hash_mode") ?? -1,
            ["on_radio"] = r.Bool("on_radio"),
            ["favorite"] = r.Bool("favorite"),
            ["direct_route"] = direct,
            ["route_override"] = over,
            ["effective_route"] = over ?? direct ?? new { path = "", path_len = -1, path_hash_mode = -1 },
            ["effective_route_source"] = over != null ? "override" : direct != null ? "direct" : "flood"
        };
        return json;
    }

    public Row? Contact(string key) => Db.One("SELECT * FROM contacts WHERE public_key = ?", key.ToLowerInvariant());

    /// <summary>Kontakt podle prefixu klíče, jen když je jednoznačný.</summary>
    public Row? ContactByPrefix(string prefix)
    {
        prefix = prefix.ToLowerInvariant();
        var rows = Db.Query("SELECT * FROM contacts WHERE substr(public_key, 1, ?) = ? LIMIT 2", prefix.Length, prefix);
        return rows.Count == 1 ? rows[0] : null;
    }

    // ---------- kanály ----------
    public static Json ChannelJson(Row r) => new(r)
    {
        ["is_hashtag"] = r.Bool("is_hashtag"),
        ["on_radio"] = r.Bool("on_radio"),
        ["favorite"] = r.Bool("favorite"),
        ["muted"] = r.Bool("muted")
    };

    public Row? Channel(string key) => Db.One("SELECT * FROM channels WHERE key = ?", key.ToUpperInvariant());

    // ---------- zprávy ----------
    public static List<PathEntry> Paths(Row r) =>
        r.StrN("paths") is { } s ? JsonSerializer.Deserialize<List<PathEntry>>(s) ?? [] : [];

    public Json MessageJson(Row r)
    {
        var paths = Paths(r);
        // Prvních 8 bajtů otisku obsahu = adresa paketu v analyzeru CoreScope
        var packet = Db.One("SELECT id, lower(hex(substr(payload_hash, 1, 8))) AS hash FROM raw_packets WHERE message_id = ? LIMIT 1",
            r.Long("id"));
        var json = new Json(r)
        {
            ["outgoing"] = r.Bool("outgoing"),
            ["paths"] = paths.Count > 0 ? paths : null,
            ["channel_name"] = r.Str("type") == "CHAN" ? Channel(r.Str("conversation_key"))?.StrN("name") : null,
            ["packet_id"] = packet?.Long("id"),
            ["packet_hash"] = packet?.StrN("hash")
        };
        return json;
    }

    public Row? Message(long id) => Db.One("SELECT * FROM messages WHERE id = ?", id);

    // ---------- nastavení ----------
    public Json Settings()
    {
        var result = new Json
        {
            ["max_radio_contacts"] = 200L, ["auto_decrypt_dm_on_advert"] = false, ["last_message_times"] = new Json(),
            ["advert_interval"] = 0L, ["last_advert_time"] = 0L, ["flood_scope"] = "", ["known_regions"] = Array.Empty<string>(),
            ["blocked_keys"] = Array.Empty<string>(), ["blocked_names"] = Array.Empty<string>(),
            ["discovery_blocked_types"] = Array.Empty<int>(), ["tracked_telemetry_repeaters"] = Array.Empty<string>(),
            ["tracked_telemetry_contacts"] = Array.Empty<string>(), ["telemetry_interval_hours"] = 8L,
            ["telemetry_routed_hourly"] = false, ["auto_resend_channel"] = false, ["ollama_enabled"] = false,
            ["ollama_base_url"] = "", ["ollama_model"] = "", ["llm_provider"] = "ollama", ["llm_api_key"] = "",
            ["reach_analyzer"] = false, ["reach_corescope_url"] = "", ["send_gap_seconds"] = 10.0, ["room_keepalive_minutes"] = 0L
        };
        if (Db.One("SELECT json FROM app_settings WHERE id = 1") is { } row)
            foreach (var (k, v) in JsonSerializer.Deserialize<Dictionary<string, JsonElement>>(row.Str("json"))!)
                if (result.ContainsKey(k)) result[k] = v;
        return result;
    }

    public void SaveSettings(Json settings) => Db.Execute(
        "INSERT INTO app_settings (id, json) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json",
        JsonSerializer.Serialize(settings));

    public List<string> SettingList(string name) => Settings()[name] switch
    {
        JsonElement { ValueKind: JsonValueKind.Array } a => a.EnumerateArray().Select(x => x.ToString()).ToList(),
        _ => []
    };

    public void Dispose() => Db.Dispose();
}
