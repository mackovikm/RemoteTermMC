using System.Net;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.FileProviders;
using RemoteTerm.Api;
using RemoteTerm.Data;
using RemoteTerm.Mesh;
using RemoteTerm.Radio;

var builder = WebApplication.CreateBuilder(new WebApplicationOptions { Args = args, ContentRootPath = AppContext.BaseDirectory });

string? Env(string name) => Environment.GetEnvironmentVariable(name) is { Length: > 0 } v ? v : null;

if (Env("ASPNETCORE_URLS") is null && builder.Configuration["urls"] is null) builder.WebHost.UseUrls("http://0.0.0.0:8000");
builder.Logging.SetMinimumLevel(Env("MESHCORE_LOG_LEVEL")?.ToUpperInvariant() switch
{
    "DEBUG" => LogLevel.Debug, "WARNING" => LogLevel.Warning, "ERROR" => LogLevel.Error, _ => LogLevel.Information
});
builder.Logging.AddFilter("Microsoft.AspNetCore", LogLevel.Warning);

builder.Services.AddSingleton(new RadioOptions(Env("MESHCORE_SERIAL_PORT"),
    int.TryParse(Env("MESHCORE_SERIAL_BAUDRATE"), out var baud) ? baud : 115200));
// Relativní cesta se počítá od aktuálního adresáře, stejně jako v původní aplikaci
builder.Services.AddSingleton(new Store(Env("MESHCORE_DATABASE_PATH") ?? Path.Combine("data", "meshcore.db")));
builder.Services.AddSingleton<Hub>();
builder.Services.AddSingleton<EventLog>();
builder.Services.AddSingleton<WebRepeaters>();
builder.Services.AddSingleton<RadioService>();
builder.Services.AddHostedService(s => s.GetRequiredService<RadioService>());
builder.Services.AddHostedService<TelemetryScheduler>();

var app = builder.Build();

// Očekávané chyby (400, 404, 503...) se vrací jako JSON bez výpisu výjimky do logu
app.Use(async (context, next) =>
{
    try
    {
        await next(context);
    }
    catch (Exception error) when (!context.Response.HasStarted && !context.RequestAborted.IsCancellationRequested)
    {
        var (status, detail) = error switch
        {
            ApiException a => (a.Status, a.Message),
            RadioException r => (503, r.Message),
            BadHttpRequestException b => (b.StatusCode, "Neplatný požadavek"),
            _ => (500, "Vnitřní chyba serveru")
        };
        if (status == 500) app.Logger.LogError(error, "Neošetřená chyba");
        context.Response.StatusCode = status;
        await context.Response.WriteAsJsonAsync(new { detail });
    }
});

var user = Env("MESHCORE_BASIC_AUTH_USERNAME");
var password = Env("MESHCORE_BASIC_AUTH_PASSWORD");
if ((user is null) != (password is null))
    throw new InvalidOperationException("Nastavte MESHCORE_BASIC_AUTH_USERNAME i MESHCORE_BASIC_AUTH_PASSWORD");
if (user is not null)
{
    var expected = SHA256.HashData(Encoding.UTF8.GetBytes("Basic " + Convert.ToBase64String(Encoding.UTF8.GetBytes($"{user}:{password}"))));
    app.Use(async (context, next) =>
    {
        var actual = SHA256.HashData(Encoding.UTF8.GetBytes(context.Request.Headers.Authorization.ToString()));
        if (!CryptographicOperations.FixedTimeEquals(actual, expected))
        {
            context.Response.StatusCode = (int)HttpStatusCode.Unauthorized;
            context.Response.Headers.WWWAuthenticate = "Basic realm=\"RemoteTerm\", charset=\"UTF-8\"";
            return;
        }
        await next();
    });
}

app.UseWebSockets();

var frontend = Env("MESHCORE_FRONTEND_DIR") ?? Path.Combine(AppContext.BaseDirectory, "frontend");
PhysicalFileProvider? files = null;
if (Directory.Exists(frontend))
{
    files = new PhysicalFileProvider(Path.GetFullPath(frontend));
    app.UseDefaultFiles(new DefaultFilesOptions { FileProvider = files });
    app.UseStaticFiles(new StaticFileOptions { FileProvider = files, ServeUnknownFileTypes = true });
}
else app.Logger.LogWarning("Webové rozhraní nenalezeno v {Path}", frontend);

app.UseRouting();
Endpoints.Map(app);
if (files is not null) app.MapFallbackToFile("index.html", new StaticFileOptions { FileProvider = files });

app.Run();
