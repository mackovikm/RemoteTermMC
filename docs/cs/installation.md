# Instalace a provoz

Přepis serverové části aplikace RemoteTerm (původně Python) do C#. Webové rozhraní je původní, doplněné o kopírování cesty paketu, už sestavené ve složce `frontend`. Rádio se připojuje sériovou linkou: přes USB, nebo přímo na UART desky (na Rock Pi `/dev/ttyS4`). Běží na Linuxu (Rock Pi 4A+) i na Windows. Nepoužívá žádné NuGet balíčky.

## Stav ověření

- **Ověřeno na skutečném zařízení (1. etapa):** Rock Pi 4A+ (ARM64), rádio na UART `/dev/ttyS4` – program se k rádiu připojí a běží.
- **Ověřeno jen proti simulovanému rádiu (2. etapa):** správa repeaterů, telemetrie, trace, hledání cest a uzlů, regiony. Se skutečným repeaterem to zatím nikdo nezkoušel.
- Sestaveno a vyzkoušeno na Linuxu (x64) s .NET 8.
- **Neověřeno:** sestavení s .NET 9 ve vývojovém prostředí, Windows, skutečná mapa MeshCore (při testu nahrazená místní napodobeninou).

## Verze .NET

Projekt cílí na .NET 9 podle zadání. Podpora .NET 9 ale skončila 10. listopadu 2026, takže nedostává bezpečnostní opravy. Doporučuji .NET 10 (LTS): v souboru `src/RemoteTerm/RemoteTerm.csproj` změňte `net9.0` na `net10.0`. Jiná úprava není potřeba.

## Rock Pi 4A+ (Linux ARM64)

## 1. Publikování na PC s Windows

Nejjednodušší cesta: na Rock Pi pak není potřeba instalovat .NET. V kořenové složce projektu spusťte:

```
dotnet publish src/RemoteTerm -c Release -r linux-arm64 --self-contained -o publish
```

První publikování si stáhne běhové balíčky z internetu. Obsah složky `publish` zkopírujte na Rock Pi do `/opt/meshcore`.

### Publikování z Visual Studia (Publish SSH)

Místo příkazu a ručního kopírování lze použít plugin Publish SSH. Nahraje program a spustí ho jedním tlačítkem **Publikovat**.

| Pole | Hodnota |
|---|---|
| Projekt | RemoteTerm |
| Hostitel | adresa vašeho Rock Pi |
| Port | `22` |
| Uživatel | `root` |
| Autentizace | Heslo |
| Vzdálená cesta | `/opt/meshcore` |
| Příkaz po nahrání | `chmod +x /opt/meshcore/RemoteTerm && systemctl restart meshcore` |
| Odstranit existující soubory v cíli | **nezaškrtnuto** |
| Konfigurace | Release |
| Cílová architektura (RID) | `linux-arm64` |
| Self-contained | zapnuto |

**Volbu pro odstranění souborů v cíli nezapínejte:** v `/opt/meshcore/data` je databáze se zprávami a kontakty. Poprvé je potřeba nejdřív provést kroky 2, 4 a 5, aby existoval uživatel a služba `meshcore`.

## 2. Příprava na Rock Pi

```
sudo apt install libsqlite3-0
sudo useradd --system --groups dialout meshcore
sudo mkdir -p /opt/meshcore/data
sudo chown -R meshcore /opt/meshcore
sudo chmod +x /opt/meshcore/RemoteTerm
```

## 3. Sériový port

Vyberte jednu z možností a jméno portu pak dosaďte za `NAZEV_PORTU`.

### Rádio na UART desky (`/dev/ttyS4`)

Rádio s firmwarem Companion, který komunikuje po sériové lince, se zapojí na UART4: TX rádia na RX desky, RX rádia na TX desky a společná zem. Úrovně signálu jsou 3,3 V. UART4 musí být v systému zapnutý; ověříte to příkazem:

```
ls -l /dev/ttyS4
```

Automatické hledání port UART nenajde, takže proměnná `MESHCORE_SERIAL_PORT=/dev/ttyS4` je povinná. Na port smí přistupovat jen jeden program: před spuštěním ukončete například `meshcli`. Kdo port drží, ukáže `sudo fuser -v /dev/ttyS4`.

### Rádio přes USB

Po připojení rádia zjistěte jeho stálé jméno (`/dev/serial/by-id/...`):

```
ls -l /dev/serial/by-id/
```

## 4. Zkušební spuštění

```
cd /opt/meshcore
sudo -u meshcore env MESHCORE_SERIAL_PORT=NAZEV_PORTU ./RemoteTerm
```

V prohlížeči otevřete `http://ADRESA_ROCKPI:8000`. Ukončení: Ctrl+C.

## 5. Automatické spuštění

Vytvořte soubor `/etc/systemd/system/meshcore.service`:

```
[Unit]
Description=RemoteTerm MeshCore
After=network.target

[Service]
User=meshcore
SupplementaryGroups=dialout
WorkingDirectory=/opt/meshcore
Environment=MESHCORE_SERIAL_PORT=NAZEV_PORTU
ExecStart=/opt/meshcore/RemoteTerm
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Potom:

```
sudo systemctl daemon-reload
sudo systemctl enable --now meshcore
journalctl -u meshcore -f
```

Například pro rádio na UART je v souboru `Environment=MESHCORE_SERIAL_PORT=/dev/ttyS4`.

## 6. Aktualizace na novou verzi

1. Na PC znovu publikujte (krok 1).
2. Na Rock Pi službu zastavte: `sudo systemctl stop meshcore`.
3. Zkopírujte nové soubory do `/opt/meshcore`. Složku `data` s databází ponechte.
4. Obnovte práva a spusťte službu:

```
sudo chown -R meshcore /opt/meshcore
sudo chmod +x /opt/meshcore/RemoteTerm
sudo systemctl start meshcore
```

Databáze z 1. etapy se při prvním spuštění sama doplní o nové sloupce a tabulky. Potom v prohlížeči obnovte stránku (Ctrl+F5).

## Windows

Potřebujete .NET SDK. V kořenové složce projektu v PowerShellu:

```
dotnet publish src/RemoteTerm -c Release -o publish-win
$env:MESHCORE_SERIAL_PORT = "COM5"
cd publish-win
.\RemoteTerm.exe
```

Číslo portu najdete ve Správci zařízení v části Porty (COM a LPT). Bez nastaveného portu se ho program pokusí najít sám. Potom otevřete `http://localhost:8000`.

## Nastavení (proměnné prostředí)

| Proměnná | Význam |
|---|---|
| `MESHCORE_SERIAL_PORT` | Sériový port. Bez hodnoty se hledá automaticky. |
| `MESHCORE_SERIAL_BAUDRATE` | Rychlost linky, výchozí 115200. |
| `MESHCORE_DATABASE_PATH` | Soubor databáze, výchozí `data/meshcore.db` vůči pracovní složce. |
| `MESHCORE_LOG_LEVEL` | `Debug`, `Warning` nebo `Error`; jinak `Information`. |
| `MESHCORE_BASIC_AUTH_USERNAME`, `MESHCORE_BASIC_AUTH_PASSWORD` | Přihlášení do webu. Nastavují se obě, nebo žádná. |
| `MESHCORE_FRONTEND_DIR` | Jiná složka s webovým rozhraním. |
| `MESHCORE_DOCS_DIR` | Jiná složka s dokumentací. |
| `MESHCORE_MAP_AUTO` | `0` vypne automatické stahování seznamu repeaterů. |
| `MESHCORE_MAP_URL`, `MESHCORE_CZ_URL` | Adresa oficiální mapy a české sítě. |
| `ASPNETCORE_URLS` | Adresa a port, výchozí `http://0.0.0.0:8000`. |

**Pozor:** ve výchozím stavu je web dostupný všem v síti bez hesla. Nastavte přihlašovací proměnné a nevystavujte port do internetu. Základní přihlášení přes HTTP posílá heslo nešifrovaně.

## Zkouška bez rádia (jen Linux)

`python3 tools/fake_radio.py` vytvoří simulované rádio na `/tmp/ttyMeshFake` (vyžaduje balíček `pycryptodome`). Program pak spusťte s `MESHCORE_SERIAL_PORT=/tmp/ttyMeshFake`.
