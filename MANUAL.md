---
title: "RemoteTerm MeshCore – documentation"
lang: en
---

# User guide

RemoteTerm is a web interface for a MeshCore radio running Companion firmware. Open it in a browser at `http://DEVICE_ADDRESS:8000`.

## The screen

- **Top bar:** radio status (Radio OK, Radio Disconnected, Radio Paused…), your node's name and public key, the **EN / CZ** language switch, the theme switch and **Settings**.
- **Sidebar:** **Tools** (Packet Feed, Node Map, Mesh Visualizer, Trace, Message Search, Channel Finder), Mentions, Favorites, Channels, Contacts and Repeaters. At the top are the search box and the button to add a channel or contact.
- **Main area:** the selected conversation or tool.

## Messages

1. Pick a channel or contact in the sidebar.
2. Type in the box at the bottom and press **Send**.

A sent message shows whether it was acknowledged or repeated. A received message that travelled through repeaters has a `via …` line; click it to see the path.

You can send a direct message only to a contact whose full key you know (the node has advertised).

### Packet path

The **↩ path** button on an incoming channel message puts `@[sender] N hops: A > B > C` into the message box, cut to at most 133 bytes. You send it yourself with **Send**.

Next to it are more links for the same route (also in the path window):

- **trace** opens the Trace tool with the route filled in, out and back: from the repeater nearest to you towards the sender and back again. You send it yourself with **Send trace**. Three-byte hashes are shortened to two. The link is hidden when the trace would need more than 32 hops.
- **map** shows the route on the in-app map. Nodes without a position are missing from it.
- **analyzer: packet** opens this packet in the CoreScope analyzer. It is there only if one of the analyzer's observers heard it.
- **analyzer: route** puts the route hashes into the path search on the analyzer's map.

Analyzer links go to `analyzer.meshcore.cz`, or to your own analyzer if that is the repeater source (an `…/api/nodes` address). A long trace may not come back on a lossy mesh.

## Event log

**Event log** in the sidebar (and the block of the same name on the repeater screen) lists what is going on: the connection and radio details (key, power, position, parameters, firmware), how many contacts were loaded, logins to repeaters and room servers with their result, console commands with replies, pushes (new messages, adverts, path changes, delivery confirmations) and errors. Passwords in commands are replaced by `***`. The last 500 entries are kept until the server restarts; **Clear** empties only the view.

## Channels and contacts

**Add channel or contact** creates:

- a contact (name and 64-character public key),
- a private channel (name and key),
- a hashtag channel, also in bulk.

From the conversation header you can favorite it, mute a channel, set a regional override or delete it. Click the avatar for details: key, routing, recent paths, distance, telemetry and blocking.

**Channels on the radio:** when every slot is taken and you send to another channel, the **last slot** is overwritten. Note down your radio's channels before first use.

### Message counts after names

Contacts and room servers show the number of received messages in brackets after the name. For a user it adds up direct messages, channel messages and posts in room servers; for a room server, the posts in it. Sent messages are not counted. Channel messages are matched by name, so two contacts with the same name get the same number of those. Someone who writes in a channel but is not a contact is not in the list.

Change the order with the button in the **Contacts**, **Room Servers** or **Favorites** header; `#` means by message count.

Messages are stored in an SQLite database, by default `data/meshcore.db`, so the counts survive a restart. Deleting a contact does not delete its messages, so the count returns when you add it again.

## Repeaters

Click a repeater and log in with its password (15 characters at most) or as a guest. Load panels one by one, or all with **Load All**:

- status (battery, noise, packet counts) and sensors,
- neighbors and the access list (ACL),
- node info, radio settings, advert intervals, owner info, regions.

At the bottom is a console for text commands. Some panels need an admin login. **Commands that change settings take effect immediately.** Requests travel over the air, so they take seconds to tens of seconds and only one runs at a time.

### Screen layout

- The arrow in a block header **collapses** or expands it; the browser remembers the choice. When every block in one column is collapsed, the other column gets wider.
- The corner-arrows icon **enlarges** a block to the whole window; the same icon or Esc restores it.
- Drag the lower right corner to resize the neighbour map, the command catalog and Traffic.

### Repeater settings and actions

**Repeater settings** shows information (firmware, hardware, role, public key, clock) and changes the name, position, TX power, packet repeating, advert intervals, maximum flood hops and radio parameters. **Read everything from the device** asks the repeater for each value in turn. Values other blocks have already fetched are filled in. Each field is saved by its own **Set** button; a radio change asks for confirmation and applies after a restart.

**Actions**: adverts, clock sync, reboot, neighbours, statistics (core, radio, packets), OTA, admin password change and factory reset. Answers show in the console. The firmware accepts a factory reset only over a serial cable, so it has no effect remotely.

### Neighbours

Neighbours the radio does not know are looked up in the imported list and on the MeshCore map. Those found get a name, a distance and a labelled point on the small map. **Add** saves one node to contacts, **Add all found to contacts** saves them all. **Search the map for unknown nodes** downloads the list again. A node that is not listed or has no position is not on the map.

### Console, command catalog and path test

- **Command catalog** beside the console: commands by group with a filter; click one to put it on the input line, then add parameters.
- `?` after a command (or `?` alone) prints help and sends nothing. **Tab** completes a partly typed command.
- Commands that can switch off the node or change it drastically (such as `reboot`, `erase`) ask for confirmation.
- **Path test**: pick the first repeater within reach and the tested neighbour, then run the trace A → neighbour → A. The result shows SNR for every hop. A custom route of hashes can be typed too. The same test is in the **Trace** tool under **Path test**.

### Traffic

Packets your radio is hearing now (newest first): time, type, routing, SNR, RSSI and the path with names. ★ marks a packet that went through the open repeater. Untick **record** to freeze the list, **hide adverts** filters them out, **Clear** empties it.

## Room servers

A room server is a bulletin board on the mesh: it stores posts and pushes them to logged-in members. Rooms are listed in the **Room servers** section of the sidebar.

- **Logging in:** opening a room logs in automatically (with the remembered password, otherwise blank). If that fails, enter the password (15 characters at most). The browser can remember it.
- **Messages:** once logged in, the room pushes its posts, each shown with its author. An unknown author appears as the start of their key. Write to a room as you would send a direct message.
- **When nothing confirms the login:** replies get lost on a busy mesh, so the chat opens anyway. A room usually ignores a wrong password silently, so if nothing arrives, enter the password again.
- **Sync Now** (circular arrows) logs in again and asks for new posts.
- **Room server tools** (wrench): status, access list (ACL), sensors and a command console. The ACL and commands need an admin login.
- **Keep-alive:** a room stops pushing after three unacknowledged posts. A periodic request can be turned on in the radio settings; it runs only while the room is open and the browser window visible, and it adds mesh traffic.

## Trace and path discovery

- **Trace** in the sidebar: build a loop of repeaters and press **Send trace**. The result shows SNR for every hop.
- A contact offers **Direct Trace** and **Path Discovery**. A discovered path is saved to the contact.

## Neighborhood

**Neighborhood** in the sidebar shows the nodes your radio hears directly, without any repeater in between.

| Column | Meaning |
|---|---|
| SNR there | how the node hears you (only from a Discover reply; hover to see when it was measured) |
| SNR back | how you hear the node |
| RSSI | strength of its signal at your radio |
| Heard at | when the node was last heard |

- **Discover** sends a request that is not repeated and listens for 8 seconds. A repeater answers at most 4 times in 2 minutes and not at all with repeating off.
- A companion with standard firmware does not answer. It appears when your radio hears its advert directly, without **SNR there**. A companion whose firmware has been extended to answer discovery shows all values.
- The list is kept in the server's memory and starts empty after a restart.

## Map and packet feed

- **Node Map** shows contacts that have a position; you can filter them by when they were last heard. Map tiles need internet access in the browser.
- The **Repeaters from the web** checkbox above the map adds purple points from the downloaded and imported lists (only those with a position that are not in your contacts) and zooms out to the whole network. Click a point to **Add to contacts**. If the list is empty, download it in **Settings → Radio**.
- **Discover nodes** on the map (also in Settings) listens for direct neighbors for 8 seconds.
- **Packet Feed** shows raw packets with statistics. Click a packet to analyze it.
- **Message Search** looks for the text you type in all messages.

### Search operators

| Example | What it finds |
|---|---|
| `user:Alice` | messages from Alice and the direct conversation with her |
| `user:"Jan Novak"` | quote names that contain spaces |
| `channel:Public` | messages in the Public channel |
| `user:a1b2` | by the start of a key (0–9 and a–f only) |
| `channel:Public user:Alice hello` | all conditions at once |

Type the hash for hashtag channels (`channel:#test`). Several operators of the same kind mean "or". Search ignores case, except for letters with diacritics.

## Settings

| Section | What is there |
|---|---|
| Radio | name, radio parameters, location, disconnect and reconnect, advertising, regions, config export and import, repeaters from the web |
| Local Configuration | language, theme, font, units and UI tweaks (per browser) |
| MQTT & Automation | not available in this version |
| Radio-App Management | tracked telemetry, bulk contact deletion and other application options |
| Database | maintenance of stored packets |
| Statistics | traffic overview |
| About | version |

## Telemetry

You can request it by hand from a contact or repeater; the node must allow it. Tracked nodes (up to 8 repeaters and 8 other contacts) are polled on the hour (UTC), and history is kept for 30 days. Every poll loads the network, so choose the longest interval you can.

## Regions (flood scope)

Set the default region and the list of known regions in **Settings → Radio**. A channel or contact can have its own region; `*` means none. A received message shows its region only if the region was already in the known list when it arrived. The firmware must support regions.

## Repeaters from the web

Names for path hashes are looked up in this order:

1. repeaters in the radio's contacts,
2. your imported list, marked `(import)`,
3. the list downloaded from the web, marked `(web)`.

If a hash is missing from the first two, the server downloads the list itself, at most once every 6 hours. If several repeaters match a hash, you see the number of matches and the reply uses the hex.

Choose the source in **Settings → Radio → Repeaters from the web**:

| Source | What is stored |
|---|---|
| Czech network (`analyzer.meshcore.cz`), default | repeaters in Czechia and those without a position; falls back to the map.meshcore.io map |
| Map map.meshcore.io – Czechia only | repeaters positioned in Czechia |
| Map map.meshcore.io – whole world | all of them |
| Custom address | everything from your address (confirm with **Use this source**) |

Each repeater found that has a position gets a **map** link. It opens the map of the selected source: for the Czech network the map at `analyzer.meshcore.cz` with the node highlighted, for both map.meshcore.io choices the map.meshcore.io map. A custom address of the form `…/api/nodes` opens that analyzer's map, anything else opens map.meshcore.io.

The Czech border is simplified. The source actually used is shown under the buttons.

Changing the source deletes the previously downloaded list. **Delete downloaded list** and **Delete import** remove only those lists. Delete repeaters stored as contacts with bulk deletion in **Settings → Radio-App Management**.

You can import:

- the file from `https://map.meshcore.io/api/v1/nodes?binary=1&short=1`,
- JSON with a list of nodes (`public_key`, `name`, `type`),
- a text file with `public_key;name` on each line (64-character key).

Only repeaters are taken. A new import replaces the previous one.

## Node-RED bot

The application has no built-in bots. A bot runs separately: Node-RED reads events from the application and replies through its API. If the bot crashes, the application is not affected. A ready flow is in `tools/nodered/meshcore-bot-flow.json` and uses only the core Node-RED nodes.

1. Install Node-RED (<https://nodered.org/docs/getting-started/>).
2. Add the channel `#bot` in the application.
3. In Node-RED choose **Menu → Import**, select the flow file and press **Deploy**.

The bot answers `!ping`, `!cas` and `!help` in the `#bot` channel and in direct messages, at most once per 30 seconds. It skips its own messages. The reply texts in the flow are in Czech.

| To change | Where |
|---|---|
| commands and replies, channel, limit | node **Bot: povel → odpověď**, top of the code |
| application address, if Node-RED runs elsewhere | configuration of node **RemoteTerm events** (`ws://address:8000/api/ws`) and `SERVER` in the bot node |
| login, if the web has a password | address `ws://name:password@address:8000/api/ws`, and the authentication option (basic) in node **Odeslat odpověď** |

A password written in the WebSocket address is readable in a flow export, so do not share such an export. Air time is shared by the whole network: keep the bot in its own channel, keep replies short and do not shorten the limit.

## Troubleshooting

| Problem | What to check |
|---|---|
| Radio disconnected or initializing forever | power, the port in `MESHCORE_SERIAL_PORT`, another program holding the port |
| A repeater shows as hex instead of a name | it is not in your contacts or lists, or the hex matches more than one |
| The web looks old after an update | reload with Ctrl+F5 |

## Not in this version

Built-in bots (only externally, see Node-RED bot), MQTT and Home Assistant, push notifications, private-key handling for decrypting past direct messages, and BLE or TCP connections.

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

# For developers

## Folders

| Folder | Contents |
|---|---|
| `src/RemoteTerm` | C# server (ASP.NET Core, SQLite, no NuGet packages) |
| `web` | web interface sources (React, TypeScript) |
| `frontend` | built web, copied with the program |
| `docs` | documentation (`cs`, `en`), copied with the program |
| `tools` | simulated radio and documentation build |

## Changing the web interface

You need Node.js 22.12 or newer.

```
cd web
npm ci
npm run build
```

Then replace the `frontend` folder with the contents of `web/dist`. On Windows:

```
robocopy dist ..\frontend /MIR
```

Web tests: `npm run test:run`.

## Translations

The key is the English text in `tr('...')`; the Czech translation is in `web/src/i18n/cs.ts`. Rebuild the web after editing.

## Documentation

The sources are in `docs/cs` and `docs/en`. **Update both languages with every feature change.** The **Documentation** page reads these files from the server, so editing text needs no web build, only a publish.

The combined files `NAVOD.md`, `NAVOD.docx`, `MANUAL.md` and `MANUAL.docx` are generated by a script (needs Python, plus pandoc for DOCX):

```
python3 tools/build_docs.py
```

## API

| Address | Returns |
|---|---|
| `GET /api/health` | radio status |
| `GET /api/docs?lang=en` | list of documents |
| `GET /api/docs/{lang}/{name}` | a document in Markdown |
| `/api/ws` | WebSocket with events for the web |

Other addresses under `/api` follow the original application. Features not ported return 501.

## License

Based on Remote-Terminal-for-MeshCore (Jack Kingsman); the MIT license is in `LICENSE.md`.
