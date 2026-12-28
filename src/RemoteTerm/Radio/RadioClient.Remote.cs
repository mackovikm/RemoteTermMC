using System.Text;
using System.Threading.Channels;

namespace RemoteTerm.Radio;

/// <summary>Povely pro vzdálené uzly. Odpovědi ze sítě přicházejí jako push zprávy.</summary>
public sealed partial class RadioClient
{
    readonly List<Listener> _listeners = [];

    /// <summary>Odběr push zpráv; založte ho před odesláním požadavku, ať odpověď neuteče.</summary>
    public sealed class Listener(RadioClient owner, Func<byte[], bool> match) : IDisposable
    {
        internal readonly Func<byte[], bool> Match = match;
        internal readonly Channel<byte[]> Frames = Channel.CreateUnbounded<byte[]>();

        /// <summary>Další odpovídající zpráva, null po vypršení času nebo odpojení.</summary>
        public async Task<byte[]?> Next(TimeSpan timeout)
        {
            if (timeout <= TimeSpan.Zero) return null;
            using var cts = new CancellationTokenSource(timeout);
            try { return await Frames.Reader.ReadAsync(cts.Token); }
            catch (Exception e) when (e is OperationCanceledException or ChannelClosedException) { return null; }
        }

        public void Dispose()
        {
            lock (owner._listeners) owner._listeners.Remove(this);
        }
    }

    public Listener Listen(Func<byte[], bool> match)
    {
        var listener = new Listener(this, match);
        lock (_listeners) _listeners.Add(listener);
        return listener;
    }

    void Dispatch(byte[] frame)
    {
        lock (_listeners)
            foreach (var listener in _listeners)
                if (listener.Match(frame)) listener.Frames.Writer.TryWrite(frame);
        _pushes.Writer.TryWrite(frame);
    }

    void CompleteListeners()
    {
        lock (_listeners)
            foreach (var listener in _listeners) listener.Frames.Writer.TryComplete();
    }

    async Task<SentInfo> Sent(byte[] payload, string what)
    {
        var f = await Expect(payload, Resp.Sent, what);
        return new SentInfo(f[1] != 0, Hex.Lower(f.AsSpan(2, 4)), TimeSpan.FromMilliseconds(Bin.U32(f.AsSpan(6))));
    }

    static byte[] Key(string key) => Convert.FromHexString(key);

    public Task<SentInfo> SendLogin(string key, string password) =>
        Sent(Bin.Concat([Cmd.SendLogin], Key(key), Encoding.UTF8.GetBytes(password)), "Přihlášení");

    public Task<SentInfo> SendBinary(string key, byte type, byte[] data) =>
        Sent(Bin.Concat([Cmd.BinaryReq], Key(key), [type], data), "Dotaz na uzel");

    public Task<SentInfo> SendAnon(string key, byte type, byte[] replyPath) =>
        Sent(Bin.Concat([Cmd.SendAnonReq], Key(key), [type], replyPath), "Anonymní dotaz");

    public Task<SentInfo> SendPathDiscovery(string key) =>
        Sent(Bin.Concat([Cmd.PathDiscovery, 0], Key(key)), "Hledání cesty");

    /// <summary>flags: šířka hashe 1 &lt;&lt; (flags &amp; 3) bajtů.</summary>
    public Task<SentInfo> SendTrace(uint tag, int flags, byte[] path) =>
        Sent(Bin.Concat([Cmd.SendTracePath], Bin.U32(tag), Bin.U32(0), [(byte)flags], path), "Trace");

    public Task<SentInfo> SendCli(string key, string command, uint timestamp) =>
        Sent(Bin.Concat([Cmd.SendTxt, 1, 0], Bin.U32(timestamp), Key(key[..12]), Encoding.UTF8.GetBytes(command)), "Odeslání příkazu");

    public Task DiscoverNodes(int typeFilter, uint tag) =>
        Command(Bin.Concat([Cmd.SendControlData, 0x80, (byte)typeFilter], Bin.U32(tag)), "Hledání uzlů");

    /// <summary>Klíč regionu (16 B); null = posílat bez regionu.</summary>
    public Task SetFloodScope(byte[]? key, int protocol) => Command(
        key is not null ? Bin.Concat([Cmd.SetFloodScope, 0], key)
        : protocol >= 12 ? [Cmd.SetFloodScope, 1]
        : Bin.Concat([Cmd.SetFloodScope, 0], new byte[16]), "Nastavení regionu");
}
