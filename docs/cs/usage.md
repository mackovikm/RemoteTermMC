# Uživatelská příručka

RemoteTerm je webové rozhraní k rádiu MeshCore s firmwarem Companion. Otevřete ho v prohlížeči na adrese `http://ADRESA_ZAŘÍZENÍ:8000`.

## Obrazovka

- **Horní lišta:** stav rádia (Rádio OK, Rádio odpojeno, Rádio pozastaveno…), jméno a veřejný klíč vašeho uzlu, přepínač jazyka **EN / CZ**, vzhledu a **Nastavení**.
- **Levý panel:** **Nástroje** (Tok paketů, Mapa uzlů, Vizualizace sítě, Trace, Okolí, Hledání zpráv, Hledač kanálů), Zmínky, Oblíbené, Kanály, Kontakty a Repeatery. Nahoře je hledání a tlačítko pro přidání kanálu nebo kontaktu.
- **Hlavní část:** vybraná konverzace nebo nástroj.

## Zprávy

1. Vyberte vlevo kanál nebo kontakt.
2. Napište text do pole dole a stiskněte **Odeslat**.

U odeslané zprávy ukazuje stav, zda byla potvrzena nebo zopakována. U přijaté zprávy, která šla přes repeatery, je řádek `via …`; po kliknutí se zobrazí cesta.

Přímou zprávu lze poslat jen kontaktu, jehož celý klíč už znáte (uzel poslal advert).

### Cesta paketu

Tlačítko **↩ cesta** u příchozí kanálové zprávy vloží do pole pro psaní text `@[odesílatel] N hopy: A > B > C`, zkrácený nejvýše na 133 bajtů. Odešlete ho sami tlačítkem **Odeslat**.

Vedle něj jsou další odkazy pro stejnou trasu (i v okně s cestou):

- **trace** otevře nástroj Trace s předvyplněnou trasou tam a zpět: od repeateru nejblíž k vám směrem k odesílateli a zpět. Odešlete ji sami tlačítkem **Odeslat trace**. Tříbajtové hashe se zkrátí na dva bajty. Když by trasa měla víc než 32 skoků, odkaz se nezobrazí.
- **mapa** ukáže trasu na mapě v aplikaci. Uzly bez polohy na ní chybí.
- **analyzer: paket** otevře tento paket v analyzeru CoreScope. Uvidíte ho jen tehdy, když ho zachytil některý jeho pozorovatel.
- **analyzer: trasa** vloží hashe trasy do hledání cest na mapě analyzeru.

Odkazy do analyzeru vedou na `analyzer.meshcore.cz`; když máte jako zdroj repeaterů vlastní analyzer (adresa `…/api/nodes`), vedou na něj. U delší trasy v síti se ztrátami se trace nemusí vrátit.

## Protokol událostí

**Protokol událostí** v levém panelu (a stejnojmenný blok na obrazovce repeateru) vypisuje, co se děje: připojení a údaje o rádiu (klíč, výkon, poloha, parametry, firmware), počty načtených kontaktů, přihlášení k repeateru nebo room serveru a jeho výsledek, povely z konzole s odpověďmi, push zprávy (nové zprávy, adverty, změny cest, potvrzení doručení) a chyby. Hesla v povelech se nahrazují `***`. Uchovává se posledních 500 záznamů do restartu serveru; **Vymazat** vyprázdní jen zobrazení.

## Kanály a kontakty

Tlačítkem **Přidat kanál nebo kontakt** vytvoříte:

- kontakt (jméno a veřejný klíč o 64 znacích),
- soukromý kanál (název a klíč),
- hashtag kanál, i hromadně.

V hlavičce konverzace lze přidat do oblíbených, ztlumit kanál, nastavit vlastní region nebo konverzaci smazat. Kliknutím na avatar otevřete podrobnosti: klíč, směrování, poslední cesty, vzdálenost, telemetrii a blokování.

**Kanály v rádiu:** když jsou obsazené všechny pozice a posíláte do dalšího kanálu, přepíše se **poslední pozice**. Před prvním použitím si kanály z rádia poznamenejte.

### Počet zpráv u jmen

U kontaktů a room serverů je za jménem v závorce počet přijatých zpráv. U uživatele se sčítají jeho přímé zprávy, zprávy v kanálech a příspěvky v room serverech; u room serveru příspěvky v něm. Odeslané zprávy se nepočítají. Zprávy v kanálech se přiřazují podle jména, takže dva kontakty se stejným jménem dostanou stejný počet těchto zpráv. Kdo píše v kanálu a není v kontaktech, v seznamu není.

Řazení přepnete tlačítkem v záhlaví sekce **Kontakty**, **Room servery** nebo **Oblíbené**; znak `#` znamená podle počtu zpráv.

Zprávy se ukládají do databáze SQLite, ve výchozím stavu `data/meshcore.db`, takže počty zůstávají i po restartu. Smazání kontaktu jeho zprávy z databáze nemaže, po opětovném přidání se počet vrátí.

## Repeatery

Klikněte na repeater a přihlaste se heslem (nejvýše 15 znaků), nebo jako host. Panely načtete jednotlivě, nebo všechny tlačítkem **Načíst vše**:

- stav (baterie, šum, počty paketů) a čidla,
- sousedé a seznam oprávnění (ACL),
- informace o uzlu, nastavení rádia, intervaly advertů, údaje o majiteli, regiony.

Dole je konzole pro textové příkazy. Část panelů vyžaduje přihlášení správce. **Příkazy, které mění nastavení, se provedou hned.** Dotazy jdou přes éter, proto trvají jednotky až desítky sekund a běží vždy jen jeden.

### Rozložení obrazovky

- Šipka v záhlaví blok **sbalí** nebo rozbalí; volba se v prohlížeči pamatuje. Když sbalíte všechny bloky v jednom sloupci, druhý sloupec se rozšíří.
- Ikona se šipkami do rohů blok **zvětší** na celé okno; zpět stejnou ikonou nebo klávesou Esc.
- Mapu sousedů, katalog povelů a Provoz lze roztáhnout tažením za pravý dolní roh.

### Nastavení repeateru a akce

**Nastavení repeateru** ukazuje informace (firmware, hardware, role, veřejný klíč, čas) a umožňuje měnit jméno, polohu, TX výkon, opakování paketů, intervaly advertů, max. počet hopů a parametry rádia. **Načíst vše ze zařízení** se repeateru zeptá postupně na každou hodnotu. Hodnoty, které už načetly jiné bloky, jsou předvyplněné. Každé pole se ukládá zvlášť tlačítkem **Nastavit**; změna rádia se potvrzuje a projeví se po restartu.

**Akce**: adverty, nastavení hodin, restart, sousedé, statistiky (core, rádio, pakety), OTA, změna admin hesla a tovární reset. Odpovědi se zobrazí v konzoli. Tovární reset firmware přijímá jen přes sériový kabel, na dálku nemá účinek.

### Sousedé

Sousedy, které rádio nezná, aplikace dohledá v importovaném seznamu a na mapě MeshCore. Nalezené dostanou jméno, vzdálenost a bod na mapce s popiskem. **Přidat** uloží jeden uzel do kontaktů, **Přidat nalezené do kontaktů** všechny. **Dohledat neznámé uzly na mapě** stáhne seznam znovu. Uzel, který v seznamu není nebo nemá polohu, na mapce nebude.

### Konzole, katalog povelů a test cesty

- **Katalog povelů** vedle konzole: povely po skupinách s filtrem; kliknutím povel vložíte do řádku a doplníte parametry.
- `?` za povelem (nebo samotné `?`) vypíše nápovědu a nic neodešle. Klávesa **Tab** doplní rozepsaný povel.
- Povely, které mohou uzel vypnout nebo změnit jeho nastavení zásadním způsobem (například `reboot`, `erase`), je nutné potvrdit.
- **Test cesty**: vyberte 1. repeater v dosahu a testovaného souseda a spusťte trace A → soused → A. Výsledek ukáže SNR na každém skoku. Lze zadat i vlastní trasu z hashů. Stejný test je v nástroji **Trace** pod tlačítkem **Test cesty**.

### Provoz

Pakety, které právě slyší vaše rádio (nejnovější nahoře): čas, typ, směrování, SNR, RSSI a cesta se jmény. ★ označuje paket, který šel přes otevřený repeater. **záznam** lze vypnout (výpis se zastaví), **skrýt adverty** je odfiltruje, **Vymazat** výpis vyprázdní.

## Room servery

Room server je „nástěnka“ v síti: příspěvky si ukládá a posílá je přihlášeným členům. V levém panelu jsou v sekci **Room servers**.

- **Přihlášení:** po otevření se aplikace zkusí přihlásit sama (uloženým heslem, jinak bez hesla). Když to nejde, zadej heslo (nejvýše 15 znaků). Heslo si může zapamatovat prohlížeč.
- **Zprávy:** po přihlášení room server posílá příspěvky a u každého je vidět autor. Neznámý autor se zobrazí jako začátek svého klíče. Píše se stejně jako přímá zpráva.
- **Když přihlášení nikdo nepotvrdí:** v zatížené síti se odpověď může ztratit, proto se chat otevře i tak. Špatné heslo room server obvykle jen ignoruje, takže pokud nic nechodí, zkus heslo zadat znovu.
- **Sync Now** (šipky v kroužku) znovu přihlásí a vyžádá nové příspěvky.
- **Nástroje místnosti** (klíč): stav, seznam oprávnění (ACL), senzory a příkazová řádka. ACL a příkazy vyžadují přihlášení s administrátorským heslem.
- **Udržování spojení:** room server přestane po třech nepotvrzených příspěvcích posílat další. V nastavení rádia lze zapnout pravidelný dotaz (keep-alive); běží jen, dokud je místnost otevřená a okno prohlížeče viditelné, a zatěžuje síť.

## Trace a hledání cest

- **Trace** v levém panelu: sestavte smyčku z repeaterů a stiskněte **Odeslat trace**. Výsledek ukáže SNR na každém skoku.
- U kontaktu lze spustit **Přímý trace** a **Hledání cesty**. Nalezená cesta se uloží do kontaktu.

## Okolí

Položka **Okolí** v levém panelu ukazuje uzly, které rádio slyší přímo, bez repeateru mezi vámi.

| Sloupec | Význam |
|---|---|
| SNR tam | jak uzel slyší vás (jen z odpovědi na Discover; čas měření ukáže najetí myší) |
| SNR zpět | jak slyšíte vy jeho |
| RSSI | síla jeho signálu u vás |
| Čas | kdy byl uzel naposledy slyšen |

- **Discover** vyšle dotaz bez přeposílání a 8 sekund poslouchá. Repeater odpoví nejvýš 4× za 2 minuty a s vypnutým přeposíláním vůbec.
- Companion se standardním firmwarem na dotaz neodpovídá. V tabulce se objeví, když rádio přímo zachytí jeho advert, a to bez údaje **SNR tam**. Companion s firmwarem doplněným o odpověď na discover se ukáže se všemi hodnotami.
- Seznam se drží v paměti serveru, po jeho restartu začíná prázdný.

## Mapa a tok paketů

- **Mapa uzlů** ukazuje kontakty s polohou; lze je omezit podle toho, kdy byly naposledy slyšeny. Mapové podklady potřebují internet v prohlížeči.
- Zaškrtávátko **Repeatery na webu** nad mapou přidá fialové body ze staženého a importovaného seznamu (jen ty, které mají polohu a nejsou ve vašich kontaktech) a oddálí mapu na celou síť. Po kliknutí na bod lze repeater **Přidat do kontaktů**. Když je seznam prázdný, stáhněte ho v **Nastavení → Rádio**.
- **Vyhledat uzly** na mapě (i v nastavení) hledá přímé sousedy po dobu 8 sekund.
- **Tok paketů** ukazuje surové pakety se statistikou. Kliknutím otevřete rozbor paketu.
- **Hledání zpráv** hledá zadaný text ve všech zprávách.

### Operátory hledání

| Příklad | Co najde |
|---|---|
| `user:Alice` | zprávy od Alice a přímou konverzaci s ní |
| `user:"Jan Novak"` | jméno s mezerami patří do uvozovek |
| `channel:Public` | zprávy v kanálu Public |
| `user:a1b2` | podle začátku klíče (jen znaky 0–9 a a–f) |
| `channel:Public user:Alice ahoj` | všechny podmínky zároveň |

U hashtag kanálu pište i křížek (`channel:#test`). Více operátorů stejného druhu platí jako „nebo“. Velikost písmen se nerozlišuje, jen u písmen s diakritikou ano.

## Nastavení

| Sekce | Co tam najdete |
|---|---|
| Rádio | jméno, parametry rádia, poloha, odpojení a připojení, advert, regiony, export a import konfigurace, repeatery na webu |
| Místní nastavení | jazyk, vzhled, písmo, jednotky a úpravy rozhraní (platí pro daný prohlížeč) |
| MQTT a automatizace | v této verzi není k dispozici |
| Správa rádia a aplikace | sledovaná telemetrie, hromadné mazání kontaktů a další volby aplikace |
| Databáze | údržba uložených paketů |
| Statistiky | přehled provozu |
| O aplikaci | verze |

## Telemetrie

U kontaktu i repeateru ji lze vyžádat ručně; uzel ji musí mít povolenou. Sledované uzly (nejvýše 8 repeaterů a 8 ostatních kontaktů) se sbírají samy v celých hodinách UTC, historie se drží 30 dní. Každý sběr zatěžuje síť, proto volte co nejdelší interval.

## Regiony (flood scope)

Výchozí region a seznam známých regionů nastavíte v **Nastavení → Rádio**. Kanál i kontakt mohou mít vlastní region, `*` znamená bez regionu. U přijaté zprávy se region ukáže, jen pokud byl v seznamu známých už při příjmu. Je potřeba firmware s podporou regionů.

## Repeatery na webu

Jména k hashům v cestě se hledají v tomto pořadí:

1. repeatery v kontaktech rádia,
2. ručně importovaný seznam, označený `(import)`,
3. seznam stažený z webu, označený `(web)`.

Když hash v prvních dvou chybí, server si seznam stáhne sám, nejvýše jednou za 6 hodin. Pokud hashi odpovídá víc repeaterů, uvidíte počet shod a do odpovědi půjde hex.

Zdroj zvolíte v **Nastavení → Rádio → Repeatery na webu**:

| Zdroj | Co se uloží |
|---|---|
| Česká síť (`analyzer.meshcore.cz`), výchozí | repeatery v ČR a ty bez polohy; při nedostupnosti se použije mapa map.meshcore.io |
| Mapa map.meshcore.io – jen ČR | repeatery s polohou v ČR |
| Mapa map.meshcore.io – celý svět | všechny |
| Vlastní adresa | všechny z vámi zadané adresy (potvrďte **Použít zdroj**) |

U každého nalezeného repeateru s polohou je odkaz **mapa**. Otevře mapu podle zvoleného zdroje: u české sítě mapu na `analyzer.meshcore.cz` se zvýrazněným uzlem, u obou voleb map.meshcore.io mapu map.meshcore.io. U vlastní adresy tvaru `…/api/nodes` se otevře mapa toho analyzeru, jinak map.meshcore.io.

Hranice ČR je zjednodušená. Použitý zdroj je vidět pod tlačítky.

Změna zdroje smaže dříve stažený seznam. **Smazat stažený seznam** a **Smazat import** mažou jen tyto seznamy. Repeatery v kontaktech smažete v **Nastavení → Správa rádia a aplikace**, hromadným mazáním.

Importovat lze:

- soubor z adresy `https://map.meshcore.io/api/v1/nodes?binary=1&short=1`,
- JSON se seznamem uzlů (`public_key`, `name`, `type`),
- textový soubor, na každém řádku `veřejný_klíč;název` (klíč o 64 znacích).

Berou se jen repeatery. Nový import nahradí předchozí.

## Bot v Node-RED

Aplikace nemá boty vestavěné. Bot běží zvlášť: Node-RED čte události z aplikace a odpovídá přes její API. Když bot spadne, aplikaci to neovlivní. Hotový flow je v souboru `tools/nodered/meshcore-bot-flow.json` a používá jen základní uzly Node-RED.

1. Nainstalujte Node-RED (<https://nodered.org/docs/getting-started/>).
2. V aplikaci přidejte kanál `#bot`.
3. V Node-RED zvolte **Menu → Import**, vyberte soubor flow a stiskněte **Deploy**.

Bot odpovídá na `!ping`, `!cas` a `!help` v kanálu `#bot` a v přímých zprávách, nejvýše jednou za 30 sekund. Vlastní zprávy přeskakuje.

| Co upravit | Kde |
|---|---|
| povely a odpovědi, kanál, limit | uzel **Bot: povel → odpověď**, začátek kódu |
| adresa aplikace, pokud Node-RED běží jinde | konfigurace uzlu **RemoteTerm events** (`ws://adresa:8000/api/ws`) a `SERVER` v uzlu bota |
| přihlášení, pokud má web heslo | adresa `ws://jmeno:heslo@adresa:8000/api/ws` a v uzlu **Odeslat odpověď** volba ověření (basic) |

Heslo zapsané v adrese WebSocketu je v exportu flow čitelné, proto takový export nesdílejte. Vysílací čas sdílí celá síť: nechte bota ve vlastním kanálu, odpovídejte krátce a limit nezkracujte.

## Když něco nefunguje

| Potíž | Co zkontrolovat |
|---|---|
| Rádio odpojeno nebo se stále inicializuje | napájení, správný port v `MESHCORE_SERIAL_PORT`, zda port nedrží jiný program |
| Místo jména repeateru je jen hex | repeater není v kontaktech ani v seznamech, nebo mu hex odpovídá víckrát |
| Po aktualizaci vypadá web postaru | obnovte stránku klávesami Ctrl+F5 |

## Co tato verze neumí

Vestavěné boty (jen zvenku, viz Bot v Node-RED), MQTT a Home Assistant, push notifikace, práci s privátním klíčem pro dodatečné dešifrování přímých zpráv a připojení přes BLE nebo TCP.
