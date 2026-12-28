using System.Text.Json;
using RemoteTerm.Data;
using Json = System.Collections.Generic.Dictionary<string, object?>;

namespace RemoteTerm.Mesh;

/// <summary>Pravidelný sběr telemetrie sledovaných uzlů v celé hodiny (UTC).</summary>
public sealed class TelemetryScheduler(RadioService radio, Store store, ILogger<TelemetryScheduler> log) : BackgroundService
{
    public const int MaxTracked = 8, Attempts = 3;
    static readonly int[] Options = [1, 2, 3, 4, 6, 8, 12, 24];

    // Nejvýše 24 dotazů denně na skupinu: čím víc sledovaných uzlů, tím delší nejkratší interval
    static int Shortest(int tracked) => 24 / (24 / (tracked <= 0 ? MaxTracked : Math.Min(tracked, 24)));

    static int Preferred(Json settings) =>
        settings["telemetry_interval_hours"] switch { long l => (int)l, JsonElement e when e.ValueKind == JsonValueKind.Number => (int)e.GetDouble(), _ => 8 }
            is var p && Options.Contains(p) ? p : 8;

    static int Effective(Json settings, int tracked) => Math.Max(Preferred(settings), Shortest(tracked));

    static bool RoutedHourly(Json settings) =>
        settings["telemetry_routed_hourly"] is true or JsonElement { ValueKind: JsonValueKind.True };

    static long NextRun(int hours)
    {
        for (long t = Store.Now / 3600 * 3600 + 3600; ; t += 3600)
            if (DateTimeOffset.FromUnixTimeSeconds(t).Hour % hours == 0) return t;
    }

    public static object Schedule(Store store, string list)
    {
        var settings = store.Settings();
        int tracked = store.SettingList(list).Count;
        int effective = Effective(settings, tracked);
        bool hourly = RoutedHourly(settings);
        return new
        {
            preferred_hours = Preferred(settings), effective_hours = effective,
            options = Options.Where(o => o >= Shortest(tracked)), tracked_count = tracked, max_tracked = MaxTracked,
            next_run_at = tracked > 0 ? NextRun(effective) : (long?)null, routed_hourly = hourly,
            next_routed_run_at = tracked > 0 && hourly ? NextRun(1) : (long?)null
        };
    }

    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        while (!stop.IsCancellationRequested)
        {
            await Task.Delay(TimeSpan.FromSeconds(3600 - Store.Now % 3600 + 5), stop);
            foreach (var (list, repeater) in new[] { ("tracked_telemetry_repeaters", true), ("tracked_telemetry_contacts", false) })
            {
                var keys = store.SettingList(list);
                var settings = store.Settings();
                bool due = DateTimeOffset.UtcNow.Hour % Effective(settings, keys.Count) == 0;
                foreach (var key in keys)
                {
                    if (stop.IsCancellationRequested || !radio.Ready) break;
                    if (store.Contact(key) is not { } contact) continue;
                    // Mimo interval se sbírá jen z uzlů se známou cestou, a jen když je to zapnuté
                    bool routed = (contact.LongN("route_override_len") ?? contact.LongN("direct_path_len") ?? -1) >= 0;
                    if (!due && !(RoutedHourly(settings) && routed)) continue;
                    for (int attempt = 1; attempt <= Attempts; attempt++)
                    {
                        try { await radio.Collect(contact, repeater); break; }
                        catch (Exception e) when (e is not OperationCanceledException)
                        {
                            log.LogInformation("Telemetrie {Key}, pokus {Attempt}: {Error}", key[..12], attempt, e.Message);
                        }
                    }
                }
            }
        }
    }
}
