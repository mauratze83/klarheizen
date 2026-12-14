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

## Wetter des Abrechnungszeitraums (ab 08.12.2026)

PVGIS endet 2023. Für die Bereinigung des Abrechnungszeitraums nimmt heat.js deshalb eine zweite Reihe:
ERA5 (Copernicus Climate Change Service) über die Open-Meteo Historical Weather API
(`archive-api.open-meteo.com`, `models=era5`, `temperature_2m`, stündlich, UTC), Lizenz CC BY 4.0.
Gleiche Mittelpunkte wie oben, Open-Meteo nimmt den nächsten ERA5-Gitterpunkt (0,25°).

`daten/era5-gradstunden-monate.txt` enthält je Region die Gradstunden (Basis 16 °C) jedes Monats von
Januar 2016 bis November 2026 und das Jahresmittel 2005 bis 2023 derselben Reihe. heat.js teilt die
Gradstunden der 12 (24, 36) Monate bis zum Ende der Abrechnung durch dieses Mittel und rechnet die
Raumwärme damit auf ein mittleres Jahr um. Weil Zähler und Nenner aus derselben Reihe kommen, stört der
andere Gitterpunkt nicht: Die Jahresmittel liegen 4 bis 6 % neben PVGIS (Region 9 am weitesten),
einzelne Jahre laufen parallel (Region 0: 2010 PVGIS 78.653, ERA5 78.046; 2023 54.305 und 55.052).

Abruf am 08.12.2026 im eingebauten Browser (Cloud-Proxy sperrt Open-Meteo), Summe und gewichtete
Prüfsumme je Region gegen die Abfrage geprüft. Der Dezember 2026 fehlt noch; zum Aktualisieren die
Monate anhängen und `python3 -I scripts/wetter_pvgis.py bauen` laufen lassen.

Wirkung im Beispiel (20.000 kWh Gas, Region 4): Abrechnung 2024 ergibt 8,3 statt 7,1 kW Heizlast,
weil 2024 dort rund 15 % weniger Gradstunden hatte als ein mittleres Jahr.

## Wärmepumpe Stunde für Stunde (ab 14.12.2026)

heat.js rechnet den Strom der Wärmepumpe nicht mehr mit einer festen Jahresarbeitszahl, sondern für jede
1-K-Klasse der Außentemperatur im mittleren Jahr (`h`, `hf` oben):

- Vorlauf aus einer geraden Heizkurve: Wert bei Normaußentemperatur (Angebot, sonst Feldtest), 20 °C bei 20 °C.
  Trifft die Prüfpunkte mittleres Klima der EN 14825 (35/34/30/27/24 °C und 55/52/42/36/30 °C bei
  −10/−7/2/7/12 °C) auf 1 K.
- COP aus dem KEYMARK-Kennfeld (Zenodo 10.5281/zenodo.20627397, CC BY 4.0), Hub = Vorlauf − Außenluft
  (Luft) bzw. Vorlauf − 4,8 °C (Erdreich, WPsmart S. 68), Hub nicht unter 12 K.
- Warmwasser gleichmäßig über alle Stunden mit 47,1 °C (WPsmart S. 69).
- Feldfaktor: Mit der Heizkurve der WPsmart-Anlagen (43,6 °C bei −3,0 °C Luft, 45,4 °C bei −4,6 °C
  Erdreich) und 15 % Warmwasser soll das Mittel über alle Regionen die gemessenen 3,4 bzw. 4,3 aus
  WP-QS im Bestand (Fraunhofer ISE 2025) treffen. Ergebnis 14.12.2026: Luft 0,929, Erdreich 1,137.
  Das Kennfeld ist nur aus Luft-Wasser-Geräten gefittet; für Erdreich gleicht der Faktor über 1 das aus.
  Mit den älteren WPsmart-JAZ (3,1 und 4,1) wären es 0,847 und 1,084.
- Annahme ohne Beleg: Die Quelle nennt ΔT nur „Temperaturhub“. klarheizen setzt Vorlauf minus
  Außenluft. Bei A7/W35 ergibt das 4,50, bei A2/W35 3,92, bei A−7/W52 2,05 (Prüfstand, vor Feldfaktor).

Wirkung im Standard-Beispiel (20.000 kWh Gas, Brennwert, Warmwasser, Region 4, Luft-Wasser):
JAZ 3,64 statt 3,4, Strom 4.763 statt 5.094 kWh. Mit 35 °C Vorlauf 4,5 (3.851 kWh), mit 55 °C 3,3
(5.224 kWh). Region 8 (München) 3,18, Region 4 (Ruhrgebiet) 3,64.

## PLZ-Gebiete mit zwei Ziffern (ab 14.12.2026)

`daten/plz2-wetter.json` enthält für 96 PLZ-Gebiete dieselben Werte wie oben. Mittelpunkt je Gebiet: Mittel
aller Postleitzahlen des Gebiets aus GeoNames (CC BY 4.0), dieselben Punkte wie bei Speicherklar (nur die
Geografie ist gemeinsam). Abruf am 14.12.2026 im eingebauten Browser, gleiche Rechnung wie
`scripts/wetter_pvgis.py`. Gegenprobe: Der Mittelpunkt von Region 4 ergab genau die vorhandenen Werte
(PVGIS Gradstunden 55.111, ERA5-Jahresmittel 53.250, Monatsreihe gleich).

- PVGIS: alle 96 Gebiete.
- Open-Meteo: 87 Gebiete. Für 01 bis 09 und 99 griff das Stundenlimit; diese Gebiete nehmen die
  Monatsreihe ihrer großen Region (Feld `era5.ersatz`). Für die Wetterbereinigung zählt nur das
  Verhältnis innerhalb einer Reihe, deshalb ist der Fehler klein. Nachholen, sobald das Limit es zulässt.
- PVGIS rechnet die Temperatur auf die Höhe des Punkts um, Open-Meteo nimmt die Höhe der Gitterzelle.
  Deshalb weichen die Jahresmittel beider Reihen in einzelnen Gebieten bis zu 24 % voneinander ab
  (65 Wiesbaden, 79 Freiburg). Beide werden nie gemischt, nur jede in sich verglichen.
- Die Eichung des Kennfelds bleibt über die 10 großen Regionen. Ohne PLZ oder bei einem Gebiet ohne
  Daten (05, 43, 62 gibt es nicht) rechnet der Rechner mit der großen Region.
