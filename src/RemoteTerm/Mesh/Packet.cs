using System.Security.Cryptography;
using System.Text;

namespace RemoteTerm.Mesh;

public sealed record Packet(int RouteType, int PayloadType, int HashSize, int HopCount, byte[] Path, byte[] Payload, int? TransportCode)
{
    public const int GroupText = 5;

    static readonly string[] Names = ["REQUEST", "RESPONSE", "TEXT_MESSAGE", "ACK", "ADVERT", "GROUP_TEXT", "GROUP_DATA",
        "ANON_REQUEST", "PATH", "TRACE", "MULTIPART", "CONTROL", "Unknown", "Unknown", "Unknown", "RAW_CUSTOM"];

    public string TypeName => Names[PayloadType];

    /// <summary>header | [transport codes 4 B] | path byte (hash mode:2, hops:6) | path | payload</summary>
    public static Packet? Parse(ReadOnlySpan<byte> raw)
    {
        if (raw.Length < 2) return null;
        int route = raw[0] & 0x03, type = (raw[0] >> 2) & 0x0F, o = 1;
        int? transport = null;
        if (route is 0 or 3)
        {
            if (raw.Length < 6) return null;
            transport = raw[1] | (raw[2] << 8);
            o = 5;
        }
        int pathByte = raw[o++];
        int hashSize = (pathByte >> 6) + 1, hops = pathByte & 0x3F;
        int length = hashSize * hops;
        if (hashSize == 4 || length > 64 || o + length > raw.Length) return null;
        return new Packet(route, type, hashSize, hops, raw.Slice(o, length).ToArray(), raw[(o + length)..].ToArray(), transport);
    }

    /// <summary>Hash nezávislý na cestě – stejný paket přijatý přes různé repeatery se uloží jednou.</summary>
    public byte[] PayloadHash() => SHA256.HashData([(byte)PayloadType, .. Payload]);
}

public sealed record GroupMessage(uint Timestamp, int Flags, string Text, string? Sender);

public static class ChannelCrypto
{
    public static byte[] KeyFromName(string name) => SHA256.HashData(Encoding.UTF8.GetBytes(name))[..16];

    public static byte ChannelHash(byte[] key) => SHA256.HashData(key)[0];

    /// <summary>channel_hash(1) | MAC(2) | AES-128-ECB(timestamp u32, flags, "odesílatel: text")</summary>
    public static GroupMessage? Decrypt(byte[] payload, byte[] key)
    {
        if (payload.Length < 19 || (payload.Length - 3) % 16 != 0 || payload[0] != ChannelHash(key)) return null;
        var cipher = payload.AsSpan(3);
        var secret = new byte[32];
        key.CopyTo(secret, 0);
        if (!CryptographicOperations.FixedTimeEquals(HMACSHA256.HashData(secret, cipher)[..2], payload.AsSpan(1, 2)))
            return null;
        using var aes = Aes.Create();
        aes.Key = key;
        var plain = aes.DecryptEcb(cipher, PaddingMode.None);
        var body = plain.AsSpan(5);
        int zero = body.IndexOf((byte)0);
        var text = Encoding.UTF8.GetString(zero >= 0 ? body[..zero] : body);
        return new GroupMessage(BitConverter.ToUInt32(plain, 0), plain[4], text, SenderOf(text));
    }

    public static string? SenderOf(string text)
    {
        int colon = text.IndexOf(": ", StringComparison.Ordinal);
        if (colon is <= 0 or >= 50) return null;
        var sender = text[..colon];
        return sender.AsSpan().IndexOfAny(':', '[', ']') < 0 ? sender : null;
    }
}
