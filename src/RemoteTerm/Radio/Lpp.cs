namespace RemoteTerm.Radio;

public sealed record LppSensor(int channel, string type_name, object value);

/// <summary>Dekodér CayenneLPP podle firmwaru (helpers/sensors/LPPDataHelpers.h). Hodnoty jsou big-endian.</summary>
public static class Lpp
{
    // typ -> název, bajtů na složku, dělitel, se znaménkem, složky
    static readonly Dictionary<int, (string Name, int Size, double Scale, bool Signed, string[] Parts)> Types = new()
    {
        [0] = ("digital input", 1, 1, false, []), [1] = ("digital output", 1, 1, false, []),
        [2] = ("analog input", 2, 100, true, []), [3] = ("analog output", 2, 100, true, []),
        [100] = ("generic sensor", 4, 1, false, []), [101] = ("illuminance", 2, 1, false, []),
        [102] = ("presence", 1, 1, false, []), [103] = ("temperature", 2, 10, true, []),
        [104] = ("humidity", 1, 2, false, []), [113] = ("accelerometer", 2, 1000, true, ["acc_x", "acc_y", "acc_z"]),
        [115] = ("barometer", 2, 10, false, []), [116] = ("voltage", 2, 100, true, []),
        [117] = ("current", 2, 1000, true, []), [118] = ("frequency", 4, 1, false, []),
        [120] = ("percentage", 1, 1, false, []), [121] = ("altitude", 2, 1, true, []),
        [125] = ("concentration", 2, 1, false, []), [128] = ("power", 2, 1, false, []),
        [130] = ("distance", 4, 1000, false, []), [131] = ("energy", 4, 1000, false, []),
        [132] = ("direction", 2, 1, false, []), [133] = ("time", 4, 1, false, []),
        [134] = ("gyrometer", 2, 100, true, ["x", "y", "z"]), [135] = ("colour", 1, 1, false, ["red", "green", "blue"]),
        [136] = ("gps", 3, 10000, true, ["latitude", "longitude", "altitude"]), [142] = ("switch", 1, 1, false, [])
    };

    public static List<LppSensor> Decode(ReadOnlySpan<byte> data)
    {
        var result = new List<LppSensor>();
        int o = 0;
        // Kanál 0 = výplň na konci; neznámý typ nebo useknutá hodnota dekódování ukončí
        while (o + 2 <= data.Length && data[o] != 0)
        {
            int channel = data[o];
            if (!Types.TryGetValue(data[o + 1], out var t)) break;
            o += 2;
            int count = Math.Max(1, t.Parts.Length);
            if (o + count * t.Size > data.Length) break;
            var values = new double[count];
            for (int i = 0; i < count; i++, o += t.Size)
            {
                long raw = 0;
                for (int b = 0; b < t.Size; b++) raw = (raw << 8) | data[o + b];
                if (t.Signed && (raw & (1L << (t.Size * 8 - 1))) != 0) raw -= 1L << (t.Size * 8);
                double scale = t.Name == "gps" && i == 2 ? 100 : t.Scale;
                values[i] = raw / scale;
            }
            object value = t.Parts.Length == 0 ? values[0]
                : t.Parts.Select((name, i) => (name, i)).ToDictionary(x => x.name, x => values[x.i]);
            result.Add(new LppSensor(channel, t.Name, value));
        }
        return result;
    }
}
