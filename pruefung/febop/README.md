# Prüfung des Rechenwegs an FeBOp-Messdaten

`febop_check.py` rechnet aus dem gemessenen Gaseinsatz von Mehrfamilienhäusern so wie heat.js (Arbeitsstand Dezember 2026) Wärme, Warmwasser-Anteil, Raumwärme, Stundenverlauf, Heizsteigung und Heizlast und vergleicht jeden Schritt mit den Wärmemengenzählern der Heizzentrale.

## Daten

- FeBOp, ISFH, Zenodo [10.5281/zenodo.17469426](https://zenodo.org/records/17469426), Datei `FeBOp-data-small.hdf5` (6,8 GB). Liegt **nicht** im Repository.
- Lizenz CC BY-NC-SA 4.0: nur zur Prüfung, nicht als Rechengrundlage für klarheizen Pro. Deshalb liegen hier keine Werte je Haus, nur Skript und zusammengefasste Kennzahlen.
- 34 Mehrfamilienhäuser in Niedersachsen (Hannover 22, Nordhorn 8, Hameln 4), Minutenwerte 09/2020 bis 05/2024, Kanal `boiler_in_gas_energy` (Zählerstand kWh) in 32 Häusern, Wärme als `heat_generator_1_output_power`, `space_heating_input_power`, `domestic_hot_water_input_power` (W), DWD-Wetter je Cluster.

## Aufruf

```
python3 -m venv /tmp/febop-venv && /tmp/febop-venv/bin/pip install h5py numpy pandas
/tmp/febop-venv/bin/python -I febop_check.py ~/Downloads/FeBOp-data-small.hdf5 /tmp/febop-check
```

## Annahmen

- Nutzungsgrad 0,866 bezogen auf Hs (DBU AZ 14133).
- Gas-kWh in der Datei beruhen wahrscheinlich auf dem Brennwert Hs (`gas_calorific_value` 9,9–11,4 kWh/m³). **Nicht bestätigt.**
- Warmwasser per Sommersockel (Juni–August), Raumwärme stündlich nach Gradstunden Basis 15 °C.
- Normaußentemperatur −12 °C ist ein Platzhalter.
- Bewertet nur Häuser mit reinem Gaskessel, Abdeckung ≥ 95 %; ausgeschlossen 129, 77, 18, 128.

## Ergebnis (Lauf 08.12.2026)

42 Haus-Jahre aus 20 Häusern, Abrechnungsjahre Juni–Mai 2021/22 bis 2023/24. Median (Spanne), Fehler = geschätzt gegen gemessen.

| Schritt | Ergebnis |
|---|---|
| Nutzungsgrad gemessen | 0,84 (0,65 bis 0,94) |
| Jahreswärme mit 0,866 | +2,7 % (−7,8 bis +32,9 %) |
| Warmwasser-Anteil | geschätzt 38,6 %, gemessen 38,1 %; je Haus +3,7 Prozentpunkte (−0,8 bis +13,2) |
| Raumwärme Jahr | −0,6 % (−22,8 bis +20,3 %) |
| Verlauf Stunde | CV(RMSE) 69 %, R² 0,61; 0 von 42 innerhalb ASHRAE 14 |
| Verlauf Tag | CV(RMSE) 36 %, R² 0,86 |
| Verlauf Monat | CV(RMSE) 21 %, R² 0,94; 3 von 42 innerhalb ASHRAE 14 |
| Heizsteigung | +14,8 % zu steil (−37,5 bis +70,5 %) |
| Gemessene Heizgrenze | 16,4 °C (13,4 bis 19,3 °C) |
| Heizlast bei −12 °C | 1,08-fach der gemessenen Regression (0,67 bis 1,48) |

## Befunde

1. Die Kesselwärme ist abgeleitet (Raumheizung + Warmwasser), kein eigener Zähler am Kessel. Der gemessene Nutzungsgrad ist also Nutzwärme an den Verteilern geteilt durch Gas, inklusive Speicher- und Zentralenverluste. Für den Rechner ist das die passende Größe.
2. Große Fehler bei der Jahreswärme kommen von schlechten Kesseln (Nutzungsgrad 0,65 bis 0,77).
3. Der Sommersockel überschätzt Warmwasser, wenn der Kessel im Sommer hohe Bereitschaftsverluste hat; die Raumwärme wird dann um 5 bis 14 % unterschätzt.
4. Gradstunden-Verteilung reicht für Monat und Jahr, nicht für die Stunde (Nachtabsenkung, Sonne, Warmwasser-Vorrang fehlen).
5. Die Heizgrenze liegt über 15 °C. Eine Basis von 16 bis 17 °C würde Steigung und Heizlast vermutlich näher an die Messung bringen. Das ist eine offene Entscheidung für heat.js.
6. Nur Mehrfamilienhäuser mit stark überdimensionierten Kesseln; Übertragung auf Einfamilienhäuser nur mit Vorsicht.

## Test der Gradstunden-Basis (Lauf 08.12.2026)

Aufruf mit `--basis 16` usw., gleiche 42 Haus-Jahre. Median (Spanne).

| Kennzahl | 15 °C | 16 °C | 17 °C | 18 °C |
|---|---|---|---|---|
| Fehler Heizsteigung | +14,8 % (−38…+71) | +1,4 % (−45…+48) | −10,1 % (−51…+30) | −19,9 % (−56…+15) |
| Betrag Fehler Heizsteigung | 16,5 % | 10,8 % | 13,9 % | 19,9 % |
| dito mit gemessenem Nutzungsgrad | +7,9 % | −4,9 % | −15,9 % | −24,9 % |
| Heizlast −12 °C geschätzt/gemessen | 1,08 | 0,98 | 0,90 | 0,83 |
| CV(RMSE) Stunde / Tag / Monat | 69 / 36 / 21 % | 66 / 36 / 24 % | 66 / 37 / 28 % | 67 / 39 / 31 % |
| R² Stunde / Tag / Monat | 0,61 / 0,86 / 0,94 | 0,61 / 0,86 / 0,92 | 0,61 / 0,85 / 0,90 | 0,61 / 0,84 / 0,87 |

- Basis, bei der der Steigungsfehler je Haus-Jahr null wäre: Median 16,2 °C (mittlere Hälfte 15,2 bis 17,0 °C).
- Je Jahr schwankt das Optimum um etwa ±1 K: 2021/22 16 °C, 2022/23 15 °C (Winter der Energiekrise, Ursache nicht belegt), 2023/24 16,5 bis 17 °C.
- Gute Kessel (Nutzungsgrad ≥ 0,8, 27 Haus-Jahre): Fehler Steigung +9,4 / −3,4 / −14,2 / −23,7 %. Schlechte Kessel wirken wie eine höhere Basis, weil 0,866 die Wärme dort überschätzt.
- Gemessene Heizgrenze je Haus gegen Daten, die der Rechner kennt (20 Häuser): Baujahr r = −0,05, Wohnfläche je Wohnung r = −0,09, Endenergie laut Ausweis r = +0,31, Gas je m² r = +0,10, Raumwärme je m² r = +0,48. Zu schwach und zu wenige Häuser für eine Regel.

**Entschieden (Manuel, 08.12.2026):** feste Basis 16 °C für heat.js; im Skript jetzt Standard. Der Monatsverlauf wird dadurch etwas ungenauer, die Jahressumme ändert sich nicht.
