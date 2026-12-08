# klarheizen.de

Statische Website von klarheizen, dem unabhängigen Wärmepumpen-Rechner. Gehostet über GitHub Pages, Push auf `main` ist live.

## Aufbau

- `index.html`: Rechner (Version 1), Ampel zum Angebot, Kostenlos und Pro (Pro noch nicht bestellbar), Rechenweg mit Quellen
- `heat.js`: Simulationskern. Jede Zahl steht in `QUELLEN` mit Herkunft und Stand
- `wetter.js`: Wetter je PLZ-Region, erzeugt von `scripts/wetter_pvgis.py` aus `daten/` (nicht von Hand ändern)
- `ui.js`: Oberfläche, rechnet nichts selbst
- `test/heat.test.js`: `node --test test/heat.test.js`
- `pruefung/`: Prüfungen des Rechenwegs (FeBOp, Wetter)
- `impressum.html`, `datenschutz.html`, `style.css` (+ `tokens.css`, `base.css`), `favicon.svg`, `fonts/`, `CNAME`

## Regeln für Inhalte

Zahlen nur aus dem Simulationskern oder einer genannten Primärquelle. Texte nennen Öl und Gas. Einzige Bitte auf der Seite ist der Rechner. Keine Rendite-Versprechen, kein Newsletter. Speicherklar nur als Querverlinkung.
