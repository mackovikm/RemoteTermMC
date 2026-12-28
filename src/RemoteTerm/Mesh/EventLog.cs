namespace RemoteTerm.Mesh;

/// <summary>
/// Protokol událostí pro web: posledních 500 záznamů v paměti (po restartu začíná znovu).
/// Text je anglická šablona, kterou překládá prohlížeč; {názvy} se doplní z Args.
/// </summary>
public sealed class EventLog
{
    public sealed record Entry(long id, long time, string level, string text, Dictionary<string, object?>? args);

    const int Capacity = 500;
    readonly Queue<Entry> _entries = new();
    // Po restartu serveru musí být id vyšší než ta, která už prohlížeč viděl
    long _last = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();

    public void Add(string level, string text, params (string Name, object? Value)[] args)
    {
        lock (_entries)
        {
            _entries.Enqueue(new Entry(++_last, DateTimeOffset.UtcNow.ToUnixTimeSeconds(), level, text,
                args.Length == 0 ? null : args.ToDictionary(a => a.Name, a => a.Value)));
            while (_entries.Count > Capacity) _entries.Dequeue();
        }
    }

    public List<Entry> After(long id)
    {
        lock (_entries) return _entries.Where(e => e.id > id).ToList();
    }

    /// <summary>Hesla z povelů do protokolu nepatří.</summary>
    public static string Mask(string command)
    {
        var at = command.IndexOf("password ", StringComparison.OrdinalIgnoreCase);
        if (at >= 0) return command[..(at + 9)] + "***";
        return command.StartsWith("set prv.key ", StringComparison.OrdinalIgnoreCase) ? "set prv.key ***" : command;
    }
}
