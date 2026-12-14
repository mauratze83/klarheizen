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

## Nächster Schritt: Prüfskript mit Rohdaten

Plan für `pruefung/wpuq/wpuq_check.py` (noch nicht geschrieben, weil die Daten hier nicht erreichbar sind):

1. Stundenwerte 2020 (26 Häuser) und Minutenwerte 2019 zu Tagen zusammenfassen: Wärmepumpen-Strom je Haus und Tag.
2. Tagesmittel der Außentemperatur aus den WPuQ-Wetterdaten derselben Siedlung.
3. Je Haus eine geknickte Gerade: Strom = Sockel (Warmwasser, Pumpen) + Steigung × max(0, Heizgrenze − Außentemperatur). Ergebnis: gemessene Heizgrenze je Haus, Vergleich mit 16 °C.
4. Monatsanteile mit dem Wetter 2019 und 2020 statt mittlerem Jahr nachrechnen. Damit trennt sich Erklärung 1 von Erklärung 2.
5. Verhältnis Strom bei −5 °C zu Strom bei +5 °C gegen das KEYMARK-Kennfeld mit fester Quelle 11 °C und Fußbodenheizung (35 °C): prüft, ob das Kennfeld die Änderung des COP mit dem Vorlauf trifft.

Was dafür fehlt: Die WPuQ-Dateien von Zenodo. Der Cloud-Rechner erreicht zenodo.org nicht. Liegen sie auf Manuels Mac (Downloads), lässt sich das Skript dort laufen, wie bei FeBOp.
