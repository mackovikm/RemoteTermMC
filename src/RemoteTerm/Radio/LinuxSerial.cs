using System.Runtime.InteropServices;

namespace RemoteTerm.Radio;

/// <summary>Sériový port přes libc (termios), bez NuGet balíčku System.IO.Ports.</summary>
public sealed class LinuxSerial : ISerialLink
{
    const int O_RDWR = 0x2, O_NOCTTY = 0x100, O_NONBLOCK = 0x800;
    const short POLLIN = 0x1, POLLOUT = 0x4, POLLERR = 0x8, POLLHUP = 0x10, POLLNVAL = 0x20;
    const int EINTR = 4, EAGAIN = 11;
    const uint CREAD = 0x80, CLOCAL = 0x800, CSTOPB = 0x40, CRTSCTS = 0x80000000;
    const int CflagOffset = 8; // c_iflag, c_oflag, c_cflag – stejné na x64 i arm64 glibc

    [StructLayout(LayoutKind.Sequential)]
    struct PollFd { public int Fd; public short Events; public short Revents; }

    [DllImport("libc", SetLastError = true)] static extern int open(string path, int flags);
    [DllImport("libc", SetLastError = true)] static extern int close(int fd);
    [DllImport("libc", SetLastError = true)] static extern nint read(int fd, byte[] buf, nint count);
    [DllImport("libc", SetLastError = true)] static extern nint write(int fd, ref byte buf, nint count);
    [DllImport("libc", SetLastError = true)] static extern int poll(ref PollFd fds, uint n, int timeoutMs);
    [DllImport("libc", SetLastError = true)] static extern int tcgetattr(int fd, IntPtr termios);
    [DllImport("libc", SetLastError = true)] static extern int tcsetattr(int fd, int actions, IntPtr termios);
    [DllImport("libc")] static extern void cfmakeraw(IntPtr termios);
    [DllImport("libc", SetLastError = true)] static extern int cfsetispeed(IntPtr termios, uint speed);
    [DllImport("libc", SetLastError = true)] static extern int cfsetospeed(IntPtr termios, uint speed);
    [DllImport("libc")] static extern int tcflush(int fd, int queue);
    [DllImport("libc")] static extern IntPtr gnu_get_libc_version();

    /// <summary>Od glibc 2.42 berou cfset*speed přímo rychlost v Bd, starší verze kód Bxxx.</summary>
    static bool SpeedIsBaud()
    {
        try { return Version.TryParse(Marshal.PtrToStringAnsi(gnu_get_libc_version()), out var v) && v >= new Version(2, 42); }
        catch (EntryPointNotFoundException) { return false; } // jiná libc než glibc (musl)
    }

    readonly object _gate = new();
    int _fd;

    LinuxSerial(int fd) => _fd = fd;

    public static LinuxSerial Open(string path, int baud)
    {
        uint speed = baud switch
        {
            9600 => 0x000D, 19200 => 0x000E, 38400 => 0x000F, 57600 => 0x1001,
            115200 => 0x1002, 230400 => 0x1003, 460800 => 0x1004, 921600 => 0x1007,
            _ => throw new ArgumentException($"Nepodporovaná rychlost {baud}")
        };
        if (SpeedIsBaud()) speed = (uint)baud;
        int fd = open(path, O_RDWR | O_NOCTTY | O_NONBLOCK);
        if (fd < 0) throw new IOException($"Nelze otevřít {path} (errno {Marshal.GetLastPInvokeError()})");

        var tio = Marshal.AllocHGlobal(512);
        try
        {
            if (tcgetattr(fd, tio) != 0) throw new IOException($"{path} není sériový port");
            cfmakeraw(tio);
            uint cflag = (uint)Marshal.ReadInt32(tio, CflagOffset);
            Marshal.WriteInt32(tio, CflagOffset, (int)((cflag & ~(CSTOPB | CRTSCTS)) | CREAD | CLOCAL));
            if (cfsetispeed(tio, speed) != 0 || cfsetospeed(tio, speed) != 0)
                throw new IOException($"{path}: nelze nastavit rychlost {baud}");
            if (tcsetattr(fd, 0, tio) != 0) throw new IOException($"Nelze nastavit {path}");
            tcflush(fd, 2);
        }
        catch { close(fd); throw; }
        finally { Marshal.FreeHGlobal(tio); }
        return new LinuxSerial(fd);
    }

    /// <summary>Vrací počet přečtených bajtů, 0 při vypršení času; při odpojení vyhodí výjimku.</summary>
    public int Read(byte[] buffer, int timeoutMs)
    {
        var p = new PollFd { Fd = _fd, Events = POLLIN };
        int r = poll(ref p, 1, timeoutMs);
        if (r == 0) return 0;
        if (r < 0) return Marshal.GetLastPInvokeError() == EINTR ? 0 : throw new IOException("poll selhal");
        if ((p.Revents & POLLIN) != 0)
        {
            nint n = read(_fd, buffer, buffer.Length);
            if (n > 0) return (int)n;
            if (n < 0 && Marshal.GetLastPInvokeError() is EAGAIN or EINTR) return 0;
            throw new IOException("Sériový port byl odpojen");
        }
        if ((p.Revents & (POLLERR | POLLHUP | POLLNVAL)) != 0) throw new IOException("Sériový port byl odpojen");
        return 0;
    }

    public void Write(byte[] data)
    {
        lock (_gate)
        {
            int sent = 0;
            while (sent < data.Length)
            {
                if (_fd < 0) throw new IOException("Port je zavřený");
                nint n = write(_fd, ref data[sent], data.Length - sent);
                if (n > 0) { sent += (int)n; continue; }
                if (Marshal.GetLastPInvokeError() is not (EAGAIN or EINTR)) throw new IOException("Zápis na port selhal");
                var p = new PollFd { Fd = _fd, Events = POLLOUT };
                if (poll(ref p, 1, 2000) <= 0) throw new IOException("Zápis na port vypršel");
            }
        }
    }

    public void Dispose()
    {
        lock (_gate)
        {
            if (_fd >= 0) close(_fd);
            _fd = -1;
        }
    }
}
