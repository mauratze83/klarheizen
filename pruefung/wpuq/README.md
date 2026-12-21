# Prüfung an den WPuQ-Häusern

Stand 14.12.2026. Was die WPuQ-Daten für heat.js prüfen können, was nicht, und was schon geprüft ist.

## Daten

- WPuQ, ISFH Hameln, Zenodo [10.5281/zenodo.5642902](https://zenodo.org/records/5642902), Lizenz CC BY 4.0.
- Einfamilienhäuser in einer Neubausiedlung in Hameln (PLZ 31, klarheizen-Region 3), Wärmepumpen-Strom und Haushaltsstrom getrennt gemessen. 2019 in Minutenwerten (30 Häuser lückenlos), 2020 in Stundenwerten (26 Häuser vollständig).
- Gebaut als Niedrigenergiehäuser. Wasser-Wasser-Wärmepumpen an einem kalten Nahwärmenetz (Quelle etwa 10 bis 12 °C), Fußbodenheizung, Solarthermie für das Warmwasser.
- Gemessen ist **nur Strom**. Es gibt keinen Wärmemengenzähler und keinen Öl- oder Gasverbrauch vorher; die Häuser hatten nie einen Kessel.

## Was WPuQ prüfen kann und was nicht

| Schritt in heat.js | Mit WPuQ prüfbar? |
|---|---|
| Öl oder Gas zu Wärme (Nutzungsgrad, Warmwasser) | Nein, kein Vorverbrauch. Geprüft an FeBOp, siehe `pruefung/febop/` |
| Heizgrenze 16 °C und Verteilung auf Stunden und Monate | Ja, über den Wärmepumpen-Strom gegen die Außentemperatur (Form, nicht Höhe) |
| Jahresarbeitszahl aus dem KEYMARK-Kennfeld | Nur eingeschränkt: Quelle 10 bis 12 °C statt Erdreich oder Luft, Fußbodenheizung, kein Wärmezähler. Die Höhe der JAZ lässt sich ohne Wärme nicht prüfen |
| Heizlast | Nein, dafür fehlt die Wärme |

## Schon geprüft

**Monatsverteilung (ohne Rohdaten).** Speicherklar hat den Wärmepumpen-Strom der WPuQ-Häuser 2019 und 2020 auf Monate verteilt (Speicherklar-Prüfbericht vom 14.11.2026, Mittel beider Jahre): Januar 24 %, Juni bis August je 1 bis 1,5 %.

heat.js verteilt die Raumwärme in Region 3 nach Gradstunden (Basis 16 °C, mittleres Jahr 2005 bis 2023). Ohne Warmwasser ergibt das: Januar 17,3 %, Juni 1,7 %, Juli 0,9 %, August 1,0 %. Bei einer Wärmepumpe mit fast fester Quellentemperatur folgt der Strom dieser Verteilung fast eins zu eins, weil nur der Vorlauf mit dem Wetter wandert.

Befund: Im Januar liegt die Messung 7 Prozentpunkte über heat.js. Zwei Erklärungen, beide noch nicht getrennt:
1. Wetter: 2019 und 2020 statt mittleres Jahr. Mit dem Wetter dieser Jahre ist noch nicht gerechnet.
2. Haus: Gut gedämmte Häuser mit viel Sonne durch die Fenster hören bei tieferer Außentemperatur auf zu heizen. Ihre Heizgrenze liegt unter 16 °C, die Wärme ballt sich stärker im Winter. Die 16 °C kommen aus FeBOp-Mehrfamilienhäusern mit Gaskessel (Median 16,4 °C), die eher der Zielgruppe von klarheizen entsprechen als die WPuQ-Neubauten.

Für die Jahressumme, die Heizlast und die Kosten ändert das nichts. Es betrifft die Monatswerte im Ratgeber und den Strom im Winter.

## Prüfung mit Rohdaten (21.12.2026)

Skript `wpuq_check.py`, Ausgabe in `ergebnis.txt`. Rechenweg in zwei Schritten: Die Stundenwerte (`20xx_data_60min.hdf5`, Wärmepumpe `HEATPUMP/P_TOT` in W) und das Wetter (`20xx_weather.hdf5`, `WEATHER_TEMPERATURE_TOTAL`) wurden auf Manuels Mac zu Tageswerten je Haus zusammengefasst (Kalendertag Ortszeit Berlin, fehlende Stunden nicht aufgefüllt). Das Skript nimmt nur vollständige Tage (mindestens 23 Stunden), lässt Tage über 200 kWh (ein Messfehler bei SFH6) und 3 Nulltage mit Messwerten weg und nur Haus-Jahre mit mindestens 330 solcher Tage: 57 Haus-Jahre (2019: 30, 2020: 27).

**A. Heizgrenze.** Knickgerade je Haus-Jahr (Strom = Sockel + Steigung × Grad unter der Heizgrenze). Median 15,0 °C, Quartile 12,6 bis 16,0 °C (2019: 13,6 °C, 2020: 15,6 °C). Die 16 °C aus FeBOp liegen am oberen Quartil. Das passt: Die WPuQ-Häuser sind Niedrigenergie-Neubauten, die Zielgruppe von klarheizen heizt bisher mit Öl oder Gas im Bestand. Die Anpassung ist bei manchen Häusern schwach (R² Median 0,68, 2019 mehrere Grenzen um 8 bis 9 °C), deshalb kein Anlass, die Basis zu ändern.

**B. Monatsanteile mit dem Wetter 2019/2020.** Gemessener Heizstrom (Strom minus Sockel) gegen Gradtage desselben Wetters. Mit 16 °C liegt heat.js im Mittel 1,8 Prozentpunkte je Monat daneben, mit der gemessenen Grenze je Haus 1,4. Der Januar bleibt auch mit dem echten Wetter zu niedrig (gemessen 26,7 %, 16 °C: 18,5 %, gemessene Grenze: 21,2 %), April und Mai zu hoch (8,1 und 6,2 % statt 4,9 und 3,6 %). Erklärung 1 aus dem ersten Befund (anderes Wetter) fällt damit weg; die Abweichung liegt im Haus. Am ehesten Sonne durch die Fenster im Frühjahr und Tagesmittel statt Stunden (an kalten Tagen mit kalten Nächten steckt mehr Heizbedarf, als das Tagesmittel zeigt). Für die Jahressumme, die Heizlast und die Kosten ändert das nichts, nur für Monatswerte.

**C. Kennfeld.** Heizstrom an Tagen um −5 °C geteilt durch Tage um +5 °C: gemessen Median 1,99 (Quartile 1,69 bis 3,37, 30 Haus-Jahre). heat.js mit fester Quelle 11 °C und 35 °C Vorlauf: 2,28 (Heizgrenze 16 °C) bzw. 2,39 (15 °C). Die Messung liegt im unteren Teil, aber die Streuung zwischen den Häusern ist größer als der Unterschied. Ohne Wärmezähler lässt sich nicht trennen, ob das am Kennfeld liegt (COP fällt in der Kälte weniger) oder an der Wärme (Speicher, Sonne). Kein Anlass, das Kennfeld zu ändern.

**Ergebnis.** heat.js bleibt unverändert. Die Monatswerte im Ratgeber sind im Winter eher zu flach verteilt; das steht hier und kann in Texten als Hinweis stehen.
