namespace RemoteTerm.Radio;

public interface ISerialLink : IDisposable
{
    /// <summary>Vrací počet přečtených bajtů, 0 když nic nepřišlo; při odpojení vyhodí IOException.</summary>
    int Read(byte[] buffer, int timeoutMs);
    void Write(byte[] data);
}

public static class SerialLink
{
    public static ISerialLink Open(string port, int baud) =>
        OperatingSystem.IsWindows() ? WindowsSerial.Open(port, baud)
        : OperatingSystem.IsLinux() ? LinuxSerial.Open(port, baud)
        : throw new PlatformNotSupportedException("Podporován je jen Windows a Linux");

    public static string? AutoDetect()
    {
        if (OperatingSystem.IsWindows()) return WindowsSerial.AutoDetect();
        IEnumerable<string> Find(string dir, string pattern) =>
            Directory.Exists(dir) ? Directory.GetFileSystemEntries(dir, pattern).Order() : [];
        return Find("/dev/serial/by-id", "*")
            .Concat(Find("/dev", "ttyUSB*"))
            .Concat(Find("/dev", "ttyACM*"))
            .FirstOrDefault();
    }
}
