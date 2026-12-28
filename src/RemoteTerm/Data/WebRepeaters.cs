using System.Globalization;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace RemoteTerm.Data;

public sealed record KnownRepeater(string public_key, string name, double lat, double lon, string source);

/// <summary>
/// Repeatery mimo kontakty rádia: ručně importovaný soubor ("file") a veřejná mapa MeshCore ("web").
/// Importovaný seznam má přednost; mapa se stahuje, jen když v něm hash chybí.
/// </summary>
public sealed partial class WebRepeaters
{
    static readonly TimeSpan AutoInterval = TimeSpan.FromHours(6);
    const int MaxDownload = 64 * 1024 * 1024;

    readonly Store store;
    readonly ILogger<WebRepeaters> log;
    readonly HttpClient http = new() { Timeout = TimeSpan.FromSeconds(30), MaxResponseContentBufferSize = MaxDownload };
    readonly SemaphoreSlim gate = new(1, 1);
    readonly string[] urls;
    readonly string czechUrl;
    readonly bool autoDownload;
    DateTimeOffset lastAttempt = DateTimeOffset.MinValue;
    string? lastError;

    public WebRepeaters(Store store, ILogger<WebRepeaters> log)
    {
        this.store = store;
        this.log = log;
        const string query = "/api/v1/nodes?binary=1&short=1";
        urls = Environment.GetEnvironmentVariable("MESHCORE_MAP_URL") is { Length: > 0 } custom
            ? [custom]
            : ["https://map.meshcore.io" + query, "https://map.meshcore.dev" + query, "https://meshcore.dev" + query];
        czechUrl = Environment.GetEnvironmentVariable("MESHCORE_CZ_URL") is { Length: > 0 } cz
            ? cz : "https://analyzer.meshcore.cz/api/nodes?role=repeater";
        autoDownload = Environment.GetEnvironmentVariable("MESHCORE_MAP_AUTO") != "0";
        http.DefaultRequestHeaders.UserAgent.ParseAdd("RemoteTerm-dotnet/0.1");
        store.Db.Execute("""
            CREATE TABLE IF NOT EXISTS web_repeaters (
                source TEXT NOT NULL, public_key TEXT NOT NULL, name TEXT NOT NULL, lat REAL, lon REAL,
                updated INTEGER NOT NULL, PRIMARY KEY (source, public_key));
            CREATE INDEX IF NOT EXISTS idx_web_repeaters_key ON web_repeaters(public_key);
            CREATE TABLE IF NOT EXISTS web_repeaters_settings (name TEXT PRIMARY KEY, value TEXT NOT NULL);
            """);
    }

    public object Status()
    {
        long Count(string source) => store.Db.Scalar("SELECT COUNT(*) FROM web_repeaters WHERE source = ?", source);
        var updated = store.Db.Scalar("SELECT MAX(updated) FROM web_repeaters WHERE source = 'web'");
        return new
        {
            imported = Count("file"),
            web = Count("web"),
            web_updated = updated > 0 ? updated : (long?)null,
            auto_download = autoDownload,
            source = Source,
            custom_url = Setting("url") ?? "",
            used = Setting("used"),
            error = lastError
        };
    }

    /// <summary>
    /// Zdroj repeaterů: "cz" = český analyzer (výchozí), "map-cz" = map.meshcore.io jen ČR,
    /// "map" = map.meshcore.io celý svět, "custom" = vlastní adresa.
    /// </summary>
    public string Source => Setting("source") is "map-cz" or "map" or "custom" ? Setting("source")! : "cz";

    string? Setting(string name) =>
        store.Db.One("SELECT value FROM web_repeaters_settings WHERE name = ?", name)?.Str("value");

    void Save(string name, string value) =>
        store.Db.Execute("INSERT OR REPLACE INTO web_repeaters_settings (name, value) VALUES (?, ?)", name, value);

    public void SetSource(string source, string? customUrl)
    {
        if (source is not ("cz" or "map-cz" or "map" or "custom")) throw new FormatException("Neznámý zdroj");
        var url = customUrl?.Trim() ?? "";
        if (source == "custom" && !(Uri.TryCreate(url, UriKind.Absolute, out var u) && u.Scheme is "http" or "https"))
            throw new FormatException("Zadejte adresu začínající http:// nebo https://");
        if (source == Source && (source != "custom" || url == Setting("url"))) return;
        Save("source", source);
        if (source == "custom") Save("url", url);
        ClearDownload();
    }

    /// <summary>Smaže seznam stažený z webu (importovaný soubor i kontakty zůstávají).</summary>
    public void ClearDownload()
    {
        store.Db.Execute("DELETE FROM web_repeaters WHERE source = 'web'");
        store.Db.Execute("DELETE FROM web_repeaters_settings WHERE name = 'used'");
        lastAttempt = DateTimeOffset.MinValue;
        lastError = null;
    }

    public int Import(byte[] data)
    {
        var list = Parse(data);
        Replace("file", list);
        return list.Count;
    }

    public void ClearImport() => store.Db.Execute("DELETE FROM web_repeaters WHERE source = 'file'");

    /// <summary>Stáhne seznam z mapy. Vrací počet repeaterů; při chybě vyhodí výjimku s popisem.</summary>
    public async Task<int> Download(CancellationToken cancel = default)
    {
        await gate.WaitAsync(cancel);
        try { return await DownloadLocked(cancel); }
        finally { gate.Release(); }
    }

    async Task<int> DownloadLocked(CancellationToken cancel)
    {
        lastAttempt = DateTimeOffset.UtcNow;
        var errors = new List<string>();
        var source = Source;
        // Český analyzer má jako zálohu oficiální mapu omezenou na ČR; ostatní zdroje se berou přesně
        IEnumerable<string> addresses = source switch
        {
            "cz" => urls.Prepend(czechUrl),
            "custom" => [Setting("url") ?? ""],
            _ => urls
        };
        foreach (var url in addresses)
        {
            try
            {
                var paged = (source == "cz" && url == czechUrl)
                            || (source == "custom" && url.Contains("/api/nodes", StringComparison.Ordinal) && !url.Contains("binary="));
                var list = paged
                    ? await FetchPaged(url, cancel)
                    : Parse(await http.GetByteArrayAsync(url, cancel));
                if (source is "cz" or "map-cz")
                {
                    // Uzly bez polohy bereme jen z českého analyzeru; na světové mapě je nelze zařadit
                    var keepUnknown = paged;
                    list = list.Where(r => r.lat == 0 && r.lon == 0 ? keepUnknown : CzechBorder.Contains(r.lat, r.lon)).ToList();
                }
                if (list.Count == 0) throw new FormatException("seznam neobsahuje žádný repeater");
                Replace("web", list);
                Save("used", new Uri(url).Host);
                lastError = null;
                return list.Count;
            }
            catch (Exception e) when (e is not OperationCanceledException || !cancel.IsCancellationRequested)
            {
                errors.Add($"{new Uri(url).Host}: {e.Message}");
            }
        }
        lastError = string.Join("; ", errors);
        log.LogWarning("Stažení seznamu repeaterů selhalo: {Error}", lastError);
        throw new IOException(lastError);
    }

    /// <summary>Seznam z analyzeru (CoreScope) po stránkách: {"nodes": [...], "total": n}.</summary>
    async Task<List<KnownRepeater>> FetchPaged(string url, CancellationToken cancel)
    {
        var all = new Dictionary<string, KnownRepeater>();
        var offset = 0;
        for (var page = 0; page < 200; page++)
        {
            var separator = url.Contains('?') ? '&' : '?';
            var data = await http.GetByteArrayAsync($"{url}{separator}limit=500&offset={offset}", cancel);
            using var json = JsonDocument.Parse(data);
            var nodes = json.RootElement.GetProperty("nodes").GetArrayLength();
            if (nodes == 0) break;
            Collect(FromJson(json.RootElement), all);
            offset += nodes;
            if (json.RootElement.TryGetProperty("total", out var total) && offset >= total.GetInt32()) break;
        }
        return [.. all.Values];
    }

    void Replace(string source, List<KnownRepeater> list) => store.Db.Transaction(() =>
    {
        store.Db.Execute("DELETE FROM web_repeaters WHERE source = ?", source);
        var now = Store.Now;
        foreach (var r in list)
            store.Db.Execute("INSERT OR REPLACE INTO web_repeaters (source, public_key, name, lat, lon, updated) VALUES (?, ?, ?, ?, ?, ?)",
                source, r.public_key, r.name, r.lat, r.lon, now);
        return true;
    });

    static KnownRepeater FromRow(Row r) => new(r.Str("public_key"), r.Str("name"),
        Convert.ToDouble(r["lat"] ?? 0d, CultureInfo.InvariantCulture),
        Convert.ToDouble(r["lon"] ?? 0d, CultureInfo.InvariantCulture), r.Str("source"));

    List<KnownRepeater> ByPrefix(string prefix)
    {
        List<Row> Query(string source) => store.Db.Query(
            "SELECT * FROM web_repeaters WHERE source = ? AND public_key >= ? AND public_key < ? LIMIT 10",
            source, prefix, prefix + "g");
        var rows = Query("file");
        if (rows.Count == 0) rows = Query("web");
        return rows.Select(FromRow).ToList();
    }

    /// <summary>Najde hashe z cest; když některý chybí, nejvýše jednou za 6 hodin stáhne mapu.</summary>
    public async Task<Dictionary<string, List<KnownRepeater>>> Resolve(IEnumerable<string> prefixes, CancellationToken cancel)
    {
        var wanted = prefixes.Select(p => p.ToLowerInvariant()).Where(p => HexPrefix().IsMatch(p)).Distinct().Take(200).ToList();
        var found = wanted.ToDictionary(p => p, ByPrefix);
        if (autoDownload && found.Values.Any(v => v.Count == 0))
        {
            await gate.WaitAsync(cancel);
            try
            {
                if (DateTimeOffset.UtcNow - lastAttempt > AutoInterval && !FreshInDatabase())
                    await DownloadLocked(cancel);
            }
            catch (IOException) { /* chyba je v lastError a v logu */ }
            finally { gate.Release(); }
            found = wanted.ToDictionary(p => p, ByPrefix);
        }
        return found;
    }

    bool FreshInDatabase() =>
        Store.Now - store.Db.Scalar("SELECT MAX(updated) FROM web_repeaters WHERE source = 'web'")
        < (long)AutoInterval.TotalSeconds;

    public List<KnownRepeater> Search(string query)
    {
        query = query.Trim();
        if (query.Length < 2) return [];
        // Porovnání v C#, protože SQLite neumí malá/velká písmena s diakritikou
        var hex = query.ToLowerInvariant();
        return store.Db.Query("SELECT * FROM web_repeaters ORDER BY source, name").Select(FromRow)
            .Where(r => r.public_key.StartsWith(hex, StringComparison.Ordinal)
                        || r.name.Contains(query, StringComparison.OrdinalIgnoreCase))
            .DistinctBy(r => r.public_key).Take(20).ToList();
    }

    /// <summary>Repeatery s polohou pro mapu; importovaný záznam má přednost před staženým.</summary>
    public List<KnownRepeater> OnMap() =>
        store.Db.Query("SELECT * FROM web_repeaters WHERE lat <> 0 OR lon <> 0 ORDER BY source").Select(FromRow)
            .Where(r => Math.Abs(r.lat) <= 90 && Math.Abs(r.lon) <= 180)
            .DistinctBy(r => r.public_key).ToList();

    public KnownRepeater? Get(string key) =>
        store.Db.One("SELECT * FROM web_repeaters WHERE public_key = ? ORDER BY source LIMIT 1", key.ToLowerInvariant())
            is { } row ? FromRow(row) : null;

    // ---------- rozbor souboru ----------

    /// <summary>MessagePack z mapy, JSON, nebo text "veřejný_klíč;název" po řádcích.</summary>
    public static List<KnownRepeater> Parse(byte[] data)
    {
        var start = data.AsSpan().StartsWith(Encoding.UTF8.Preamble) ? 3 : 0;
        while (start < data.Length && data[start] is (byte)' ' or (byte)'\r' or (byte)'\n' or (byte)'\t') start++;
        if (start >= data.Length) throw new FormatException("Soubor je prázdný");

        var list = new Dictionary<string, KnownRepeater>();
        if (data[start] is (byte)'{' or (byte)'[') Collect(FromJson(JsonDocument.Parse(data.AsMemory(start)).RootElement), list);
        else if (data[start] >= 0x80) Collect(MsgPack.Decode(data), list);
        else ParseText(Encoding.UTF8.GetString(data, start, data.Length - start), list);

        if (list.Count == 0) throw new FormatException("V souboru nebyl nalezen žádný repeater (neznámý formát)");
        return [.. list.Values];
    }

    static void ParseText(string text, Dictionary<string, KnownRepeater> list)
    {
        foreach (var line in text.Split('\n'))
        {
            var match = TextLine().Match(line.Trim());
            if (!match.Success) continue;
            var key = match.Groups[1].Value.ToLowerInvariant();
            var name = match.Groups[2].Value.Trim().Trim('"');
            list[key] = new KnownRepeater(key, name.Length > 0 ? name : key[..8], 0, 0, "file");
        }
    }

    static object? FromJson(JsonElement e) => e.ValueKind switch
    {
        JsonValueKind.Object => e.EnumerateObject().GroupBy(p => p.Name).ToDictionary(g => g.Key, g => FromJson(g.Last().Value)),
        JsonValueKind.Array => e.EnumerateArray().Select(FromJson).ToList(),
        JsonValueKind.String => e.GetString(),
        JsonValueKind.Number => e.GetDouble(),
        JsonValueKind.True => true,
        JsonValueKind.False => false,
        _ => null
    };

    static void Collect(object? root, Dictionary<string, KnownRepeater> list)
    {
        IEnumerable<object?> items = root switch
        {
            List<object?> l => l,
            Dictionary<string, object?> m when (m.GetValueOrDefault("nodes") ?? m.GetValueOrDefault("contacts")) is List<object?> l => l,
            Dictionary<string, object?> m => m.Values,
            _ => []
        };
        foreach (var item in items)
        {
            if (item is not Dictionary<string, object?> o) continue;
            object? Get(params string[] names) => names.Select(n => o.GetValueOrDefault(n)).FirstOrDefault(v => v is not null);
            var pk = Get("pk", "public_key") switch
            {
                byte[] b => Convert.ToHexString(b).ToLowerInvariant(),
                string s => s.ToLowerInvariant(),
                _ => null
            };
            if (pk is null || !FullKey().IsMatch(pk)) continue;
            double Number(object? v) => v is not null
                && double.TryParse(Convert.ToString(v, CultureInfo.InvariantCulture), NumberStyles.Float, CultureInfo.InvariantCulture, out var d)
                && double.IsFinite(d) ? d : 0;
            var type = Get("t", "type");
            if (type is not null && Number(type) != 2) continue; // jen repeatery
            if (Get("role") is string role && role != "repeater") continue;
            var name = Get("n", "adv_name", "name")?.ToString();
            list[pk] = new KnownRepeater(pk, string.IsNullOrWhiteSpace(name) ? pk[..8] : name,
                Number(Get("lat", "adv_lat", "latitude")), Number(Get("lon", "adv_lon", "longitude")), "file");
        }
    }

    [GeneratedRegex("^[0-9a-f]{2,64}$")] private static partial Regex HexPrefix();
    [GeneratedRegex("^[0-9a-f]{64}$")] private static partial Regex FullKey();
    [GeneratedRegex("^\"?([0-9a-fA-F]{64})\"?(?:\\s*[;,\\t ]\\s*(.*))?$")] private static partial Regex TextLine();
}
