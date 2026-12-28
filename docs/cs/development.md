# Pro vývojáře

## Složky

| Složka | Obsah |
|---|---|
| `src/RemoteTerm` | server v C# (ASP.NET Core, SQLite, bez NuGet balíčků) |
| `web` | zdrojové kódy webového rozhraní (React, TypeScript) |
| `frontend` | hotové sestavení webu, kopíruje se s programem |
| `docs` | dokumentace (`cs`, `en`), kopíruje se s programem |
| `tools` | simulované rádio a sestavení dokumentace |

## Úprava webového rozhraní

Potřebujete Node.js 22.12 nebo novější.

```
cd web
npm ci
npm run build
```

Obsahem složky `web/dist` pak nahraďte složku `frontend`. Na Windows:

```
robocopy dist ..\frontend /MIR
```

Testy webu: `npm run test:run`.

## Překlady

Klíčem je anglický text v `tr('...')`, český překlad je v `web/src/i18n/cs.ts`. Po úpravě web znovu sestavte.

## Dokumentace

Zdrojem jsou soubory v `docs/cs` a `docs/en`. **Při každé změně funkce upravte obě jazykové verze.** Stránka **Dokumentace** ve webu čte tyto soubory přímo ze serveru, takže po úpravě textu není potřeba web sestavovat, stačí publikovat.

Souhrnné soubory `NAVOD.md`, `NAVOD.docx`, `MANUAL.md` a `MANUAL.docx` vytvoří skript (vyžaduje Python, pro DOCX i pandoc):

```
python3 tools/build_docs.py
```

## API

| Adresa | Co vrací |
|---|---|
| `GET /api/health` | stav rádia |
| `GET /api/docs?lang=cs` | seznam dokumentů |
| `GET /api/docs/{lang}/{name}` | obsah dokumentu v Markdownu |
| `/api/ws` | WebSocket s událostmi pro web |

Ostatní adresy pod `/api` odpovídají původní aplikaci. Nepřepsané funkce vracejí kód 501.

## Licence

Vychází z projektu Remote-Terminal-for-MeshCore (Jack Kingsman), licence MIT je v souboru `LICENSE.md`.
