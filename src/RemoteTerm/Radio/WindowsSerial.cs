using System.Runtime.InteropServices;
using System.Runtime.Versioning;
using Microsoft.Win32;
using Microsoft.Win32.SafeHandles;

namespace RemoteTerm.Radio;

/// <summary>Sériový port přes Win32 API (kernel32).</summary>
[SupportedOSPlatform("windows")]
public sealed class WindowsSerial : ISerialLink
{
    [StructLayout(LayoutKind.Sequential)]
    struct Dcb
    {
        public uint Length, BaudRate, Flags;
        public ushort Reserved, XonLim, XoffLim;
        public byte ByteSize, Parity, StopBits;
        public byte XonChar, XoffChar, ErrorChar, EofChar, EvtChar;
        public ushort Reserved1;
    }

    [StructLayout(LayoutKind.Sequential)]
    struct CommTimeouts { public uint ReadInterval, ReadMultiplier, ReadConstant, WriteMultiplier, WriteConstant; }

    [DllImport("kernel32", SetLastError = true, CharSet = CharSet.Unicode)]
    static extern SafeFileHandle CreateFileW(string name, uint access, uint share, IntPtr security, uint disposition, uint flags, IntPtr template);
    [DllImport("kernel32", SetLastError = true)] static extern bool GetCommState(SafeFileHandle h, ref Dcb dcb);
    [DllImport("kernel32", SetLastError = true)] static extern bool SetCommState(SafeFileHandle h, ref Dcb dcb);
    [DllImport("kernel32", SetLastError = true)] static extern bool SetCommTimeouts(SafeFileHandle h, ref CommTimeouts t);
    [DllImport("kernel32", SetLastError = true)] static extern bool PurgeComm(SafeFileHandle h, uint flags);
    [DllImport("kernel32", SetLastError = true)] static extern bool ReadFile(SafeFileHandle h, byte[] buffer, int count, out int read, IntPtr overlapped);
    [DllImport("kernel32", SetLastError = true)] static extern bool WriteFile(SafeFileHandle h, ref byte buffer, int count, out int written, IntPtr overlapped);

    readonly SafeFileHandle _handle;
    readonly object _writeGate = new();

    WindowsSerial(SafeFileHandle handle) => _handle = handle;

    public static WindowsSerial Open(string port, int baud)
    {
        const uint genericReadWrite = 0xC0000000, openExisting = 3;
        var path = port.StartsWith(@"\\", StringComparison.Ordinal) ? port : @"\\.\" + port;   // nutné pro COM10 a výš
        var handle = CreateFileW(path, genericReadWrite, 0, IntPtr.Zero, openExisting, 0, IntPtr.Zero);
        if (handle.IsInvalid) throw new IOException($"Nelze otevřít {port} (chyba Windows {Marshal.GetLastPInvokeError()})");

        var dcb = new Dcb { Length = (uint)Marshal.SizeOf<Dcb>() };
        // Čtení vrací hned, co je k dispozici: synchronní handle by jinak během čekání blokoval i zápis
        var timeouts = new CommTimeouts { ReadInterval = uint.MaxValue, WriteConstant = 2000 };
        bool ok = GetCommState(handle, ref dcb);
        dcb.BaudRate = (uint)baud;
        dcb.Flags = 0x1011;   // fBinary, DTR a RTS zapnuté (stejně jako výchozí stav na Linuxu)
        dcb.ByteSize = 8;
        dcb.Parity = 0;
        dcb.StopBits = 0;     // 1 stop bit
        if (!ok || !SetCommState(handle, ref dcb) || !SetCommTimeouts(handle, ref timeouts))
        {
            int error = Marshal.GetLastPInvokeError();
            handle.Dispose();
            throw new IOException($"Nelze nastavit {port} (chyba Windows {error})");
        }
        PurgeComm(handle, 0x000C);   // vyprázdnit RX i TX
        return new WindowsSerial(handle);
    }

    public int Read(byte[] buffer, int timeoutMs)
    {
        if (!ReadFile(_handle, buffer, buffer.Length, out int read, IntPtr.Zero))
            throw new IOException("Sériový port byl odpojen");
        if (read == 0) Thread.Sleep(Math.Min(10, timeoutMs));
        return read;
    }

    public void Write(byte[] data)
    {
        lock (_writeGate)
        {
            int sent = 0;
            while (sent < data.Length)
            {
                if (!WriteFile(_handle, ref data[sent], data.Length - sent, out int written, IntPtr.Zero) || written == 0)
                    throw new IOException("Zápis na port selhal");
                sent += written;
            }
        }
    }

    public void Dispose() => _handle.Dispose();

    public static string? AutoDetect()
    {
        using var key = Registry.LocalMachine.OpenSubKey(@"HARDWARE\DEVICEMAP\SERIALCOMM");
        if (key is null) return null;
        // USB převodníky mají přednost před vestavěnými porty (typicky COM1)
        return key.GetValueNames()
            .Select(name => (Device: name, Port: key.GetValue(name) as string))
            .Where(x => x.Port is not null)
            .OrderBy(x => x.Device.Contains("USB", StringComparison.OrdinalIgnoreCase) ? 0 : 1)
            .ThenByDescending(x => int.TryParse(x.Port!.AsSpan(3), out var n) ? n : 0)
            .Select(x => x.Port)
            .FirstOrDefault();
    }
}
