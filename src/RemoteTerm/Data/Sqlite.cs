using System.Runtime.InteropServices;
using System.Text;

namespace RemoteTerm.Data;

public sealed class Row : Dictionary<string, object?>
{
    public string Str(string k) => (string)this[k]!;
    public string? StrN(string k) => this[k] as string;
    public long Long(string k) => this[k] is long v ? v : 0;
    public long? LongN(string k) => this[k] as long?;
    public double? DoubleN(string k) => this[k] switch { double d => d, long l => l, _ => null };
    public bool Bool(string k) => Long(k) != 0;
}

public sealed class SqliteException(int code, string message) : Exception(message)
{
    public int Code { get; } = code;
}

/// <summary>Tenká obálka nad systémovou SQLite (bez NuGet). Jedno spojení, přístup serializovaný zámkem.</summary>
public sealed class Sqlite : IDisposable
{
    const string Lib = "sqlite3";   // skutečné jméno knihovny vybírá resolver níže
    const int Ok = 0, RowStep = 100, Done = 101;
    static readonly IntPtr Transient = new(-1);

    [DllImport(Lib)] static extern int sqlite3_open_v2(byte[] file, out IntPtr db, int flags, IntPtr vfs);
    [DllImport(Lib)] static extern int sqlite3_close_v2(IntPtr db);
    [DllImport(Lib)] static extern int sqlite3_prepare_v2(IntPtr db, IntPtr sql, int n, out IntPtr stmt, out IntPtr tail);
    [DllImport(Lib)] static extern int sqlite3_step(IntPtr stmt);
    [DllImport(Lib)] static extern int sqlite3_finalize(IntPtr stmt);
    [DllImport(Lib)] static extern IntPtr sqlite3_errmsg(IntPtr db);
    [DllImport(Lib)] static extern int sqlite3_changes(IntPtr db);
    [DllImport(Lib)] static extern long sqlite3_last_insert_rowid(IntPtr db);
    [DllImport(Lib)] static extern int sqlite3_bind_parameter_count(IntPtr stmt);
    [DllImport(Lib)] static extern int sqlite3_bind_null(IntPtr s, int i);
    [DllImport(Lib)] static extern int sqlite3_bind_int64(IntPtr s, int i, long v);
    [DllImport(Lib)] static extern int sqlite3_bind_double(IntPtr s, int i, double v);
    [DllImport(Lib)] static extern int sqlite3_bind_text(IntPtr s, int i, byte[] v, int n, IntPtr destructor);
    [DllImport(Lib)] static extern int sqlite3_bind_blob(IntPtr s, int i, byte[] v, int n, IntPtr destructor);
    [DllImport(Lib)] static extern int sqlite3_column_count(IntPtr s);
    [DllImport(Lib)] static extern IntPtr sqlite3_column_name(IntPtr s, int i);
    [DllImport(Lib)] static extern int sqlite3_column_type(IntPtr s, int i);
    [DllImport(Lib)] static extern long sqlite3_column_int64(IntPtr s, int i);
    [DllImport(Lib)] static extern double sqlite3_column_double(IntPtr s, int i);
    [DllImport(Lib)] static extern IntPtr sqlite3_column_text(IntPtr s, int i);
    [DllImport(Lib)] static extern IntPtr sqlite3_column_blob(IntPtr s, int i);
    [DllImport(Lib)] static extern int sqlite3_column_bytes(IntPtr s, int i);

    static Sqlite() => NativeLibrary.SetDllImportResolver(typeof(Sqlite).Assembly, (name, assembly, search) =>
    {
        if (name != Lib) return IntPtr.Zero;
        // Windows 10+ má SQLite jako winsqlite3.dll; na Linuxu je to systémová libsqlite3.so.0
        string[] candidates = OperatingSystem.IsWindows() ? ["winsqlite3.dll", "sqlite3.dll"] : ["libsqlite3.so.0", "libsqlite3.so"];
        foreach (var candidate in candidates)
            if (NativeLibrary.TryLoad(candidate, assembly, search, out var handle)) return handle;
        return IntPtr.Zero;
    });

    readonly object _gate = new();
    IntPtr _db;

    public Sqlite(string path)
    {
        const int readWrite = 0x2, create = 0x4, fullMutex = 0x10000;
        int rc = sqlite3_open_v2(Encoding.UTF8.GetBytes(path + "\0"), out _db, readWrite | create | fullMutex, IntPtr.Zero);
        if (rc != Ok) throw new SqliteException(rc, $"Nelze otevřít databázi {path}");
    }

    SqliteException Error(int rc) => new(rc, Marshal.PtrToStringUTF8(sqlite3_errmsg(_db)) ?? "chyba SQLite");

    /// <summary>Provede jeden nebo více příkazů; parametry (?) se vztahují k jedinému příkazu.</summary>
    List<Row> Run(string sql, object?[] args)
    {
        var rows = new List<Row>();
        var bytes = Encoding.UTF8.GetBytes(sql + "\0");
        var pin = GCHandle.Alloc(bytes, GCHandleType.Pinned);
        try
        {
            IntPtr next = pin.AddrOfPinnedObject();
            while (Marshal.ReadByte(next) != 0)
            {
                int rc = sqlite3_prepare_v2(_db, next, -1, out var stmt, out next);
                if (rc != Ok) throw Error(rc);
                if (stmt == IntPtr.Zero) continue;
                try
                {
                    Bind(stmt, args);
                    while ((rc = sqlite3_step(stmt)) == RowStep) rows.Add(Read(stmt));
                    if (rc != Done) throw Error(rc);
                }
                finally { sqlite3_finalize(stmt); }
            }
        }
        finally { pin.Free(); }
        return rows;
    }

    void Bind(IntPtr stmt, object?[] args)
    {
        int count = sqlite3_bind_parameter_count(stmt);
        if (count == 0) return;
        if (count != args.Length) throw new ArgumentException($"SQL očekává {count} parametrů, předáno {args.Length}");
        for (int i = 0; i < args.Length; i++)
        {
            int p = i + 1;
            int rc = args[i] switch
            {
                null => sqlite3_bind_null(stmt, p),
                bool b => sqlite3_bind_int64(stmt, p, b ? 1 : 0),
                int v => sqlite3_bind_int64(stmt, p, v),
                uint v => sqlite3_bind_int64(stmt, p, v),
                long v => sqlite3_bind_int64(stmt, p, v),
                double v => sqlite3_bind_double(stmt, p, v),
                string s => BindText(stmt, p, s),
                byte[] b => sqlite3_bind_blob(stmt, p, b, b.Length, Transient),
                _ => throw new ArgumentException($"Nepodporovaný typ parametru {args[i]!.GetType()}")
            };
            if (rc != Ok) throw Error(rc);
        }
    }

    static int BindText(IntPtr stmt, int p, string s)
    {
        var b = Encoding.UTF8.GetBytes(s + "\0");
        return sqlite3_bind_text(stmt, p, b, b.Length - 1, Transient);
    }

    static Row Read(IntPtr stmt)
    {
        var row = new Row();
        int n = sqlite3_column_count(stmt);
        for (int i = 0; i < n; i++)
        {
            var name = Marshal.PtrToStringUTF8(sqlite3_column_name(stmt, i))!;
            row[name] = sqlite3_column_type(stmt, i) switch
            {
                1 => sqlite3_column_int64(stmt, i),
                2 => sqlite3_column_double(stmt, i),
                3 => Text(stmt, i),
                4 => Blob(stmt, i),
                _ => null
            };
        }
        return row;
    }

    static string Text(IntPtr s, int i)
    {
        var p = sqlite3_column_text(s, i);
        return Marshal.PtrToStringUTF8(p, sqlite3_column_bytes(s, i));
    }

    static byte[] Blob(IntPtr s, int i)
    {
        var p = sqlite3_column_blob(s, i);
        var b = new byte[sqlite3_column_bytes(s, i)];
        if (b.Length > 0) Marshal.Copy(p, b, 0, b.Length);
        return b;
    }

    public List<Row> Query(string sql, params object?[] args) { lock (_gate) return Run(sql, args); }
    public Row? One(string sql, params object?[] args) => Query(sql, args).FirstOrDefault();
    public long Scalar(string sql, params object?[] args) => One(sql, args)?.Values.First() is long v ? v : 0;
    public int Execute(string sql, params object?[] args) { lock (_gate) { Run(sql, args); return sqlite3_changes(_db); } }
    public long Insert(string sql, params object?[] args) { lock (_gate) { Run(sql, args); return sqlite3_last_insert_rowid(_db); } }

    /// <summary>Několik operací atomicky (zámek je reentrantní).</summary>
    public T Transaction<T>(Func<T> action)
    {
        lock (_gate)
        {
            Run("BEGIN", []);
            try { var r = action(); Run("COMMIT", []); return r; }
            catch { Run("ROLLBACK", []); throw; }
        }
    }

    public void Dispose()
    {
        lock (_gate)
        {
            if (_db != IntPtr.Zero) sqlite3_close_v2(_db);
            _db = IntPtr.Zero;
        }
    }
}
