using System.Buffers.Binary;
using System.Text;

namespace RemoteTerm.Data;

/// <summary>Malý dekodér MessagePack (jen čtení). Pole → List, mapa → Dictionary s textovými klíči.</summary>
public static class MsgPack
{
    public static object? Decode(byte[] data)
    {
        var pos = 0;
        return Read(data, ref pos, 0);
    }

    static ReadOnlySpan<byte> Take(byte[] d, ref int p, long n)
    {
        if (n < 0 || n > d.Length - p) throw new FormatException("Zkrácená data MessagePack");
        var span = d.AsSpan(p, (int)n);
        p += (int)n;
        return span;
    }

    static long UInt(byte[] d, ref int p, int size)
    {
        long v = 0;
        foreach (var b in Take(d, ref p, size)) v = (v << 8) | b;
        return v;
    }

    static object? Read(byte[] d, ref int p, int depth)
    {
        if (depth > 32) throw new FormatException("Příliš hluboké zanoření");
        var t = Take(d, ref p, 1)[0];
        if (t <= 0x7F) return (long)t;
        if (t >= 0xE0) return (long)(sbyte)t;
        if ((t & 0xF0) == 0x80) return Map(d, ref p, t & 0x0F, depth);
        if ((t & 0xF0) == 0x90) return List(d, ref p, t & 0x0F, depth);
        if ((t & 0xE0) == 0xA0) return Text(d, ref p, t & 0x1F);
        switch (t)
        {
            case 0xC0: return null;
            case 0xC2: return false;
            case 0xC3: return true;
            case 0xC4: return Take(d, ref p, UInt(d, ref p, 1)).ToArray();
            case 0xC5: return Take(d, ref p, UInt(d, ref p, 2)).ToArray();
            case 0xC6: return Take(d, ref p, UInt(d, ref p, 4)).ToArray();
            case 0xC7: return Ext(d, ref p, UInt(d, ref p, 1));
            case 0xC8: return Ext(d, ref p, UInt(d, ref p, 2));
            case 0xC9: return Ext(d, ref p, UInt(d, ref p, 4));
            case 0xCA: return (double)BinaryPrimitives.ReadSingleBigEndian(Take(d, ref p, 4));
            case 0xCB: return BinaryPrimitives.ReadDoubleBigEndian(Take(d, ref p, 8));
            case 0xCC: return UInt(d, ref p, 1);
            case 0xCD: return UInt(d, ref p, 2);
            case 0xCE: return UInt(d, ref p, 4);
            case 0xCF: return UInt(d, ref p, 8);
            case 0xD0: return (long)(sbyte)UInt(d, ref p, 1);
            case 0xD1: return (long)(short)UInt(d, ref p, 2);
            case 0xD2: return (long)(int)UInt(d, ref p, 4);
            case 0xD3: return UInt(d, ref p, 8);
            case 0xD4: return Ext(d, ref p, 1);
            case 0xD5: return Ext(d, ref p, 2);
            case 0xD6: return Ext(d, ref p, 4);
            case 0xD7: return Ext(d, ref p, 8);
            case 0xD8: return Ext(d, ref p, 16);
            case 0xD9: return Text(d, ref p, UInt(d, ref p, 1));
            case 0xDA: return Text(d, ref p, UInt(d, ref p, 2));
            case 0xDB: return Text(d, ref p, UInt(d, ref p, 4));
            case 0xDC: return List(d, ref p, UInt(d, ref p, 2), depth);
            case 0xDD: return List(d, ref p, UInt(d, ref p, 4), depth);
            case 0xDE: return Map(d, ref p, UInt(d, ref p, 2), depth);
            case 0xDF: return Map(d, ref p, UInt(d, ref p, 4), depth);
            default: throw new FormatException($"Neznámý typ MessagePack 0x{t:X2}");
        }
    }

    static byte[] Ext(byte[] d, ref int p, long n)
    {
        Take(d, ref p, 1); // typ rozšíření
        return Take(d, ref p, n).ToArray();
    }

    static string Text(byte[] d, ref int p, long n) => Encoding.UTF8.GetString(Take(d, ref p, n));

    static List<object?> List(byte[] d, ref int p, long n, int depth)
    {
        var list = new List<object?>();
        for (long i = 0; i < n; i++) list.Add(Read(d, ref p, depth + 1));
        return list;
    }

    static Dictionary<string, object?> Map(byte[] d, ref int p, long n, int depth)
    {
        var map = new Dictionary<string, object?>();
        for (long i = 0; i < n; i++)
        {
            var key = Read(d, ref p, depth + 1);
            map[key?.ToString() ?? ""] = Read(d, ref p, depth + 1);
        }
        return map;
    }
}
