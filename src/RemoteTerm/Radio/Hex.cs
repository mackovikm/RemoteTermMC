namespace RemoteTerm.Radio;

public static class Hex
{
    public static string Lower(ReadOnlySpan<byte> data) => Convert.ToHexString(data).ToLowerInvariant();
}
