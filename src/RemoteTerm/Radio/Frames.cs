using System.Buffers.Binary;
using System.Text;

namespace RemoteTerm.Radio;

public static class Cmd
{
    public const byte AppStart = 1, SendTxt = 2, SendChanTxt = 3, GetContacts = 4, SetTime = 6, Advert = 7,
        SetName = 8, AddUpdateContact = 9, SyncNext = 10, SetRadio = 11, SetTxPower = 12, ResetPath = 13,
        SetLatLon = 14, RemoveContact = 15, Reboot = 19, BattAndStorage = 20, DeviceQuery = 22,
        GetContactByKey = 30, GetChannel = 31, SetChannel = 32, SetOtherParams = 38, GetStats = 56, SetPathHashMode = 61,
        SendLogin = 26, SendTracePath = 36, BinaryReq = 50, PathDiscovery = 52, SetFloodScope = 54,
        SendControlData = 55, SendAnonReq = 57;
}

public static class Resp
{
    public const byte Ok = 0, Err = 1, ContactStart = 2, Contact = 3, ContactEnd = 4, SelfInfo = 5, Sent = 6,
        ContactMsg = 7, ChannelMsg = 8, NoMoreMsgs = 10, Battery = 12, DeviceInfo = 13,
        ContactMsgV3 = 16, ChannelMsgV3 = 17, ChannelInfo = 18, Stats = 24;
    public const byte PushAdvert = 0x80, PushPathUpdate = 0x81, PushAck = 0x82, PushMsgWaiting = 0x83,
        PushLogData = 0x88, PushNewAdvert = 0x8A, PushContactDeleted = 0x8F,
        PushLoginOk = 0x85, PushLoginFail = 0x86, PushTrace = 0x89, PushBinary = 0x8C, PushPathDiscovery = 0x8D,
        PushControlData = 0x8E;
}

public static class Bin
{
    public static uint U32(ReadOnlySpan<byte> s) => BinaryPrimitives.ReadUInt32LittleEndian(s);
    public static int I32(ReadOnlySpan<byte> s) => BinaryPrimitives.ReadInt32LittleEndian(s);
    public static byte[] U32(uint v) { var b = new byte[4]; BinaryPrimitives.WriteUInt32LittleEndian(b, v); return b; }
    public static byte[] I32(int v) { var b = new byte[4]; BinaryPrimitives.WriteInt32LittleEndian(b, v); return b; }
    public static string Str(ReadOnlySpan<byte> s)
    {
        int z = s.IndexOf((byte)0);
        return Encoding.UTF8.GetString(z >= 0 ? s[..z] : s);
    }
    public static byte[] Fixed(string text, int length)
    {
        var buf = new byte[length];
        int n = 0;
        foreach (var rune in text.EnumerateRunes())   // neusekne znak uprostřed
        {
            if (n + rune.Utf8SequenceLength > length) break;
            n += rune.EncodeToUtf8(buf.AsSpan(n));
        }
        return buf;
    }
    public static byte[] Concat(params byte[][] parts)
    {
        var result = new byte[parts.Sum(p => p.Length)];
        int o = 0;
        foreach (var p in parts) { p.CopyTo(result, o); o += p.Length; }
        return result;
    }
}

public sealed record RadioContact(string PublicKey, int Type, int Flags, int PathLen, int HashMode, string Path,
    string Name, uint LastAdvert, double Lat, double Lon, uint LastMod)
{
    public const int FrameLength = 148;

    public static RadioContact Parse(ReadOnlySpan<byte> f)
    {
        if (f.Length < FrameLength) throw new InvalidDataException("Krátký rámec kontaktu");
        byte plen = f[35];
        int hops = plen == 255 ? -1 : plen & 0x3F;
        int mode = plen == 255 ? -1 : plen >> 6;
        int bytes = hops <= 0 ? 0 : Math.Min(64, hops * (mode + 1));
        return new RadioContact(
            Hex.Lower(f.Slice(1, 32)), f[33], f[34], hops, mode,
            Hex.Lower(f.Slice(36, bytes)),
            Bin.Str(f.Slice(100, 32)), Bin.U32(f[132..]),
            Bin.I32(f[136..]) / 1e6, Bin.I32(f[140..]) / 1e6, Bin.U32(f[144..]));
    }

    public byte[] ToAddUpdateFrame()
    {
        var path = new byte[64];
        var raw = Convert.FromHexString(Path);
        raw.AsSpan(0, Math.Min(64, raw.Length)).CopyTo(path);
        byte plen = PathLen < 0 ? (byte)255 : (byte)((PathLen & 0x3F) | (Math.Max(0, HashMode) << 6));
        return Bin.Concat([Cmd.AddUpdateContact], Convert.FromHexString(PublicKey), [(byte)Type, (byte)Flags, plen],
            path, Bin.Fixed(Name, 32), Bin.U32(LastAdvert), Bin.I32((int)(Lat * 1e6)), Bin.I32((int)(Lon * 1e6)));
    }
}

public sealed record SelfInfo(int AdvType, int TxPower, int MaxTxPower, string PublicKey, double Lat, double Lon,
    int MultiAcks, int AdvLocPolicy, int TelemetryMode, bool ManualAddContacts, double Freq, double Bw, int Sf, int Cr, string Name)
{
    public static SelfInfo Parse(ReadOnlySpan<byte> f)
    {
        if (f.Length < 58) throw new InvalidDataException("Krátká odpověď SELF_INFO");
        return new SelfInfo(f[1], f[2], f[3], Hex.Lower(f.Slice(4, 32)),
            Bin.I32(f[36..]) / 1e6, Bin.I32(f[40..]) / 1e6, f[44], f[45], f[46], f[47] > 0,
            Bin.U32(f[48..]) / 1000.0, Bin.U32(f[52..]) / 1000.0, f[56], f[57], Bin.Str(f[58..]));
    }
}

public sealed record DeviceInfo(int Protocol, int MaxContacts, int MaxChannels, string? Build, string? Model,
    string? Version, int? PathHashMode)
{
    public static DeviceInfo Parse(ReadOnlySpan<byte> f)
    {
        int ver = f[1];
        if (ver < 3 || f.Length < 80) return new DeviceInfo(ver, 100, 8, null, null, null, null);
        return new DeviceInfo(ver, f[2] * 2, f[3], Bin.Str(f.Slice(8, 12)), Bin.Str(f.Slice(20, 40)),
            Bin.Str(f.Slice(60, 20)), ver >= 10 && f.Length >= 82 ? f[81] : null);
    }
}

public sealed record SentInfo(bool Flood, string ExpectedAck, TimeSpan SuggestedTimeout);

/// <summary>Zpráva dekódovaná přímo rádiem (z jeho fronty).</summary>
public sealed record QueuedMessage(bool IsChannel, string? PubKeyPrefix, int ChannelIndex, int TxtType,
    uint SenderTimestamp, string? Signature, string Text, double? Snr)
{
    public static QueuedMessage? Parse(ReadOnlySpan<byte> f)
    {
        byte code = f[0];
        bool v3 = code is Resp.ContactMsgV3 or Resp.ChannelMsgV3;
        bool chan = code is Resp.ChannelMsg or Resp.ChannelMsgV3;
        if (!chan && code is not (Resp.ContactMsg or Resp.ContactMsgV3)) return null;
        int o = 1;
        double? snr = null;
        if (v3) { snr = (sbyte)f[1] / 4.0; o += 3; }
        string? prefix = null;
        int index = -1;
        if (chan) index = f[o++];
        else { prefix = Hex.Lower(f.Slice(o, 6)); o += 6; }
        o++; // délka cesty
        int type = f[o++];
        uint ts = Bin.U32(f[o..]); o += 4;
        string? signature = null;
        if (!chan && type == 2) { signature = Hex.Lower(f.Slice(o, 4)); o += 4; }
        return new QueuedMessage(chan, prefix, index, type, ts, signature, Bin.Str(f[o..]), snr);
    }
}
