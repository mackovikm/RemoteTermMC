# Installation and operation

This is a C# port of the RemoteTerm server (originally Python). The web interface is the original one, extended and already built in the `frontend` folder. The radio connects over a serial line: USB, or the board's UART (`/dev/ttyS4` on Rock Pi). It runs on Linux (Rock Pi 4A+) and Windows and uses no NuGet packages.

## What has been verified

- **On real hardware (stage 1):** Rock Pi 4A+ (ARM64), radio on UART `/dev/ttyS4` – the program connects and runs.
- **Against a simulated radio only:** repeater management, telemetry, trace, path and node discovery, regions, and later additions.
- Built and tried on Linux (x64) with .NET 8.
- **Not verified:** a .NET 9 build in the development environment, Windows, the real MeshCore map and Czech network servers.

## .NET version

The project targets .NET 9 as requested. .NET 9 support ended on 10 November 2026, so it gets no security fixes. .NET 10 (LTS) is recommended: change `net9.0` to `net10.0` in `src/RemoteTerm/RemoteTerm.csproj`.

## Rock Pi 4A+ (Linux ARM64)

### 1. Publish on a Windows PC

With a self-contained publish the Rock Pi needs no .NET. In the project root:

```
dotnet publish src/RemoteTerm -c Release -r linux-arm64 --self-contained -o publish
```

The first publish downloads runtime packages from the internet. Copy the contents of `publish` to `/opt/meshcore` on the Rock Pi.

#### Publishing from Visual Studio (Publish SSH)

| Field | Value |
|---|---|
| Project | RemoteTerm |
| Host | your Rock Pi address |
| Port | `22` |
| User | `root` |
| Remote path | `/opt/meshcore` |
| Command after upload | `chmod +x /opt/meshcore/RemoteTerm && systemctl restart meshcore` |
| Delete existing files at target | **unchecked** |
| Configuration | Release |
| Target runtime (RID) | `linux-arm64` |
| Self-contained | on |

**Never enable deleting files at the target:** the database is in `/opt/meshcore/data`. Before the first publish, complete steps 2, 4 and 5 so the `meshcore` user and service exist.

### 2. Prepare the Rock Pi

```
sudo apt install libsqlite3-0
sudo useradd --system --groups dialout meshcore
sudo mkdir -p /opt/meshcore/data
sudo chown -R meshcore /opt/meshcore
sudo chmod +x /opt/meshcore/RemoteTerm
```

### 3. Serial port

Choose one option and use its port name instead of `PORT_NAME`.

**UART (`/dev/ttyS4`).** Wire a radio with serial Companion firmware to UART4: radio TX to board RX, radio RX to board TX, plus common ground, 3.3 V levels. Check that UART4 is enabled with `ls -l /dev/ttyS4`. Auto-detection does not find a UART, so `MESHCORE_SERIAL_PORT=/dev/ttyS4` is required. Only one program may use the port; `sudo fuser -v /dev/ttyS4` shows who holds it.

**USB.** Find the stable name with `ls -l /dev/serial/by-id/`.

### 4. Test run

```
cd /opt/meshcore
sudo -u meshcore env MESHCORE_SERIAL_PORT=PORT_NAME ./RemoteTerm
```

Open `http://ROCKPI_ADDRESS:8000`. Stop with Ctrl+C.

### 5. Start automatically

Create `/etc/systemd/system/meshcore.service`:

```
[Unit]
Description=RemoteTerm MeshCore
After=network.target

[Service]
User=meshcore
SupplementaryGroups=dialout
WorkingDirectory=/opt/meshcore
Environment=MESHCORE_SERIAL_PORT=PORT_NAME
ExecStart=/opt/meshcore/RemoteTerm
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Then:

```
sudo systemctl daemon-reload
sudo systemctl enable --now meshcore
journalctl -u meshcore -f
```

### 6. Update to a new version

Publish again. If you copy by hand: stop the service, copy the new files to `/opt/meshcore` keeping the `data` folder, then:

```
sudo chown -R meshcore /opt/meshcore
sudo chmod +x /opt/meshcore/RemoteTerm
sudo systemctl start meshcore
```

Afterwards reload the page with Ctrl+F5.

## Windows

You need the .NET SDK. In the project root, in PowerShell:

```
dotnet publish src/RemoteTerm -c Release -o publish-win
$env:MESHCORE_SERIAL_PORT = "COM5"
cd publish-win
.\RemoteTerm.exe
```

The port number is in Device Manager under Ports (COM & LPT). Without it the program tries to find the port. Then open `http://localhost:8000`.

## Settings (environment variables)

| Variable | Meaning |
|---|---|
| `MESHCORE_SERIAL_PORT` | Serial port. Auto-detected when empty. |
| `MESHCORE_SERIAL_BAUDRATE` | Line speed, default 115200. |
| `MESHCORE_DATABASE_PATH` | Database file, default `data/meshcore.db` relative to the working folder. |
| `MESHCORE_LOG_LEVEL` | `Debug`, `Warning` or `Error`; otherwise `Information`. |
| `MESHCORE_BASIC_AUTH_USERNAME`, `MESHCORE_BASIC_AUTH_PASSWORD` | Web login. Set both or neither. |
| `MESHCORE_FRONTEND_DIR` | Another folder with the web interface. |
| `MESHCORE_DOCS_DIR` | Another folder with the documentation. |
| `MESHCORE_MAP_AUTO` | `0` turns off automatic repeater list downloads. |
| `MESHCORE_MAP_URL`, `MESHCORE_CZ_URL` | Addresses of the official map and the Czech network. |
| `ASPNETCORE_URLS` | Address and port, default `http://0.0.0.0:8000`. |

**Warning:** by default the web is open to everyone on your network without a password. Set the login variables and do not expose the port to the internet. Basic authentication over HTTP sends the password unencrypted.

## Trying it without a radio (Linux only)

`python3 tools/fake_radio.py` creates a simulated radio at `/tmp/ttyMeshFake` (needs `pycryptodome`). Start the program with `MESHCORE_SERIAL_PORT=/tmp/ttyMeshFake`.

## Upgrading the database

The database is **not compatible** with the original Python application. A database from an earlier .NET stage is extended automatically on first start.
