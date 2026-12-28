using System.Text;
using System.Threading.Channels;

namespace RemoteTerm.Radio;

public sealed class RadioException(string message) : Exception(message);

/// <summary>
/// MeshCore Companion protokol přes sériovou linku. Rámec: '&lt;' (k rádiu) / '&gt;' (od rádia),
/// délka u16 LE, data. V jednu chvíli běží jen jeden příkaz; push zprávy (kód &gt;= 0x80) jdou do <see cref="Pushes"/>.
/// </summary>
public sealed partial class RadioClient : IDisposable
{
    const int MaxFrame = 300;
    static readonly TimeSpan DefaultTimeout = TimeSpan.FromSeconds(5);

    readonly ISerialLink _port;
    readonly ILogger _log;
    readonly SemaphoreSlim _lock = new(1, 1);
    readonly Channel<byte[]> _responses = Channel.CreateUnbounded<byte[]>();
    readonly Channel<byte[]> _pushes = Channel.CreateBounded<byte[]>(
        new BoundedChannelOptions(2000) { FullMode = BoundedChannelFullMode.DropOldest });
    readonly CancellationTokenSource _closed = new();
    readonly Thread _reader;

    public ChannelReader<byte[]> Pushes => _pushes.Reader;
    public CancellationToken Disconnected => _closed.Token;

    public RadioClient(string path, int baud, ILogger log)
    {
        _log = log;
        _port = SerialLink.Open(path, baud);
        _reader = new Thread(ReadLoop) { IsBackground = true, Name = "radio-rx" };
        _reader.Start();
    }

    void ReadLoop()
    {
        var chunk = new byte[512];
        var pending = new List<byte>(1024);
        try
        {
            while (!_closed.IsCancellationRequested)
            {
                int n = _port.Read(chunk, 200);
                if (n == 0) continue;
                pending.AddRange(chunk.AsSpan(0, n));
                while (true)
                {
                    int start = pending.IndexOf((byte)'>');   // před rámcem může být ladicí výpis firmwaru
                    if (start < 0) { pending.Clear(); break; }
                    if (start > 0) pending.RemoveRange(0, start);
                    if (pending.Count < 3) break;
                    int size = pending[1] | (pending[2] << 8);
                    if (size is 0 or > MaxFrame) { pending.RemoveAt(0); continue; }
                    if (pending.Count < 3 + size) break;
                    var frame = pending.GetRange(3, size).ToArray();
                    pending.RemoveRange(0, 3 + size);
                    if (frame[0] >= 0x80) Dispatch(frame);
                    else _responses.Writer.TryWrite(frame);
                }
            }
        }
        catch (Exception e)
        {
            if (!_closed.IsCancellationRequested) _log.LogWarning("Spojení s rádiem ztraceno: {Error}", e.Message);
        }
        finally
        {
            _closed.Cancel();
            _pushes.Writer.TryComplete();
            CompleteListeners();
            _responses.Writer.TryComplete();
        }
    }

    void Send(byte[] payload)
    {
        if (_closed.IsCancellationRequested) throw new RadioException("Rádio není připojeno");
        var frame = new byte[payload.Length + 3];
        frame[0] = (byte)'<';
        frame[1] = (byte)payload.Length;
        frame[2] = (byte)(payload.Length >> 8);
        payload.CopyTo(frame, 3);
        _log.LogDebug("TX {Frame}", Convert.ToHexString(payload));
        _port.Write(frame);
    }

    async Task<byte[]> Receive(TimeSpan timeout)
    {
        using var cts = CancellationTokenSource.CreateLinkedTokenSource(_closed.Token);
        cts.CancelAfter(timeout);
        try
        {
            var frame = await _responses.Reader.ReadAsync(cts.Token);
            _log.LogDebug("RX {Frame}", Convert.ToHexString(frame));
            return frame;
        }
        catch (Exception e) when (e is OperationCanceledException or ChannelClosedException)
        {
            throw new RadioException(_closed.IsCancellationRequested ? "Rádio se odpojilo" : "Rádio neodpovědělo včas");
        }
    }

    async Task<T> Locked<T>(Func<Task<T>> action)
    {
        await _lock.WaitAsync();
        try
        {
            while (_responses.Reader.TryRead(out _)) { }   // zahodit opožděné odpovědi
            return await action();
        }
        catch (IOException e) { throw new RadioException(e.Message); }
        finally { _lock.Release(); }
    }

    async Task<byte[]> Request(byte[] payload, params byte[] expected) => await Locked(async () =>
    {
        Send(payload);
        while (true)
        {
            var f = await Receive(DefaultTimeout);
            if (expected.Contains(f[0]) || f[0] == Resp.Err) return f;
        }
    });

    async Task<byte[]> Expect(byte[] payload, byte expected, string what)
    {
        var f = await Request(payload, expected);
        if (f[0] != expected) throw new RadioException($"{what}: rádio vrátilo chybu {(f.Length > 1 ? f[1] : 0)}");
        return f;
    }

    Task Command(byte[] payload, string what) => Expect(payload, Resp.Ok, what);

    public async Task<SelfInfo> AppStart() => SelfInfo.Parse(await Expect(
        Bin.Concat([Cmd.AppStart, 3], Encoding.ASCII.GetBytes("      rtnet")), Resp.SelfInfo, "Inicializace"));

    public async Task<DeviceInfo> DeviceQuery() =>
        DeviceInfo.Parse(await Expect([Cmd.DeviceQuery, 3], Resp.DeviceInfo, "Dotaz na zařízení"));

    public Task SetTime(uint unix) => Command(Bin.Concat([Cmd.SetTime], Bin.U32(unix)), "Nastavení času");
    public Task Advertise(bool flood) => Command(flood ? [Cmd.Advert, 1] : [Cmd.Advert], "Advert");
    public Task SetName(string name) => Command(Bin.Concat([Cmd.SetName], Encoding.UTF8.GetBytes(name)), "Nastavení jména");
    public Task SetCoords(double lat, double lon) => Command(
        Bin.Concat([Cmd.SetLatLon], Bin.I32((int)(lat * 1e6)), Bin.I32((int)(lon * 1e6)), Bin.I32(0)), "Nastavení polohy");
    public Task SetTxPower(int dbm) => Command(Bin.Concat([Cmd.SetTxPower], Bin.I32(dbm)), "Nastavení výkonu");
    public Task SetRadio(double freq, double bw, int sf, int cr) => Command(Bin.Concat([Cmd.SetRadio],
        Bin.U32((uint)Math.Round(freq * 1000)), Bin.U32((uint)Math.Round(bw * 1000)), [(byte)sf, (byte)cr]), "Nastavení rádia");
    public Task SetOtherParams(bool manualAdd, int telemetryMode, int advLocPolicy, int multiAcks) => Command(
        [Cmd.SetOtherParams, manualAdd ? (byte)1 : (byte)0, (byte)telemetryMode, (byte)advLocPolicy, (byte)multiAcks], "Nastavení parametrů");
    public Task SetPathHashMode(int mode) => Command([Cmd.SetPathHashMode, 0, (byte)mode], "Nastavení path hash");
    public Task ResetPath(string key) => Command(Bin.Concat([Cmd.ResetPath], Convert.FromHexString(key)), "Reset cesty");
    public Task AddOrUpdateContact(RadioContact c) => Command(c.ToAddUpdateFrame(), "Uložení kontaktu");

    public async Task<bool> RemoveContact(string key) =>
        (await Request(Bin.Concat([Cmd.RemoveContact], Convert.FromHexString(key)), Resp.Ok))[0] == Resp.Ok;

    public async Task<RadioContact?> GetContact(string key)
    {
        var f = await Request(Bin.Concat([Cmd.GetContactByKey], Convert.FromHexString(key)), Resp.Contact);
        return f[0] == Resp.Contact ? RadioContact.Parse(f) : null;
    }

    public Task<List<RadioContact>> GetContacts() => Locked(async () =>
    {
        Send([Cmd.GetContacts]);
        var list = new List<RadioContact>();
        while (true)
        {
            var f = await Receive(DefaultTimeout);
            if (f[0] == Resp.Contact) list.Add(RadioContact.Parse(f));
            else if (f[0] == Resp.ContactEnd) return list;
            else if (f[0] == Resp.Err) throw new RadioException("Načtení kontaktů selhalo");
        }
    });

    public async Task<(string Name, byte[] Key)?> GetChannel(int index)
    {
        var f = await Request([Cmd.GetChannel, (byte)index], Resp.ChannelInfo);
        if (f[0] != Resp.ChannelInfo || f.Length < 50) return null;
        return (Bin.Str(f.AsSpan(2, 32)), f.AsSpan(34, 16).ToArray());
    }

    public Task SetChannel(int index, string name, byte[] key) =>
        Command(Bin.Concat([Cmd.SetChannel, (byte)index], Bin.Fixed(name, 32), key), "Nastavení kanálu");

    public async Task<QueuedMessage?> NextMessage()
    {
        var f = await Request([Cmd.SyncNext], Resp.ContactMsg, Resp.ChannelMsg, Resp.ContactMsgV3, Resp.ChannelMsgV3, Resp.NoMoreMsgs);
        return f[0] is Resp.NoMoreMsgs or Resp.Err ? null : QueuedMessage.Parse(f);
    }

    public async Task<SentInfo> SendDirect(string key, string text, uint timestamp, int attempt)
    {
        var f = await Expect(Bin.Concat([Cmd.SendTxt, 0, (byte)attempt], Bin.U32(timestamp),
            Convert.FromHexString(key[..12]), Encoding.UTF8.GetBytes(text)), Resp.Sent, "Odeslání zprávy");
        return new SentInfo(f[1] != 0, Hex.Lower(f.AsSpan(2, 4)), TimeSpan.FromMilliseconds(Bin.U32(f.AsSpan(6))));
    }

    public Task SendChannel(int index, string text, uint timestamp) => Command(
        Bin.Concat([Cmd.SendChanTxt, 0, (byte)index], Bin.U32(timestamp), Encoding.UTF8.GetBytes(text)), "Odeslání do kanálu");

    public Task Reboot() => Locked(() => { Send(Bin.Concat([Cmd.Reboot], "reboot"u8.ToArray())); return Task.FromResult(true); });

    public async Task<byte[]?> Stats(byte kind)
    {
        var f = await Request([Cmd.GetStats, kind], Resp.Stats);
        return f[0] == Resp.Stats ? f : null;
    }

    public void Dispose()
    {
        _closed.Cancel();
        _reader.Join(1000);
        _port.Dispose();
    }
}
