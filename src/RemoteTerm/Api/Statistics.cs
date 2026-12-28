using RemoteTerm.Data;
using RemoteTerm.Mesh;

namespace RemoteTerm.Api;

public static class Statistics
{
    public static object PathWidths(Store store, long since, string? channel = null)
    {
        var rows = channel is null
            ? store.Db.Query("SELECT data FROM raw_packets WHERE timestamp >= ?", since)
            : store.Db.Query("SELECT r.data FROM raw_packets r JOIN messages m ON m.id = r.message_id WHERE r.timestamp >= ? AND m.conversation_key = ?", since, channel);
        var width = new int[4];
        foreach (var row in rows)
            if (Packet.Parse((byte[])row["data"]!) is { } p) width[p.HashSize]++;
        int total = width.Sum();
        double Percent(int n) => total == 0 ? 0 : Math.Round(100.0 * n / total, 1);
        return new
        {
            total_packets = total, single_byte = width[1], double_byte = width[2], triple_byte = width[3],
            single_byte_pct = Percent(width[1]), double_byte_pct = Percent(width[2]), triple_byte_pct = Percent(width[3])
        };
    }

    public static object Build(Store store)
    {
        var db = store.Db;
        long now = Store.Now;
        object Activity(string sql) => new
        {
            last_hour = db.Scalar(sql, now - 3600), last_24_hours = db.Scalar(sql, now - 86400), last_week = db.Scalar(sql, now - 604800)
        };
        long total = db.Scalar("SELECT COUNT(*) FROM raw_packets");
        long undecrypted = db.Scalar("SELECT COUNT(*) FROM raw_packets WHERE message_id IS NULL");
        return new
        {
            busiest_channels_24h = db.Query("""
                SELECT c.key AS channel_key, c.name AS channel_name, COUNT(*) AS message_count
                FROM messages m JOIN channels c ON c.key = m.conversation_key
                WHERE m.type = 'CHAN' AND m.received_at >= ? GROUP BY c.key ORDER BY message_count DESC LIMIT 5
                """, now - 86400),
            contact_count = db.Scalar("SELECT COUNT(*) FROM contacts WHERE type <> 2"),
            repeater_count = db.Scalar("SELECT COUNT(*) FROM contacts WHERE type = 2"),
            channel_count = db.Scalar("SELECT COUNT(*) FROM channels"),
            total_packets = total, decrypted_packets = total - undecrypted, undecrypted_packets = undecrypted,
            total_dms = db.Scalar("SELECT COUNT(*) FROM messages WHERE type = 'PRIV'"),
            total_channel_messages = db.Scalar("SELECT COUNT(*) FROM messages WHERE type = 'CHAN'"),
            total_outgoing = db.Scalar("SELECT COUNT(*) FROM messages WHERE outgoing = 1"),
            contacts_heard = Activity("SELECT COUNT(*) FROM contacts WHERE type <> 2 AND last_seen >= ?"),
            repeaters_heard = Activity("SELECT COUNT(*) FROM contacts WHERE type = 2 AND last_seen >= ?"),
            known_channels_active = Activity("SELECT COUNT(DISTINCT conversation_key) FROM messages WHERE type = 'CHAN' AND received_at >= ?"),
            path_hash_width_24h = PathWidths(store, now - 86400),
            region_scope_24h = new { total_messages = 0, scoped_messages = 0, scoped_pct = 0.0, false_positive_floor = 0.0, total_senders = 0, scoped_senders = 0, scoped_senders_pct = 0.0 },
            packets_per_hour_72h = db.Query("SELECT (timestamp / 3600) * 3600 AS timestamp, COUNT(*) AS count FROM raw_packets WHERE timestamp >= ? GROUP BY 1 ORDER BY 1", now - 72 * 3600),
            noise_floor_24h = new { sample_interval_seconds = 60, coverage_seconds = 0, latest_noise_floor_dbm = (int?)null, latest_timestamp = (long?)null, samples = Array.Empty<object>() }
        };
    }
}
