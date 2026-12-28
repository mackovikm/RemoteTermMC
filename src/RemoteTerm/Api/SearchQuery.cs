using System.Text.RegularExpressions;

namespace RemoteTerm.Api;

/// <summary>
/// Hledání zpráv s operátory user: a channel: (stejné chování jako původní aplikace).
/// Hodnota je jméno nebo začátek klíče, jméno s mezerami patří do uvozovek.
/// </summary>
public static partial class SearchQuery
{
    [GeneratedRegex("""(?<!\S)(user|channel):(?:"((?:[^"\\]|\\.)*)"|(\S+))""", RegexOptions.IgnoreCase)]
    private static partial Regex Operator();

    /// <summary>Přidá do SQL dotazu nad tabulkou messages podmínky podle hledaného textu.</summary>
    public static string Apply(string q, List<object?> args)
    {
        var users = new List<string>();
        var channels = new List<string>();
        var text = Operator().Replace(q, match =>
        {
            var value = match.Groups[2].Success
                ? match.Groups[2].Value.Replace("\\\"", "\"").Replace("\\\\", "\\")
                : match.Groups[3].Value;
            (match.Groups[1].Value.Equals("user", StringComparison.OrdinalIgnoreCase) ? users : channels).Add(value);
            return " ";
        });
        if (users.Count > 0 || channels.Count > 0)
            text = string.Join(' ', text.Split(' ', StringSplitOptions.RemoveEmptyEntries));

        // Více stejných operátorů platí jako "nebo", různé druhy jako "a zároveň"
        var sql = "";
        if (users.Count > 0) sql += " AND (" + string.Join(" OR ", users.Select(u => User(u, args))) + ")";
        if (channels.Count > 0) sql += " AND (" + string.Join(" OR ", channels.Select(c => Channel(c, args))) + ")";
        text = text.Trim();
        if (text.Length > 0) { sql += " AND instr(lower(text), lower(?)) > 0"; args.Add(text); }
        return sql;
    }

    static bool IsHex(string value) => value.Length > 0 && value.All(char.IsAsciiHexDigit);

    static string User(string value, List<object?> args)
    {
        var sql = "(type = 'PRIV' AND conversation_key IN (SELECT public_key FROM contacts WHERE name = ? COLLATE NOCASE))"
            + " OR (type = 'CHAN' AND sender_name = ? COLLATE NOCASE)";
        args.Add(value);
        args.Add(value);
        if (IsHex(value))
        {
            sql += " OR (type = 'PRIV' AND instr(lower(conversation_key), ?) = 1)"
                + " OR (type = 'CHAN' AND instr(lower(COALESCE(sender_key, '')), ?) = 1)";
            args.Add(value.ToLowerInvariant());
            args.Add(value.ToLowerInvariant());
        }
        return "(" + sql + ")";
    }

    static string Channel(string value, List<object?> args)
    {
        var sql = "conversation_key IN (SELECT key FROM channels WHERE name = ? COLLATE NOCASE)";
        args.Add(value);
        if (IsHex(value)) { sql += " OR instr(upper(conversation_key), ?) = 1"; args.Add(value.ToUpperInvariant()); }
        return "(type = 'CHAN' AND (" + sql + "))";
    }
}
