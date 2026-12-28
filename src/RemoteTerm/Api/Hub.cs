using System.Collections.Concurrent;
using System.Net.WebSockets;
using System.Text;
using System.Text.Json;
using System.Threading.Channels;

namespace RemoteTerm.Api;

/// <summary>WebSocket /api/ws – rozesílá události {type, data} všem prohlížečům.</summary>
public sealed class Hub
{
    readonly ConcurrentDictionary<Guid, Channel<string>> _clients = new();

    static string Envelope(string type, object? data) => JsonSerializer.Serialize(new { type, data });

    public void Broadcast(string type, object? data)
    {
        var message = Envelope(type, data);
        foreach (var queue in _clients.Values) queue.Writer.TryWrite(message);
    }

    public async Task Serve(WebSocket socket, object health, CancellationToken stop)
    {
        // Každý klient má vlastní frontu: pomalý prohlížeč neblokuje ostatní a zápisy se nepřekrývají
        var queue = Channel.CreateBounded<string>(new BoundedChannelOptions(1000) { FullMode = BoundedChannelFullMode.DropOldest });
        var id = Guid.NewGuid();
        queue.Writer.TryWrite(Envelope("health", health));
        _clients[id] = queue;
        using var cts = CancellationTokenSource.CreateLinkedTokenSource(stop);
        var sender = Task.Run(async () =>
        {
            await foreach (var message in queue.Reader.ReadAllAsync(cts.Token))
                await socket.SendAsync(Encoding.UTF8.GetBytes(message), WebSocketMessageType.Text, true, cts.Token);
        });
        try
        {
            var buffer = new byte[256];
            while (socket.State == WebSocketState.Open)
            {
                var result = await socket.ReceiveAsync(buffer, cts.Token);
                if (result.MessageType == WebSocketMessageType.Close) break;
                if (Encoding.UTF8.GetString(buffer, 0, result.Count) == "ping") queue.Writer.TryWrite("{\"type\":\"pong\"}");
            }
        }
        catch (Exception e) when (e is WebSocketException or OperationCanceledException) { }
        finally
        {
            _clients.TryRemove(id, out _);
            cts.Cancel();
            try { await sender; } catch (Exception e) when (e is WebSocketException or OperationCanceledException) { }
        }
    }
}
