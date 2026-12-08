# Wetterdaten für heat.js

Stand 08.12.2026. Quelle: PVGIS 5.3 der EU-Kommission (JRC), `seriescalc`, Datenbank PVGIS-SARAH3,
Lufttemperatur T2m aus ERA5, stündlich 2005 bis 2023. Gleiche 10 Regionen (erste PLZ-Ziffer) und
Mittelpunkte wie bei Speicherklar. Nur die Wetterdaten sind gemeinsam, sonst nichts.

| Region | Gradstunden 16 °C (Mittel) | Normaußentemperatur | Median der Jahres-Tiefstwerte (nur zur Info) |
|---|---|---|---|
| 0 Sachsen, Thüringen-Ost | 61.429 | −11,3 °C | −7,5 °C |
| 1 Berlin, Brandenburg, MV | 60.707 | −12,2 °C | −7,8 °C |
| 2 Hamburg, SH, Bremen | 58.799 | −8,1 °C | −5,5 °C |
| 3 Hannover, Magdeburg, Kassel | 64.801 | −10,5 °C | −7,6 °C |
| 4 Ruhrgebiet, Niederrhein | 55.111 | −8,1 °C | −4,3 °C |
| 5 Köln, Bonn, Aachen | 65.719 | −9,1 °C | −6,4 °C |
| 6 Rhein-Main, Pfalz | 54.423 | −7,5 °C | −4,5 °C |
| 7 Stuttgart, Baden | 65.379 | −12,1 °C | −8,1 °C |
| 8 München, Oberbayern | 68.836 | −11,4 °C | −9,3 °C |
| 9 Nürnberg, Franken | 63.576 | −11,0 °C | −6,8 °C |

**Normaußentemperatur:** tiefstes Zwei-Tages-Mittel, das in 20 Jahren 10-mal erreicht oder
unterschritten wurde (Definition aus DIN EN 12831). Bei 19 Jahren: Mittel aus 9. und 10. tiefstem
Zwei-Tages-Mittel, jeder Tag zählt einzeln. Die Werte liegen meist 2 bis 4 K über den Tabellenwerten
der DIN/TS 12831-1, mit denen Fachbetriebe rechnen (ERA5-Gitter glättet Kältespitzen, mildere Jahre).
Deshalb kann man auf der Seite den Wert aus dem Angebot eintragen. Offene Entscheidung für Manuel.

**Wie geholt:** Der Cloud-Proxy sperrt re.jrc.ec.europa.eu. Die Daten wurden am 08.12.2026 im
eingebauten Browser abgerufen und mit derselben Rechnung wie in `scripts/wetter_pvgis.py`
zusammengefasst. Ergebnis: `daten/pvgis-regionen-2005-2023.json`. Wer PVGIS erreicht, kann mit
`python3 -I scripts/wetter_pvgis.py holen` alles neu erzeugen; `bauen` schreibt `wetter.js`.
