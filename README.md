# klarheizen.de

Statische Website von klarheizen, dem unabhängigen Wärmepumpen-Rechner. Gehostet über GitHub Pages, Push auf `main` ist live.

## Aufbau

- `index.html`: Rechner (Version 1), Ampel zum Angebot, Kostenlos und Pro (Pro noch nicht bestellbar), Rechenweg mit Quellen
- `heat.js`: Simulationskern. Jede Zahl steht in `QUELLEN` mit Herkunft und Stand
- `wetter.js`: Wetter je PLZ-Region, erzeugt von `scripts/wetter_pvgis.py` aus `daten/` (nicht von Hand ändern): PVGIS 2005–2023 stündlich für Verteilung und Normaußentemperatur, ERA5-Monatswerte ab 2016 für das Wetter des Abrechnungszeitraums
- `ui.js`: Oberfläche, rechnet nichts selbst
- `pro/`: klarheizen Pro. `pro/bericht.js` baut den Bericht (Leistungsband, Ampel, Haus in Zahlen, 15 Jahre gegen Öl oder Gas, Fragen an den Installateur, Grenzen und Quellen) aus heat.js, `pro/bericht.css` für Bildschirm und Druck (PDF). Musterbericht `pro/musterbericht/` wird von `node scripts/build_musterbericht.js` aus `pro/beispiel.json` gebaut (nicht von Hand ändern), bei neuen Förderstufen neu bauen
- `test/`: `node --test test/heat.test.js test/ratgeber.test.js test/bericht.test.js`
- `pruefung/`: Prüfungen des Rechenwegs (FeBOp, Wetter)
- `ratgeber/`: Ratgeber-Artikel, erzeugt von `scripts/build_ratgeber.py` aus `scripts/ratgeber_artikel.py` (nicht von Hand ändern), dazu `sitemap.xml`. Zahlen prüft `test/ratgeber.test.js` gegen heat.js
- `impressum.html`, `datenschutz.html`, `style.css` (+ `tokens.css`, `base.css`), `favicon.svg` (+ `favicon.ico`, `apple-touch-icon.png`, `img/favicon-96.png`, `img/logo-512.png`, aus dem SVG gerendert), `fonts/`, `CNAME`

## Regeln für Inhalte

Zahlen nur aus dem Simulationskern oder einer genannten Primärquelle. Texte nennen Öl und Gas. Einzige Bitte auf der Seite ist der Rechner. Keine Rendite-Versprechen, kein Newsletter. Speicherklar nur als Querverlinkung.
