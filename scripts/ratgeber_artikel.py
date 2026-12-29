# Ratgeber-Artikel für klarheizen.de. Bauen: python3 scripts/build_ratgeber.py
# Zahlen: aus heat.js (Prüfung: node --test test/ratgeber.test.js) oder mit Quelle im Text.
# Regeln: Öl und Gas nennen, eine Bitte (der Rechner), kein Newsletter, keine Rendite-Versprechen,
# Politisches mit Stand und Quelle, keine Geviertstriche.

Q_DBU = "Deutsche Bundesstiftung Umwelt, Feldtest AZ 14133: Jahresnutzungsgrad Gas-Brennwertkessel 86,6 %, Niedertemperaturkessel 75,3 %, jeweils bezogen auf den Brennwert"
Q_KFW_OEL = "KfW, Infoblatt CO₂-Faktoren (Stand 06/2026), Tabelle 3: Heizöl EL 10 kWh je Liter (Heizwert), Umrechnung Brennwert in Heizwert 0,938"
Q_WW = "Fraunhofer ISE, WPsmart im Bestand, Schlussbericht S. 55: Warmwasser im Median 3,1 kWh je Tag und Wohneinheit (55 Gebäude)"
Q_PVGIS = "PVGIS 5.3 © Europäische Union, Lufttemperatur aus ERA5, stündlich 2005 bis 2023, ausgewertet je PLZ-Region von klarheizen"
Q_FEBOP = "klarheizen-Prüfung an Messdaten des Projekts FeBOp (ISFH), 42 Haus-Jahre in Mehrfamilienhäusern mit Gaskessel, 08.12.2026"
Q_JAZ = "Fraunhofer ISE, Pressemitteilung vom 20.11.2025: Jahresarbeitszahl im Bestand, Luft-Wasser im Mittel 3,4 (2,6 bis 4,9), Erdreich im Mittel 4,3 (3,6 bis 5,4)"
Q_KEYMARK = "Võsa, Simson, Mikola, Kurnitski, Heat Pump KEYMARK Datensatz, Zenodo 10.5281/zenodo.20627397 (10.06.2026, CC BY 4.0): Leistungszahl aus 53.551 Prüfpunkten nach EN 14825; in klarheizen Stunde für Stunde gerechnet und auf den Fraunhofer-Feldtest geeicht"
Q_WPSMART = "Fraunhofer ISE, WPsmart im Bestand, Abschlussbericht 2020, S. 6 bis 7 und 67 bis 69: höchste Vorlauftemperatur im Mittel 43,6 °C bei −3,0 °C (Luft) und 45,4 °C bei −4,6 °C (Erdreich), Warmwasser 15 % der Wärme bei 47,1 °C, Erdreich-Quelle 4,8 °C"
Q_BNETZA = "Bundesnetzagentur, Monitoringbericht 2026, S. 33: Wärmepumpenstrom für Haushalte im Durchschnitt 31,16 ct/kWh zum 01.04.2026, mit getrenntem Zähler 25,99 ct/kWh"
Q_BDEW = "BDEW, Quick Check Gas- und Strompreise vom 25.11.2026: Einfamilienhaus mit 20.000 kWh im Jahr, Neuverträge, 14,9 ct/kWh"
Q_EU811 = "Verordnung (EU) 811/2013, Art. 2: Niedertemperaturanwendung 35 °C, Mitteltemperaturanwendung 55 °C"
Q_GMODG = 'Gleiss Lutz, <a href="https://www.gleisslutz.com/de/know-how/ueberblick-ueber-das-neue-gebaeudemodernisierungsgesetz">Überblick über das neue Gebäudemodernisierungsgesetz</a> (21.08.2026), abgerufen 08.12.2026'
Q_KFW458 = 'KfW, <a href="https://www.kfw.de/458">Heizungsförderung für Privatpersonen (458)</a>, Stand der Seite 08.12.2026, und Merkblatt 458 (Stand 09/2026), abgerufen 13.12.2026'

Q_VZRLP = 'Verbraucherzentrale Rheinland-Pfalz, <a href="https://www.verbraucherzentrale-rlp.de/media/34390/download">Luft-Wasser-Wärmepumpen: Zweiter Check von 160 Angeboten aus Rheinland-Pfalz</a> (Stand 07/2026), S. 3 bis 14, abgerufen 15.12.2026'
Q_KFW458_1512 = 'KfW, <a href="https://www.kfw.de/458">Heizungsförderung für Privatpersonen (458)</a>, Konditionen seit 21.07.2026, abgerufen 15.12.2026'

Q_PROGNOS = 'Prognos, <a href="https://www.prognos.com/sites/default/files/2026-04/BWP_Geothermie_2026.pdf">Wirtschaftlichkeit geothermischer Wärmepumpen, Kurzanalyse</a> (17.04.2026), Folien 3, 6, 7 und 11 bis 13, abgerufen 22.12.2026. Auftraggeber laut <a href="https://www.energiezukunft.eu/erneuerbare-energien/waermewende/geothermische-waermepumpen-guenstigste-heizungsoption">energiezukunft</a> (01.05.2026): Bundesverband Geothermie, Erdwärmegemeinschaft Bayern und Bundesverband Wärmepumpe'
Q_VZ_ARTEN = 'Verbraucherzentrale, <a href="https://www.verbraucherzentrale.de/wissen/energie/heizen-und-warmwasser/waermepumpen-im-vergleich-welche-loesung-ist-die-richtige-fuer-mich-113968">Wärmepumpen im Vergleich</a> (Stand 11.03.2026), abgerufen 22.12.2026'
Q_CO2ONLINE_ERD = 'co2online, <a href="https://www.co2online.de/modernisieren-und-bauen/waermepumpe/erd-waermepumpe/">Erdwärmepumpe</a> (24.09.2026), abgerufen 22.12.2026'
Q_KFW458_2212 = 'KfW, <a href="https://www.kfw.de/458">Heizungsförderung für Privatpersonen (458)</a> und Merkblatt 458 (Stand 09/2026), dazu Infoblatt zu den förderfähigen Maßnahmen und Leistungen, Version 11.2 (12/2026), Nr. 4.1.3, abgerufen 22.12.2026'
Q_BEG_REFORM = 'Öko-Zentrum NRW, <a href="https://oekozentrum.nrw/fileadmin/user_upload/pdfs/260806_Zusammenfassung_BEG-Reform.pdf">Zusammenfassung der BEG-Reform</a> (06.08.2026), Abschnitt 1.6: Effizienzbonus für Wärmepumpen zum 21.07.2026 entfallen, abgerufen 22.12.2026'
Q_WSB = 'nachhaltiges-zuhause.de, <a href="https://www.nachhaltiges-zuhause.de/wertschoepfungsbonus-waermepumpe">Wertschöpfungsbonus Wärmepumpe</a> (07.12.2026), zum Entwurf des Bundeswirtschaftsministeriums vom 18.11.2026, abgerufen 22.12.2026'

Q_BDEW_2212 = 'BDEW, <a href="https://www.bdew.de/media/documents/BDEW_Quick_Check_Gas_und_Strompreise_261222_1.pdf">Quick Check Gas- und Strompreise</a> vom 22.12.2026, Preise zum 15.12.2026 für neue Verträge: Gas im Einfamilienhaus mit 20.000 kWh 14,5 ct/kWh, Haushaltsstrom bei 3.500 kWh 40,3 ct/kWh, abgerufen 29.12.2026'
Q_HEIZOEL24 = 'HeizOel24, <a href="https://www.heizoel24.de/news/artikel/005420-heizoelpreis-pendelt-um-den-dezemberschnitt-22-12-2026">Heizölpreis vom 22.12.2026</a>: im Deutschlandschnitt der Plattform 155,77 € je 100 Liter bei 3.000 Litern Abnahme, abgerufen 29.12.2026'
Q_BEHG_2027 = 'Deutsche Emissionshandelsstelle, <a href="https://www.dehst.de/SharedDocs/news/DE/nehs-behg-novelle-2026.html">Novelle des BEHG in Kraft getreten</a> (03.12.2026), zum Dritten Gesetz zur Änderung des Brennstoffemissionshandelsgesetzes, BGBl. 2026 I Nr. 359, abgerufen 29.12.2026'
Q_ETS2 = 'Deutsche Emissionshandelsstelle, <a href="https://www.dehst.de/DE/Themen/nEHS/nEHS-verstehen/nehs-verstehen_node.html">Nationalen Emissionshandel verstehen</a>: europäischer Emissionshandel für Gebäude ab 2028 geplant, abgerufen 29.12.2026'
Q_EBEV = '<a href="https://www.gesetze-im-internet.de/ebev_2030/anlage_2.html">Emissionsberichterstattungsverordnung 2030, Anlage 2</a>: Erdgas 3,2508 GJ je MWh und 0,0558 t CO₂ je GJ, Heizöl EL 0,845 t je 1.000 Liter, 42,8 GJ je t und 0,074 t CO₂ je GJ, abgerufen 29.12.2026'
Q_QUOTE = 'Energie-Fachberater, <a href="https://www.energie-fachberater.de/beratung-foerdermittel/gesetzliche-vorgaben/gebaeudemodernisierungsgesetz-gmodg/gruengasquote-fuer-bestehende-gas-und-oelheizungen.php">Grüngasquote für bestehende Gas- und Ölheizungen</a> (Stand 03.12.2026), abgerufen 29.12.2026'
Q_CO2ONLINE_WARTUNG = 'co2online, <a href="https://www.co2online.de/energie-sparen/heizenergie-sparen/heizkosten-sparen/hausbesitzer-heizungswartung/">Heizungswartung</a> (05.05.2026), Umfrage unter Handwerksbetrieben, Einfamilienhaus mit 130 m², abgerufen 29.12.2026'

BEISPIEL = ("Annahmen, wenn nicht anders genannt: Gas-Brennwertkessel, Warmwasser lief über die Heizung, "
            "Region 4 (Ruhrgebiet, Niederrhein, Münsterland, Westfalen) mit −8,1 °C Normaußentemperatur.")

ARTIKEL = [
    {
        "slug": "heizlast-berechnen",
        "kat": "haus", "zahl": "7,1 kW", "zahl_text": "Heizlast bei 20.000 kWh Gas",
        "kurz": "Heizlast aus dem Verbrauch",
        "title": "Heizlast berechnen aus dem Öl- oder Gasverbrauch | klarheizen",
        "h1": "Heizlast berechnen: Wie viel kW braucht dein Haus?",
        "desc": "Die Heizlast steckt in deiner Öl- oder Gasrechnung. So rechnest du aus dem Jahresverbrauch die kW für die Wärmepumpe, mit Beispiel und Tabelle.",
        "datum": "2026-12-08",
        "meta": "Alle Zahlen aus dem klarheizen-Rechner, Annahmen jeweils dabei.",
        "teaser": "Vom Öl- oder Gasverbrauch in vier Schritten zur Heizleistung.",
        "lead": "Deine Öl- oder Gasrechnung ist die längste Messung, die es zu deinem Haus gibt. Wer bisher 20.000 kWh Gas im Jahr verbraucht hat, braucht nach dieser Rechnung rund 7,1 kW Heizleistung (Annahmen unten).",
        "body": """
<p>Die Heizlast ist die Leistung, die dein Haus am kältesten Tag braucht, damit es drinnen warm bleibt. Nach ihr richtet sich, wie groß die Wärmepumpe sein muss. Fachbetriebe rechnen sie raumweise nach DIN/TS 12831-1, aus Wandflächen, Fenstern und Dämmwerten. Dein Verbrauch kommt von der anderen Seite: Er zeigt, wie viel Wärme das Haus in echten Wintern tatsächlich verloren hat, mit allem, was in keiner Tabelle steht. Undichte Fenster, dein Lüften und die Temperatur, die du magst, sind darin schon enthalten.</p>

<h2 id="schritte" data-toc="Die vier Schritte">In vier Schritten vom Verbrauch zur Heizlast</h2>
<ol class="rg-steps">
<li><strong>Wärme statt Brennstoff.</strong> Der Kessel macht nicht aus jeder kWh Gas eine kWh Wärme. Ein Brennwertkessel schafft im Feldtest der Deutschen Bundesstiftung Umwelt 86,6 %, ein älterer Niedertemperaturkessel 75,3 %. Öl in Litern rechnest du über 10 kWh je Liter (Heizwert) und den Faktor 0,938 auf den Brennwert um, dann gilt derselbe Nutzungsgrad.</li>
<li><strong>Warmwasser abziehen.</strong> Lief das Warmwasser über den Kessel, steckt es im Verbrauch. Im Feldtest des Fraunhofer ISE waren es im Median 3,1 kWh am Tag, also 1.132 kWh im Jahr. Was übrig bleibt, ist Raumwärme.</li>
<li><strong>Aufs Wetter verteilen.</strong> Geheizt wird, wenn es draußen kälter als etwa 16 °C ist, und je kälter, desto mehr. Zählt man für jede Stunde eines Jahres die Grad unter 16 °C zusammen, erhält man die Gradstunden. Raumwärme geteilt durch Gradstunden ergibt, wie viel Leistung dein Haus je Grad Temperaturunterschied braucht.</li>
<li><strong>Bis zum kältesten Tag hochrechnen.</strong> Diese Leistung je Grad mal den Abstand zwischen 16 °C und der Normaußentemperatur ergibt die Heizlast. Die Normaußentemperatur ist der kalte Wert, mit dem für deinen Ort ausgelegt wird.</li>
</ol>

<div class="rg-calc">
<p>Beispiel: 20.000 kWh Gas im Jahr, Brennwertkessel, Warmwasser über die Heizung, Region 4.</p>
<p>20.000 kWh × 86,6 % = 17.320 kWh Wärme</p>
<p>17.320 kWh − 1.132 kWh Warmwasser = 16.189 kWh Raumwärme</p>
<p>16.189 kWh ÷ 55.111 Gradstunden = 0,294 kW je Grad</p>
<p class="rg-result">0,294 kW × (16 °C − (−8,1 °C)) = 7,1 kW Heizlast</p>
</div>
<p class="rg-note">Die 55.111 Gradstunden sind das Mittel der Jahre 2005 bis 2023 für Region 4, berechnet aus stündlichen Temperaturen von PVGIS. Die Basis 16 °C hat klarheizen an Messdaten aus 42 Haus-Jahren geprüft, dort lag die gemessene Heizgrenze im Median bei 16,4 °C.</p>

<h2 id="tabelle" data-toc="Tabelle Gas und Öl">Heizlast nach Verbrauch: Tabelle für Gas und Öl</h2>
<div class="rg-table"><table>
<caption>Gas, Verbrauch laut Rechnung in kWh</caption>
<thead><tr><th>Gasverbrauch im Jahr</th><th class="num">Wärme im Haus</th><th class="num">Heizlast</th></tr></thead>
<tbody>
<tr><td>12.000 kWh</td><td class="num">10.400 kWh</td><td class="num">4,0 kW</td></tr>
<tr><td>15.000 kWh</td><td class="num">13.000 kWh</td><td class="num">5,2 kW</td></tr>
<tr class="hl"><td>20.000 kWh</td><td class="num">17.300 kWh</td><td class="num">7,1 kW</td></tr>
<tr><td>25.000 kWh</td><td class="num">21.700 kWh</td><td class="num">9,0 kW</td></tr>
<tr><td>30.000 kWh</td><td class="num">26.000 kWh</td><td class="num">10,9 kW</td></tr>
</tbody></table></div>
<div class="rg-table"><table>
<caption>Öl, Verbrauch in Litern</caption>
<thead><tr><th>Ölverbrauch im Jahr</th><th class="num">Wärme im Haus</th><th class="num">Heizlast</th></tr></thead>
<tbody>
<tr><td>1.500 Liter</td><td class="num">13.800 kWh</td><td class="num">5,6 kW</td></tr>
<tr><td>2.000 Liter</td><td class="num">18.500 kWh</td><td class="num">7,6 kW</td></tr>
<tr><td>2.500 Liter</td><td class="num">23.100 kWh</td><td class="num">9,6 kW</td></tr>
<tr><td>3.000 Liter</td><td class="num">27.700 kWh</td><td class="num">11,6 kW</td></tr>
</tbody></table></div>
<p class="rg-note">""" + BEISPIEL + """ Mit einem älteren Niedertemperaturkessel kommt bei gleichem Verbrauch weniger Wärme im Haus an, die Heizlast fällt dann kleiner aus: bei 20.000 kWh Gas 6,1 kW statt 7,1 kW.</p>

<h2 id="region" data-toc="Heizlast je Region">Kälter wohnen heißt nicht automatisch mehr kW</h2>
<p>Bei gleichem Verbrauch liegt ein Haus in Oberbayern nicht über einem Haus in Hamburg. In einer kalten Region verteilt sich derselbe Verbrauch auf mehr Gradstunden, die Leistung je Grad ist also kleiner. Dafür ist der kälteste Tag kälter. Beides gleicht sich zum großen Teil aus.</p>
<div class="rg-table"><table>
<caption>20.000 kWh Gas, Brennwertkessel, Warmwasser über die Heizung</caption>
<thead><tr><th>PLZ-Region</th><th class="num">Normaußen&shy;temperatur</th><th class="num">Heizlast</th></tr></thead>
<tbody>
<tr><td>0: Sachsen, Thüringen-Ost, Sachsen-Anhalt-Süd</td><td class="num">−11,3 °C</td><td class="num">7,2 kW</td></tr>
<tr><td>1: Berlin, Brandenburg, Mecklenburg-Vorpommern</td><td class="num">−12,2 °C</td><td class="num">7,5 kW</td></tr>
<tr><td>2: Hamburg, Schleswig-Holstein, Bremen, Niedersachsen-Nord</td><td class="num">−8,1 °C</td><td class="num">6,6 kW</td></tr>
<tr><td>3: Hannover, Braunschweig, Magdeburg, Kassel</td><td class="num">−10,5 °C</td><td class="num">6,6 kW</td></tr>
<tr class="hl"><td>4: Ruhrgebiet, Niederrhein, Münsterland, Westfalen</td><td class="num">−8,1 °C</td><td class="num">7,1 kW</td></tr>
<tr><td>5: Köln, Bonn, Aachen, Koblenz, Trier</td><td class="num">−9,1 °C</td><td class="num">6,2 kW</td></tr>
<tr><td>6: Rhein-Main, Pfalz, Saarland, Mannheim</td><td class="num">−7,5 °C</td><td class="num">7,0 kW</td></tr>
<tr><td>7: Stuttgart, Baden, Bodensee</td><td class="num">−12,1 °C</td><td class="num">7,0 kW</td></tr>
<tr><td>8: München, Augsburg, Allgäu, Oberbayern</td><td class="num">−11,4 °C</td><td class="num">6,4 kW</td></tr>
<tr><td>9: Nürnberg, Würzburg, Franken, Thüringen-Süd</td><td class="num">−11,0 °C</td><td class="num">6,9 kW</td></tr>
</tbody></table></div>
<p class="rg-note">Normaußentemperatur je Region aus denselben Wetterdaten: das tiefste Zwei-Tages-Mittel, das in 20 Jahren 10-mal erreicht wurde.</p>

<h2 id="normaussentemperatur" data-toc="Normaußentemperatur">Die Normaußentemperatur verschiebt das Ergebnis</h2>
<p>Die Wetterdaten seit 2005 sind milder als die Jahre hinter den Normtabellen, und das Wetter-Gitter glättet Kältespitzen. Die Normaußentemperatur aus PVGIS liegt deshalb meist 2 bis 4 Grad über dem Wert, mit dem Fachbetriebe nach DIN/TS 12831-1 rechnen. Für das Beispielhaus macht das einen spürbaren Unterschied:</p>
<div class="rg-table"><table>
<caption>20.000 kWh Gas, Region 4, verschiedene Normaußentemperaturen</caption>
<thead><tr><th>Normaußentemperatur</th><th class="num">Heizlast</th></tr></thead>
<tbody>
<tr class="hl"><td>−8,1 °C (Wert der Region aus PVGIS)</td><td class="num">7,1 kW</td></tr>
<tr><td>−10 °C</td><td class="num">7,6 kW</td></tr>
<tr><td>−12 °C</td><td class="num">8,2 kW</td></tr>
</tbody></table></div>
<p>Steht in deinem Angebot oder in einer Heizlastberechnung eine Normaußentemperatur, nimm diese. Dann vergleichst du mit dem Betrieb auf derselben Grundlage. Die volle Heizlast braucht das Haus übrigens selten: Im Beispiel sind es nur an rund 1.700 Stunden im Jahr mehr als die Hälfte davon.</p>

<h2 id="grenzen" data-toc="Wann es danebenliegt">Wann diese Rechnung danebenliegt</h2>
<ul>
<li>Du hast seit der Abrechnung gedämmt oder Fenster getauscht. Dann ist der alte Verbrauch zu hoch.</li>
<li>Ein Kamin oder Holzofen hat mitgeheizt. Diese Wärme fehlt in der Öl- oder Gasrechnung, die Heizlast fällt zu klein aus.</li>
<li>Das Haus stand teilweise leer, oder es wohnen jetzt mehr Leute darin. Nimm dann ein Jahr, das zu heute passt.</li>
<li>Das Warmwasser kam aus einem Durchlauferhitzer. Dann darf nichts abgezogen werden.</li>
<li>Die Nutzungsgrade sind an Gaskesseln gemessen. Für Ölkessel nimmt klarheizen dieselben Werte an, eine eigene Messreihe gibt es dafür nicht.</li>
</ul>
""",
        "faq": [
            ("Wie genau ist die Heizlast aus dem Verbrauch?",
             "Der Weg vom Verbrauch zur Raumwärme ist an Messdaten aus 42 Haus-Jahren in Mehrfamilienhäusern mit Gaskessel geprüft: Die Raumwärme im Jahr lag im Median 0,6 % neben der Messung. Für Einfamilienhäuser mit Öl- oder Gasheizung gibt es dazu keine offenen Messdaten. Die größte Unsicherheit ist meist die Normaußentemperatur."),
            ("Brauche ich trotzdem eine Heizlastberechnung vom Fachbetrieb?",
             "Ja. Der Fachbetrieb rechnet raumweise nach DIN/TS 12831-1 und legt damit auch Heizkörper und hydraulischen Abgleich aus. Die Rechnung aus dem Verbrauch ist deine Gegenrechnung, mit der du prüfst, ob die angebotene Leistung zum Haus passt."),
            ("Welchen Verbrauch soll ich nehmen?",
             "Bei Gas die kWh von der Jahresabrechnung, am besten das Mittel aus zwei oder drei Jahren. Bei Öl zählst du die getankten Liter über mehrere Jahre zusammen und teilst durch die Zahl der Jahre, weil eine Tankfüllung selten genau ein Jahr reicht."),
        ],
        "ask": ("Rechne dein eigenes Haus durch",
                "Der Rechner macht die vier Schritte mit deinem Verbrauch und dem Wetter deiner Postleitzahl. Die Ampel zeigt dir dazu, ob die Heizleistung in deinem Angebot passt."),
        "quellen": [Q_DBU, Q_KFW_OEL, Q_WW, Q_PVGIS, Q_FEBOP],
    },
    {
        "slug": "waermepumpe-altbau",
        "kat": "haus", "zahl": "55 °C", "zahl_text": "Vorlauf, bis zu dem die EU prüft",
        "geaendert": "2026-12-14",
        "kurz": "Wärmepumpe im Altbau",
        "title": "Wärmepumpe im Altbau: Wann passt sie? | klarheizen",
        "h1": "Wärmepumpe im Altbau: Wann passt sie?",
        "desc": "Über die Wärmepumpe im Altbau entscheidet die Vorlauftemperatur, nicht das Baujahr. So prüfst du dein Haus, mit Beispielrechnung für Öl und Gas.",
        "datum": "2026-12-08",
        "meta": "Beispielzahlen aus dem klarheizen-Rechner, Politik mit Quelle.",
        "teaser": "Warum die Vorlauftemperatur mehr zählt als das Baujahr.",
        "lead": "Ob eine Wärmepumpe in deinen Altbau passt, hängt vor allem davon ab, wie warm das Heizwasser am kältesten Tag sein muss. Die EU prüft Wärmepumpen bei 35 °C und bei 55 °C Vorlauf. Je näher dein Haus an 35 °C kommt, desto weniger Strom braucht sie.",
        "body": """
<h2 id="vorlauf" data-toc="Vorlauftemperatur">Die Vorlauftemperatur entscheidet</h2>
<p>Eine Wärmepumpe holt Wärme aus Luft oder Erdreich und hebt sie auf die Temperatur, die deine Heizkörper brauchen. Je höher sie heben muss, desto mehr Strom kostet jede kWh Wärme. Ein Haus von 1960 mit großen Heizkörpern kann deshalb besser passen als eines von 1995 mit knapp ausgelegten.</p>
<p>Die EU-Verordnung 811/2013 prüft Wärmepumpen bei zwei Vorlauftemperaturen: 35 °C für Fußbodenheizung und sehr große Heizkörper, 55 °C für normale Heizkörper. Je höher der Vorlauf, desto kleiner die Jahresarbeitszahl. Wie groß die Unterschiede in echten Häusern sind, zeigt der Feldtest des Fraunhofer ISE: Luft-Wasser-Wärmepumpen im Bestand kamen im Mittel auf eine Jahresarbeitszahl von 3,4, die Spanne reichte von 2,6 bis 4,9. Bei Erdwärme waren es im Mittel 4,3.</p>

<h2 id="test" data-toc="Test im Winter">So findest du deine Vorlauftemperatur heraus</h2>
<p>Das geht mit deiner jetzigen Öl- oder Gasheizung, am besten in einer kalten Woche:</p>
<ol class="rg-steps">
<li>Lies am Kessel die Heizkurve oder die aktuelle Vorlauftemperatur ab und notiere die Außentemperatur dazu.</li>
<li>Senk die Heizkurve in kleinen Schritten und warte nach jedem Schritt, bis sich die Räume eingependelt haben.</li>
<li>Dreh dabei alle Thermostatventile ganz auf. Wird ein Raum nicht mehr warm, hast du deine Grenze gefunden und weißt, welcher Heizkörper sie setzt.</li>
</ol>
<p>Bremst nur ein Raum, kann ein größerer Heizkörper dort den Vorlauf für das ganze Haus senken. Frag im Angebotsgespräch, mit welcher Vorlauftemperatur der Betrieb rechnet und ob er einzelne Heizkörper tauschen würde.</p>

<h2 id="beispiel" data-toc="Beispiel 30.000 kWh">Beispiel: Altbau mit 30.000 kWh Gas</h2>
<p>Ein älteres Haus mit Niedertemperaturkessel, 30.000 kWh Gas im Jahr, Warmwasser über die Heizung, Region 4. Nach klarheizen kommen davon 22.590 kWh als Wärme im Haus an, die Heizlast liegt bei 9,4 kW. Wie viel Strom eine Luft-Wasser-Wärmepumpe dafür braucht, hängt an der Vorlauftemperatur am kältesten Tag. klarheizen rechnet das für jede Stunde eines mittleren Jahres in Region 4, mit dem Kennfeld aus über 53.000 Prüfpunkten europäischer Wärmepumpen (Heat Pump KEYMARK). Geeicht ist es so, dass es im Mittel aller Regionen die 3,4 aus dem Feldtest trifft.</p>
<div class="rg-table"><table>
<caption>22.590 kWh Wärme im Jahr, Luft-Wasser-Wärmepumpe, Region 4</caption>
<thead><tr><th>Vorlauf bei −8,1 °C</th><th class="num">Jahresarbeitszahl</th><th class="num">Strom im Jahr</th><th class="num">Stromkosten</th></tr></thead>
<tbody>
<tr><td>35 °C</td><td class="num">4,5</td><td class="num">4.990 kWh</td><td class="num">1.560 €</td></tr>
<tr><td>45 °C</td><td class="num">3,9</td><td class="num">5.850 kWh</td><td class="num">1.820 €</td></tr>
<tr class="hl"><td>55 °C</td><td class="num">3,3</td><td class="num">6.810 kWh</td><td class="num">2.130 €</td></tr>
<tr><td>65 °C</td><td class="num">2,8</td><td class="num">7.940 kWh</td><td class="num">2.480 €</td></tr>
</tbody></table></div>
<p class="rg-note">Heizkurve gerade vom Vorlauf bei Normaußentemperatur auf 20 °C bei 20 °C Außenluft, wie in den Prüfpunkten der EN 14825. Warmwasser mit 47,1 °C wie im Feldtest. Strompreis 31,2 ct/kWh (Bundesnetzagentur, Wärmepumpenstrom, Stand 01.04.2026, Bruttogesamtpreis), ohne Wartung und Anschaffung. Zum Vergleich: Die 30.000 kWh Gas kosten bei 14,9 ct/kWh (BDEW, Neuverträge, 25.11.2026, Grundpreis anteilig enthalten) 4.470 € im Jahr. Das ist eine Beispielrechnung für ein Haus, keine Zusage für deins.</p>
<p>Zwischen 35 und 65 °C liegen im Beispiel rund 2.900 kWh Strom im Jahr. Mit Erdwärme und der Heizkurve aus dem Feldtest (rund 49 °C bei −8,1 °C) wären es 4.970 kWh.</p>

<h2 id="heizlast" data-toc="Heizleistung">Die Heizleistung ist oft kleiner als gedacht</h2>
<p>Die Heizleistung im Angebot sollte zum Haus passen, nicht zur Leistung des alten Kessels. Wie du die Heizlast aus deinem Öl- oder Gasverbrauch selbst nachrechnest, steht im Artikel <a href="/ratgeber/heizlast-berechnen/">Heizlast berechnen</a>. Liegt das Angebot deutlich darüber, frag, wie die Leistung bestimmt wurde. Eine zu große Wärmepumpe kostet in der Anschaffung mehr.</p>

<h2 id="eher-nicht" data-toc="Wann eher nicht">Wann eher nicht</h2>
<ul>
<li>Dein Haus wird auch nach dem Test unter 55 °C Vorlauf nicht warm, und Heizkörper tauschen oder dämmen kommt nicht in Frage.</li>
<li>Dein Haus wird teilweise mit Einzelöfen oder Nachtspeichern geheizt, und ein Heizwassernetz fehlt in diesen Räumen.</li>
</ul>
<p>Dann kann eine Öl- oder Gasheizung für dein Haus die bessere Wahl bleiben. Rechtlich ist das wieder möglich. Stand 08.12.2026: Das Gebäudemodernisierungsgesetz wurde am 28.07.2026 verkündet und gilt seit 29.07.2026. Die 65-%-Regel ist entfallen, neue Öl- und Gasheizungen sind im Bestand wieder erlaubt. Sie müssen aber steigende Anteile klimaneutraler Brennstoffe nutzen: ab 2029 mindestens 10 %, ab 2030 15 %, ab 2035 30 %, ab 2040 60 % (§ 43 GModG, Quelle unten). Was diese Brennstoffe kosten werden, weiß heute niemand, deshalb rechnet klarheizen sie nicht ein. Eine Quote für grünes Gas und grünes Heizöl bei den Lieferanten ist angekündigt, aber noch nicht beschlossen.</p>
""",
        "faq": [
            ("Muss ich vor der Wärmepumpe dämmen?",
             "Nicht unbedingt. Entscheidend ist, ob das Haus mit einer Vorlauftemperatur bis 55 °C warm wird. Dämmung senkt Heizlast und Vorlauf, manchmal reicht ein größerer Heizkörper in dem Raum, der zuerst kalt bleibt."),
            ("Brauche ich im Altbau eine Fußbodenheizung?",
             "Nein. Normale Heizkörper funktionieren, wenn sie groß genug für eine niedrige Vorlauftemperatur sind. Fußbodenheizung erlaubt besonders niedrige Temperaturen um 35 °C und damit weniger Strom, ist für eine Wärmepumpe aber keine Voraussetzung."),
            ("Welche Förderung gibt es für die Wärmepumpe im Altbau?",
             "Stand 13.12.2026 laut KfW (Programm 458): 30 % Grundförderung, dazu 16 % Klimageschwindigkeitsbonus, wenn du selbst im Haus wohnst und etwa eine Ölheizung oder eine mindestens 20 Jahre alte Gasheizung ersetzt, und bis zu 40 % Einkommensbonus. Zusammen höchstens 70 % von förderfähigen Kosten bis 28.000 € für die erste Wohneinheit, bei einem zu versteuernden Haushaltseinkommen bis 30.000 € (mit Kind unter 18 bis 40.000 €) höchstens 80 %. Für Anträge ab 01.02.2027 sinken Bonus und Höchstbetrag halbjährlich, zuerst auf 12 % und 27.250 €. Ein zusätzlicher Bonus für Wärmepumpen aus der EU ist angekündigt, aber noch nicht beschlossen."),
        ],
        "ask": ("Prüf dein Altbau-Angebot",
                "Trag deinen Öl- oder Gasverbrauch und die Werte aus dem Angebot ein. Die Ampel bewertet Heizleistung, Preis, Förderung und Vorlauftemperatur."),
        "quellen": [Q_EU811, Q_JAZ, Q_KEYMARK, Q_WPSMART, Q_DBU, Q_WW, Q_PVGIS, Q_BNETZA, Q_BDEW, Q_GMODG, Q_KFW458],
    },
    {
        "slug": "waermepumpe-stromverbrauch",
        "kat": "kosten", "zahl": "4.800 kWh", "zahl_text": "Strom im Jahr bei 20.000 kWh Gas",
        "geaendert": "2026-12-14",
        "kurz": "Stromverbrauch der Wärmepumpe",
        "title": "Wie viel Strom braucht eine Wärmepumpe? | klarheizen",
        "h1": "Wie viel Strom braucht eine Wärmepumpe im Einfamilienhaus?",
        "desc": "Wärme geteilt durch Jahresarbeitszahl: Bei 20.000 kWh Gas braucht eine Luft-Wasser-Wärmepumpe rund 4.800 kWh Strom im Jahr. Tabelle für Öl und Gas.",
        "datum": "2026-12-08",
        "meta": "Alle Zahlen aus dem klarheizen-Rechner, Annahmen jeweils dabei.",
        "teaser": "Vom Öl- oder Gasverbrauch zum Strom und zu den Kosten im Jahr.",
        "lead": "Der Strom einer Wärmepumpe ist die Wärme, die dein Haus braucht, geteilt durch die Jahresarbeitszahl. Wer bisher 20.000 kWh Gas verbraucht hat, landet mit einer Luft-Wasser-Wärmepumpe bei rund 4.800 kWh Strom im Jahr, mit Erdwärme bei rund 3.800 kWh (Annahmen unten).",
        "body": """
<h2 id="formel" data-toc="Die Rechnung">Die Rechnung in zwei Schritten</h2>
<p>Erst rechnest du aus, wie viel Wärme dein Haus bisher bekommen hat: Öl- oder Gasverbrauch mal Nutzungsgrad des Kessels. Bei einem Brennwertkessel sind das laut Feldtest der Deutschen Bundesstiftung Umwelt 86,6 % des Verbrauchs. Diese Wärme muss die Wärmepumpe künftig liefern, Warmwasser eingeschlossen.</p>
<p>Dann teilst du durch die Jahresarbeitszahl. Sie sagt, wie viel kWh Wärme die Wärmepumpe im Jahresmittel aus einer kWh Strom macht. Im Feldtest des Fraunhofer ISE lag sie bei Luft-Wasser-Wärmepumpen im Bestand im Mittel bei 3,4, bei Erdwärme bei 4,3. klarheizen rechnet sie Stunde für Stunde mit dem Wetter deiner Region und deiner Vorlauftemperatur und eicht das auf diesen Feldtest. Region 4 ist milder als der Durchschnitt. Mit dem Vorlauf aus dem Feldtest kommt eine Luft-Wasser-Wärmepumpe dort auf 3,64, Erdwärme auf 4,53.</p>
<div class="rg-calc">
<p>Beispiel: 20.000 kWh Gas, Brennwertkessel</p>
<p>20.000 kWh × 86,6 % = 17.320 kWh Wärme</p>
<p class="rg-result">17.320 kWh ÷ 3,64 = rund 4.760 kWh Strom (Luft-Wasser)</p>
<p>17.320 kWh ÷ 4,53 = rund 3.830 kWh Strom (Erdwärme)</p>
</div>

<h2 id="tabelle" data-toc="Tabelle Gas und Öl">Stromverbrauch nach bisherigem Öl- oder Gasverbrauch</h2>
<div class="rg-table"><table>
<caption>Gas, Verbrauch laut Rechnung</caption>
<thead><tr><th>Gas im Jahr</th><th class="num">Wärme</th><th class="num">Strom Luft-Wasser</th><th class="num">Strom Erdwärme</th></tr></thead>
<tbody>
<tr><td>12.000 kWh</td><td class="num">10.400 kWh</td><td class="num">2.900 kWh</td><td class="num">2.300 kWh</td></tr>
<tr><td>15.000 kWh</td><td class="num">13.000 kWh</td><td class="num">3.600 kWh</td><td class="num">2.900 kWh</td></tr>
<tr class="hl"><td>20.000 kWh</td><td class="num">17.300 kWh</td><td class="num">4.800 kWh</td><td class="num">3.800 kWh</td></tr>
<tr><td>25.000 kWh</td><td class="num">21.700 kWh</td><td class="num">5.900 kWh</td><td class="num">4.800 kWh</td></tr>
<tr><td>30.000 kWh</td><td class="num">26.000 kWh</td><td class="num">7.100 kWh</td><td class="num">5.700 kWh</td></tr>
</tbody></table></div>
<div class="rg-table"><table>
<caption>Öl, Verbrauch in Litern</caption>
<thead><tr><th>Öl im Jahr</th><th class="num">Wärme</th><th class="num">Strom Luft-Wasser</th><th class="num">Strom Erdwärme</th></tr></thead>
<tbody>
<tr><td>1.500 Liter</td><td class="num">13.800 kWh</td><td class="num">3.800 kWh</td><td class="num">3.100 kWh</td></tr>
<tr><td>2.000 Liter</td><td class="num">18.500 kWh</td><td class="num">5.100 kWh</td><td class="num">4.100 kWh</td></tr>
<tr><td>2.500 Liter</td><td class="num">23.100 kWh</td><td class="num">6.300 kWh</td><td class="num">5.100 kWh</td></tr>
<tr><td>3.000 Liter</td><td class="num">27.700 kWh</td><td class="num">7.600 kWh</td><td class="num">6.100 kWh</td></tr>
</tbody></table></div>
<p class="rg-note">Annahmen: Brennwertkessel, Warmwasser lief über die Heizung und läuft künftig über die Wärmepumpe, Region 4, Vorlauf wie im Fraunhofer-Feldtest (rund 49 °C bei −8,1 °C), Jahresarbeitszahl aus dem klarheizen-Kennfeld 3,64 (Luft-Wasser) und 4,53 (Erdwärme). Öl: 10 kWh je Liter (Heizwert), umgerechnet auf den Brennwert mit 0,938 (KfW). Werte auf 100 kWh gerundet.</p>

<h2 id="kosten" data-toc="Kosten im Jahr">Was der Strom im Jahr kostet</h2>
<p>Haushalte zahlten für Wärmepumpenstrom laut Bundesnetzagentur zum 01.04.2026 im Durchschnitt 31,16 ct/kWh, mit getrenntem Zähler 25,99 ct/kWh. Für das Beispielhaus mit 20.000 kWh Gas:</p>
<div class="rg-table"><table>
<caption>20.000 kWh Gas bisher, Gesamtpreise je kWh</caption>
<thead><tr><th>Heizung</th><th class="num">Verbrauch</th><th class="num">Kosten im Jahr</th></tr></thead>
<tbody>
<tr><td>Gas bisher, 14,9 ct/kWh</td><td class="num">20.000 kWh</td><td class="num">2.980 €</td></tr>
<tr class="hl"><td>Luft-Wasser, 31,2 ct/kWh</td><td class="num">4.763 kWh</td><td class="num">1.490 €</td></tr>
<tr><td>Luft-Wasser, getrennter Zähler 25,99 ct/kWh</td><td class="num">4.763 kWh</td><td class="num">1.240 €</td></tr>
<tr><td>Erdwärme, 31,2 ct/kWh</td><td class="num">3.825 kWh</td><td class="num">1.190 €</td></tr>
</tbody></table></div>
<p class="rg-note">Gaspreis: BDEW, Neuverträge für ein Einfamilienhaus mit 20.000 kWh, 25.11.2026. Der Gaspreis enthält den Grundpreis anteilig, die Strompreise sind Bruttogesamtpreise der Bundesnetzagentur. Ohne Wartung, Schornsteinfeger und Anschaffung. Das ist eine Beispielrechnung, keine Zusage für dein Haus. Für Öl rechnest du mit deinem Preis aus der letzten Rechnung: Bei 2.000 Litern macht jeder Euro je 100 Liter 20 € im Jahr aus.</p>

<h2 id="winter" data-toc="Strom im Winter">Fast die Hälfte im Dezember, Januar und Februar</h2>
<p>Die Wärmepumpe braucht den Strom dann, wenn geheizt wird. Im Beispielhaus fallen nach den Gradstunden von Region 4 rund 48 % der Jahreswärme in diese drei Monate. Im Januar sind es rund 820 kWh Strom, im Juli rund 60 kWh, fast nur für Warmwasser. Diese Monatswerte sind mit derselben Jahresarbeitszahl gerechnet. Im Winter arbeitet eine Luft-Wasser-Wärmepumpe schlechter als im Jahresmittel, der Winteranteil am Strom liegt deshalb eher noch etwas höher.</p>

<h2 id="hoeher" data-toc="Was ihn erhöht">Was den Stromverbrauch nach oben treibt</h2>
<ul>
<li><strong>Hohe Vorlauftemperatur.</strong> Je wärmer das Heizwasser sein muss, desto kleiner die Jahresarbeitszahl. Im Fraunhofer-Feldtest reichte sie bei Luft-Wasser von 2,6 bis 4,9. Bei 20.000 kWh Gas sind das zwischen 6.660 und 3.530 kWh Strom. Im Rechner spart ein Vorlauf von 35 statt 55 °C im Beispielhaus rund 1.370 kWh Strom im Jahr. Mehr dazu im Artikel <a href="/ratgeber/waermepumpe-altbau/">Wärmepumpe im Altbau</a>.</li>
<li><strong>Heizstab.</strong> Springt der elektrische Heizstab ein, macht er aus einer kWh Strom nur eine kWh Wärme. Bei einer zu knapp ausgelegten Wärmepumpe passiert das an kalten Tagen öfter.</li>
<li><strong>Warmwasser mit hoher Temperatur.</strong> Wer den Speicher dauerhaft sehr heiß hält, senkt die Jahresarbeitszahl.</li>
</ul>
<p>Diese Rechnung trifft dein Haus nicht, wenn sich seit der Öl- oder Gasabrechnung viel geändert hat, etwa durch Dämmung, neue Fenster oder mehr Bewohner. Und die Jahresarbeitszahl ist aus Prüfstandswerten gerechnet und auf den Mittelwert des Feldtests geeicht. An deinem Haus hat sie niemand gemessen. An einzelnen Häusern hat klarheizen den Strom der Wärmepumpe noch nicht geprüft.</p>
""",
        "faq": [
            ("Lohnt sich ein eigener Zähler für die Wärmepumpe?",
             "Im Beispiel mit 4.763 kWh Strom macht der Preisunterschied laut Bundesnetzagentur (31,16 zu 25,99 ct/kWh) rund 250 € im Jahr aus. Ob der Grundpreis des zweiten Zählers in diesen Durchschnittspreisen steckt, sagt der Bericht nicht. Dazu kommen die Kosten für den Zählerplatz. Frag deinen Netzbetreiber und Stromanbieter nach Grundpreis und Zählerplatz."),
            ("Wie viel Strom braucht eine Wärmepumpe pro Tag?",
             "Das schwankt stark mit dem Wetter. Im Beispielhaus mit 20.000 kWh Gas sind es im Januar rund 820 kWh Strom im Monat, also um 26 kWh am Tag, im Juli rund 60 kWh im Monat, also um 2 kWh am Tag."),
            ("Ist der Strom aus dem Rechner eine Garantie?",
             "Nein. Die Rechnung ist auf den Mittelwert aus dem Feldtest des Fraunhofer ISE geeicht. Wie gut deine Wärmepumpe tatsächlich läuft, hängt an Vorlauftemperatur, Einstellung und Auslegung."),
        ],
        "ask": ("Rechne mit deinem eigenen Verbrauch",
                "Der Rechner nimmt deinen Öl- oder Gasverbrauch, deine Postleitzahl und deinen Strompreis und zeigt Strom und Kosten der Wärmepumpe im Jahr."),
        "quellen": [Q_DBU, Q_JAZ, Q_KEYMARK, Q_WPSMART, Q_KFW_OEL, Q_WW, Q_PVGIS, Q_BNETZA, Q_BDEW],
    },
    {
        "slug": "waermepumpe-angebot-pruefen",
        "geaendert": "2026-12-22",
        "kat": "angebot", "zahl": "34.898 €", "zahl_text": "Median aus 160 Angeboten",
        "kurz": "Wärmepumpen-Angebot prüfen",
        "title": "Wärmepumpe: Angebot prüfen in vier Punkten | klarheizen",
        "h1": "Wärmepumpe: Angebot prüfen, bevor du unterschreibst",
        "desc": "Wärmepumpen-Angebot prüfen: Heizleistung, Preis je kW, Förderung und Vorlauftemperatur. Mit Zahlen aus 160 Angeboten und einem Beispiel für Öl und Gas.",
        "datum": "2026-12-15",
        "meta": "Beispielzahlen aus dem klarheizen-Rechner, Preise und Förderung mit Quelle.",
        "teaser": "Heizleistung, Preis, Förderung und Vorlauf: vier Punkte, an denen du ein Angebot misst.",
        "lead": "Ein Wärmepumpen-Angebot prüfst du an vier Punkten: Passt die Heizleistung zu deinem Haus, liegt der Preis je kW im üblichen Rahmen, ist die Förderung richtig angesetzt, und mit welcher Vorlauftemperatur rechnet der Betrieb? Für die ersten drei reichen deine Öl- oder Gasrechnung und das Angebot selbst.",
        "body": """
<p>Die Verbraucherzentrale Rheinland-Pfalz hat 160 Angebote für Luft-Wasser-Wärmepumpen aus der Zeit von September 2025 bis April 2026 ausgewertet. Das günstigste kostete 21.099 €, das teuerste 54.168 €, der Median lag bei 34.898 €. Bei solchen Unterschieden lohnt es sich, ein Angebot nachzurechnen, bevor du es unterschreibst.</p>

<h2 id="heizleistung" data-toc="1. Heizleistung">Angebot prüfen, Punkt 1: die Heizleistung</h2>
<p>Die Wärmepumpe muss am kältesten Tag so viel leisten, wie dein Haus dann verliert. Diese Heizlast kannst du aus deinem bisherigen Öl- oder Gasverbrauch nachrechnen, wie im Artikel <a href="/ratgeber/heizlast-berechnen/">Heizlast berechnen</a> beschrieben. Bei 20.000 kWh Gas im Jahr kommt klarheizen auf 7,1 kW.</p>
<p>Ganz genau ist diese Gegenrechnung nicht. An Messdaten aus 42 Haus-Jahren lag sie bei der Hälfte höchstens 10,8 % neben der Messung. Dazu rechnen Fachbetriebe nach DIN/TS 12831-1 oft mit einer bis zu 4 Grad kälteren Normaußentemperatur. Daraus ergibt sich für das Beispielhaus ein Bereich:</p>
<div class="rg-table"><table>
<caption>20.000 kWh Gas, Heizlast nach klarheizen 7,1 kW</caption>
<thead><tr><th>Heizleistung im Angebot</th><th>Ampel</th><th>Was das heißt</th></tr></thead>
<tbody>
<tr class="hl"><td>6,4 bis 9,3 kW</td><td>grün</td><td>passt zur Gegenrechnung</td></tr>
<tr><td>4,8 bis 6,4 kW oder 9,3 bis 15,0 kW</td><td>gelb</td><td>nachfragen, wie die Leistung bestimmt wurde</td></tr>
<tr><td>unter 4,8 kW oder über 15,0 kW</td><td>rot</td><td>weiter weg, als die Gegenrechnung je danebenlag</td></tr>
</tbody></table></div>
<p class="rg-note">""" + BEISPIEL + """ Grenzen aus der klarheizen-Prüfung an FeBOp-Messdaten (ISFH) und bis zu 4 Grad kälterer Normaußentemperatur.</p>
<p>Eine etwas zu kleine Wärmepumpe ist weniger schlimm, als viele denken. Hätte das Beispielhaus nur 6 kW, müsste der Heizstab in einem mittleren Jahr rund 70 kWh Wärme zuheizen. Das kostet nach klarheizen rund 16 € Strom mehr als mit der Wärmepumpe. Eine deutlich zu große Wärmepumpe kostet dagegen schon beim Kauf mehr.</p>

<h2 id="preis" data-toc="2. Preis je kW">Punkt 2: der Preis je kW</h2>
<p>Teil den Gesamtpreis vor Förderung durch die Heizleistung. Bei den 156 Angeboten der Verbraucherzentrale mit Leistungsangabe lag der Preis je kW zwischen 2.248 € und 8.498 €, im Median bei 4.098 €. Kleine Wärmepumpen sind je kW teurer, weil Montage, Fundament und Elektrik ungefähr gleich viel kosten:</p>
<div class="rg-table"><table>
<caption>Übliche Preise je kW, Luft-Wasser-Wärmepumpen</caption>
<thead><tr><th>Heizleistung</th><th class="num">meist je kW</th></tr></thead>
<tbody>
<tr><td>etwa 4 bis 7 kW</td><td class="num">5.000 bis 8.500 €</td></tr>
<tr><td>etwa 8 bis 12 kW</td><td class="num">3.000 bis 5.000 €</td></tr>
<tr><td>ab etwa 12 kW</td><td class="num">2.300 bis 3.500 €</td></tr>
</tbody></table></div>
<p class="rg-note">Verbraucherzentrale Rheinland-Pfalz, Stand 07/2026, S. 6. Für Erdwärme gibt es keine vergleichbare Auswertung, die Preis-Ampel bleibt dort grau.</p>
<p>Ein Angebot über 8 kW für 36.000 € kommt auf 4.500 € je kW. Das liegt im üblichen Rahmen für diese Größe, die Ampel steht auf grün. Ein sehr günstiger Preis ist aber kein gutes Zeichen, wenn Leistungen fehlen. Darum geht es im nächsten Abschnitt.</p>

<h2 id="vollstaendig" data-toc="Was oft fehlt">Was in vielen Angeboten fehlt</h2>
<p>Zwei Angebote kannst du nur vergleichen, wenn sie dasselbe enthalten. Bei der Verbraucherzentrale war das oft nicht so:</p>
<ul>
<li>Der hydraulische Abgleich stand in 86 % der Angebote, die Elektroinstallation in 80 %, das Fundament in 68 %.</li>
<li>Montage und Lohn waren nur in 49 % ausgewiesen, ein Heizkörpertausch in 23 %.</li>
<li>Der Umbau des Zählerschranks war in 73 Angeboten ausdrücklich nicht enthalten und in 37 unklar.</li>
<li>Welches Zählerkonzept gilt, also ob die Wärmepumpe einen eigenen Zähler bekommt, ging nur aus 16 von 160 Angeboten hervor.</li>
<li>Wartungskosten standen nur in 22 Angeboten, im Mittel rund 360 € je Wartung.</li>
<li>Bei etwa einem Drittel der Angebote mit Zahlungsbedingungen sollte bei Auftrag eine Anzahlung von 12 bis 85 % fließen.</li>
</ul>
<p>Was im Angebot fehlt oder als „bauseits“ markiert ist, zahlst du später extra oder machst es selbst. Frag nach und lass es schriftlich ergänzen.</p>

<h2 id="foerderung" data-toc="3. Förderung">Punkt 3: Ist die Förderung richtig angesetzt?</h2>
<p>Viele Angebote rechnen den Zuschuss der KfW schon ein. Prüf, ob der Betrag stimmt. Stand 15.12.2026 gilt laut KfW (Programm 458): 30 % Grundförderung für alle. Wohnst du selbst im Haus, kommen 16 % Klimageschwindigkeitsbonus dazu, wenn du etwa eine Ölheizung oder eine mindestens 20 Jahre alte Gasheizung ersetzt, und ein Einkommensbonus von 10 bis 40 % bei einem zu versteuernden Haushaltseinkommen bis 50.000 €. Zusammen gibt es höchstens 70 %, bis 30.000 € Einkommen (mit Kind unter 18 bis 40.000 €) höchstens 80 %. Gefördert werden Kosten bis 28.000 € für die erste Wohneinheit.</p>
<div class="rg-calc">
<p>Beispiel: Angebot 36.000 €, selbst bewohnt, Gasheizung älter als 20 Jahre, Einkommen über 50.000 €</p>
<p>30 % Grundförderung + 16 % Klimageschwindigkeitsbonus = 46 %</p>
<p class="rg-result">46 % von 28.000 € = 12.880 € Zuschuss</p>
<p>Antrag ab 01.02.2027: 42 % von 27.250 € = 11.445 € Zuschuss</p>
</div>
<p>Steht im Angebot deutlich mehr, ist entweder die Höchstgrenze vergessen oder ein Bonus angesetzt, der dir nicht zusteht. Wichtig für den Vertrag: Der Antrag muss vor Beginn der Arbeiten gestellt werden, und der Vertrag braucht eine aufschiebende oder auflösende Bedingung, die an die Förderzusage geknüpft ist. Nachträglich lässt sich das nicht ergänzen. Geplant ist außerdem ein Wertschöpfungsbonus: Wärmepumpen aus der EU sollen die 30 % Grundförderung behalten, bei anderen könnte sie auf 15 % sinken. Die KfW nennt als Termin das erste Quartal 2027, der Entwurf des Bundeswirtschaftsministeriums vom 18.11.2026 den 01.07.2027. Beschlossen ist das noch nicht (Stand 22.12.2026).</p>

<h2 id="vorlauf" data-toc="4. Vorlauftemperatur">Punkt 4: die Vorlauftemperatur im Angebot</h2>
<p>Frag, mit welcher Vorlauftemperatur der Betrieb am kältesten Tag rechnet, und lass sie dir ins Angebot schreiben. Die EU prüft Wärmepumpen bei 35 °C und bei 55 °C. Bis 35 °C zeigt die Ampel grün, bis 55 °C gelb, darüber rot. Je höher der Vorlauf, desto mehr Strom braucht die Wärmepumpe für dieselbe Wärme. Wie viel das ausmacht und wie du deinen Vorlauf mit der jetzigen Öl- oder Gasheizung testest, steht im Artikel <a href="/ratgeber/waermepumpe-altbau/">Wärmepumpe im Altbau</a>.</p>

<h2 id="fragen" data-toc="Fragen an den Betrieb">Fragen, die du dem Betrieb stellen kannst</h2>
<ul>
<li>Wie haben Sie die Heizleistung bestimmt, und mit welcher Normaußentemperatur?</li>
<li>Mit welcher Vorlauftemperatur rechnen Sie, und müssen dafür Heizkörper getauscht werden?</li>
<li>Sind hydraulischer Abgleich, Fundament, Elektrik und Zählerschrank enthalten?</li>
<li>Bekommt die Wärmepumpe einen eigenen Zähler?</li>
<li>Was kostet die Wartung im Jahr?</li>
<li>Steht die Förderbedingung im Vertrag, und wer stellt den Antrag?</li>
</ul>
<p>Die Ampel im Rechner prüft die vier Punkte kostenlos. klarheizen Pro soll daraus einen Angebots-Check als Bericht machen, mit Empfehlung der passenden Heizleistung (89 € einmalig, noch nicht bestellbar).</p>
""",
        "faq": [
            ("Was kostet eine Luft-Wasser-Wärmepumpe im Einfamilienhaus?",
             "In der Auswertung der Verbraucherzentrale Rheinland-Pfalz (160 Angebote, September 2025 bis April 2026) lag der Gesamtpreis vor Förderung im Median bei 34.898 €, zwischen 21.099 € und 54.168 €. Was enthalten war, unterschied sich stark."),
            ("Wie viele Angebote sollte ich einholen?",
             "Mehr als eins, damit du vergleichen kannst. Die Verbraucherzentrale rät, Angebote umfassend zu vergleichen, weil die Preise weit auseinanderliegen. Achte darauf, dass alle dieselben Leistungen enthalten."),
            ("Ersetzt die Ampel eine Heizlastberechnung?",
             "Nein. Der Fachbetrieb rechnet raumweise nach DIN/TS 12831-1. Die Ampel ist deine Gegenrechnung aus dem Öl- oder Gasverbrauch und zeigt, ob das Angebot dazu passt oder wo du nachfragen solltest."),
        ],
        "ask": ("Leg dein Angebot neben die Ampel",
                "Trag deinen Öl- oder Gasverbrauch und die Werte aus dem Angebot ein. Die Ampel bewertet Heizleistung, Preis, Förderung und Vorlauftemperatur."),
        "quellen": [Q_VZRLP, Q_KFW458_1512, Q_WSB, Q_FEBOP, Q_DBU, Q_WW, Q_PVGIS, Q_EU811],
    },
    {
        "slug": "luft-wasser-oder-erdwaerme",
        "kat": "kosten", "zahl": "290 €", "zahl_text": "weniger Stromkosten im Jahr mit Erdwärme",
        "kurz": "Luft-Wasser oder Erdwärme",
        "title": "Luft-Wasser-Wärmepumpe oder Erdwärme? | klarheizen",
        "h1": "Luft-Wasser-Wärmepumpe oder Erdwärme: Was rechnet sich?",
        "desc": "Luft-Wasser-Wärmepumpe oder Erdwärme? Wie viel Strom Erdwärme spart, was die Bohrung kostet und was die KfW zahlt. Mit Tabelle für Öl und Gas.",
        "datum": "2026-12-22",
        "meta": "Strom und Kosten aus dem klarheizen-Rechner, Preise und Förderung mit Quelle.",
        "teaser": "Was Erdwärme beim Strom spart und was die Bohrung dagegen kostet.",
        "lead": "Erdwärme braucht weniger Strom, eine Luft-Wasser-Wärmepumpe kostet weniger in der Anschaffung. Wer bisher 20.000 kWh Gas verbraucht hat, spart mit Erdwärme gegenüber Luft-Wasser rund 290 € Stromkosten im Jahr (Annahmen unten). Die Bohrung kostet in zwei Beispielrechnungen 13.525 € und 16.000 €.",
        "body": """
<h2 id="unterschied" data-toc="Der Unterschied">Luft-Wasser oder Erdwärme: der Unterschied liegt im Winter</h2>
<p>Beide Wärmepumpen heizen dasselbe Wasser für dieselben Heizkörper. Sie holen die Wärme nur woanders her. Außenluft ist ausgerechnet dann am kältesten, wenn dein Haus am meisten Wärme braucht. Im Erdreich maß das Fraunhofer ISE bei Bestandsanlagen im Mittel 4,8 °C an der Wärmequelle. So viel Wärme wird im Beispielhaus aus einer kWh Strom:</p>
<div class="rg-table"><table>
<caption>kWh Wärme je kWh Strom beim Heizen, Region 4, Vorlauf wie im Feldtest</caption>
<thead><tr><th>Draußen</th><th class="num">Luft-Wasser</th><th class="num">Erdwärme</th></tr></thead>
<tbody>
<tr><td>−5 °C</td><td class="num">2,3</td><td class="num">3,6</td></tr>
<tr><td>0 °C</td><td class="num">3,0</td><td class="num">4,1</td></tr>
<tr><td>7 °C</td><td class="num">4,4</td><td class="num">5,0</td></tr>
<tr><td>12 °C</td><td class="num">6,1</td><td class="num">5,8</td></tr>
</tbody></table></div>
<p class="rg-note">Kennfeld aus Prüfwerten europäischer Wärmepumpen, geeicht auf den Feldtest des Fraunhofer ISE. klarheizen rechnet bei Erdwärme das ganze Jahr mit 4,8 °C. In echten Anlagen schwankt die Temperatur im Boden.</p>
<p>An milden Tagen holt Luft-Wasser auf und liegt bei 12 °C sogar knapp vorn. Über das ganze Jahr gewinnt Erdwärme: Im Feldtest des Fraunhofer ISE kamen Luft-Wasser-Wärmepumpen im Bestand im Mittel auf eine Jahresarbeitszahl von 3,4, Erdwärme auf 4,3. Die Spannen überlappen sich allerdings. Die besten Luft-Wasser-Anlagen erreichten 4,9, die schwächsten mit Erdwärme 3,6.</p>

<h2 id="ersparnis" data-toc="Strom im Jahr">Wie viel Strom Erdwärme im Jahr spart</h2>
<div class="rg-table"><table>
<caption>Stromkosten im Jahr nach bisherigem Öl- oder Gasverbrauch, 31,2 ct/kWh</caption>
<thead><tr><th>Bisher im Jahr</th><th class="num">Unterschied</th><th class="num">in 15 Jahren</th><th class="num">Luft-Wasser</th><th class="num">Erdwärme</th></tr></thead>
<tbody>
<tr><td>15.000 kWh Gas</td><td class="num">220 €</td><td class="num">3.200 €</td><td class="num">1.120 €</td><td class="num">900 €</td></tr>
<tr class="hl"><td>20.000 kWh Gas</td><td class="num">290 €</td><td class="num">4.400 €</td><td class="num">1.490 €</td><td class="num">1.190 €</td></tr>
<tr><td>25.000 kWh Gas</td><td class="num">370 €</td><td class="num">5.500 €</td><td class="num">1.860 €</td><td class="num">1.490 €</td></tr>
<tr><td>30.000 kWh Gas</td><td class="num">450 €</td><td class="num">6.700 €</td><td class="num">2.220 €</td><td class="num">1.780 €</td></tr>
<tr><td>2.000 Liter Öl</td><td class="num">310 €</td><td class="num">4.700 €</td><td class="num">1.580 €</td><td class="num">1.270 €</td></tr>
<tr><td>3.000 Liter Öl</td><td class="num">480 €</td><td class="num">7.100 €</td><td class="num">2.370 €</td><td class="num">1.890 €</td></tr>
</tbody></table></div>
<p class="rg-note">""" + BEISPIEL + """ Vorlauf wie im Fraunhofer-Feldtest, rund 49 °C bei −8,1 °C. Strompreis: Bundesnetzagentur, Durchschnitt für Wärmepumpenstrom zum 01.04.2026. 15 Jahre mit Preisen von heute, ohne Wartung. Unterschiede aus ungerundeten Werten. Das ist eine Beispielrechnung, keine Zusage für dein Haus.</p>
<p>Drei Dinge verschieben den Unterschied:</p>
<ul>
<li>In kalten Regionen ist er größer. Bei 20.000 kWh Gas sind es in München und Oberbayern (Region 8) rund 430 € im Jahr statt 290 €.</li>
<li>Ein niedriger Vorlauf macht ihn kleiner. Reichen dem Beispielhaus 35 °C, bleiben rund 230 € im Jahr, bei 55 °C sind es rund 330 €. Wie du deinen Vorlauf testest, steht im Artikel <a href="/ratgeber/waermepumpe-altbau/">Wärmepumpe im Altbau</a>.</li>
<li>Billigerer Strom macht ihn ebenfalls kleiner. Mit getrenntem Zähler und 26 ct/kWh sind es rund 240 € im Jahr.</li>
</ul>

<h2 id="kosten" data-toc="Kosten der Bohrung">Was Erdwärme in der Anschaffung mehr kostet</h2>
<p>Für Luft-Wasser gibt es eine Auswertung echter Angebote, sie steht im Artikel <a href="/ratgeber/waermepumpe-angebot-pruefen/">Wärmepumpen-Angebot prüfen</a>. Für Erdwärme hat klarheizen nichts Vergleichbares gefunden, nur Beispielrechnungen. co2online setzt für ein Einfamilienhaus mit 130 m² insgesamt 46.500 € an, davon 16.000 € für die Bohrung. Prognos hat im April 2026 beide Arten für dasselbe Haus gerechnet:</p>
<div class="rg-table"><table>
<caption>Anschaffung laut Prognos, vor Förderung</caption>
<thead><tr><th></th><th class="num">Luft-Wasser</th><th class="num">Erdwärme</th></tr></thead>
<tbody>
<tr><td>Wärmepumpe</td><td class="num">33.018 €</td><td class="num">30.480 €</td></tr>
<tr><td>Erdsonden</td><td class="num">keine</td><td class="num">13.525 €</td></tr>
<tr class="hl"><td>Gesamt mit Umfeldmaßnahmen</td><td class="num">41.556 €</td><td class="num">52.543 €</td></tr>
</tbody></table></div>
<p class="rg-note">Einfamilienhaus, 150 m², unsaniert, 11,3 kW. Stand 17.04.2026.</p>
<p>Erdwärme kostet hier also 10.987 € mehr. Ein Haus dieser Größe hat nach klarheizen bisher etwa 30.000 kWh Gas im Jahr gebraucht (10,9 kW Heizlast).</p>
<div class="rg-calc">
<p>Mehrpreis Erdwärme: 52.543 € − 41.556 € = 10.987 €</p>
<p>Weniger Stromkosten bei 30.000 kWh Gas: 446 € im Jahr</p>
<p class="rg-result">10.987 € ÷ 446 € = rund 25 Jahre</p>
</div>
<p>So lange dauert es bei Strompreisen von heute, bis der Mehrpreis über den Strom wieder drin ist. Prognos selbst kommt zu einem anderen Ergebnis: Dort ist Erdwärme im Einfamilienhaus über 20 Jahre etwa 8 % günstiger als Luft-Wasser. Die Kurzanalyse verteilt die Anschaffung auf die Lebensdauer und setzt für die Sonden 50 Jahre an, für die Wärmepumpen 18 bis 20. Wenn die nächste Wärmepumpe dieselbe Sonde weiter nutzt, ist das ein echter Vorteil. Beauftragt haben die Analyse Verbände der Geothermie- und Wärmepumpenbranche, und sie rechnet noch mit einem Förderbonus für Erdwärme, den es nicht mehr gibt.</p>

<h2 id="foerderung" data-toc="Förderung">Förderung: kein Extra mehr für Erdwärme</h2>
<p>Bis Juli 2026 gab es für Wärmepumpen mit Erdwärme einen Effizienzbonus von 5 %. Er ist zum 21.07.2026 entfallen. Stand 22.12.2026 zahlt die KfW für beide Arten dieselben Sätze, und zwar auf höchstens 28.000 € Kosten für die erste Wohneinheit. Die Bohrung ist förderfähig, passt aber oft nicht mehr unter diese Grenze:</p>
<div class="rg-calc">
<p>Beispiel: selbst bewohnt, Öl- oder mindestens 20 Jahre alte Gasheizung, Einkommen über 50.000 €</p>
<p>Luft-Wasser für 41.556 €: 46 % von 28.000 € = 12.880 € Zuschuss</p>
<p>Erdwärme für 52.543 €: 46 % von 28.000 € = 12.880 € Zuschuss</p>
<p class="rg-result">Der Mehrpreis von 10.987 € bleibt ganz bei dir</p>
</div>
<p>Für Anträge ab 01.02.2027 sinkt der Zuschuss in beiden Fällen auf 11.445 € (42 % von 27.250 €). Geplant ist außerdem ein Wertschöpfungsbonus, der sich danach richtet, wo die Wärmepumpe hergestellt wurde. Wärmepumpen ohne diesen Bonus bekämen dann nur noch 15 % statt 30 % Grundförderung. Die KfW nennt als Termin das erste Quartal 2027, der Entwurf des Bundeswirtschaftsministeriums vom 18.11.2026 den 01.07.2027. Beschlossen ist das noch nicht.</p>

<h2 id="platz" data-toc="Platz und Genehmigung">Passt Erdwärme auf dein Grundstück?</h2>
<p>Die Verbraucherzentrale nennt als grobe Orientierung 20 Meter Sonde oder 40 m² Kollektor je kW Heizleistung. Für das Beispielhaus mit 7,1 kW wären das rund 140 Meter Bohrung, verteilt auf eine oder mehrere Sonden, oder rund 280 m² Garten für Rohre in bis zu 2 Metern Tiefe. Ein Kollektor kostet laut co2online deutlich weniger als eine Sonde. Deine eigene Heizlast rechnest du mit dem Artikel <a href="/ratgeber/heizlast-berechnen/">Heizlast berechnen</a> aus dem Verbrauch nach.</p>
<p>Eine Bohrung muss genehmigt werden und ist nicht überall erlaubt. In einem Wasserschutzgebiet kann die Behörde ablehnen. Frag deshalb zuerst bei der Wasserbehörde deines Landkreises oder deiner Stadt nach, bevor du Angebote einholst. An der Länge der Sonde zu sparen, davon rät die Verbraucherzentrale ab: Der Boden kühlt sonst aus, und nachträglich zu erweitern ist deutlich teurer.</p>
<p>Eine Luft-Wasser-Wärmepumpe lässt sich fast überall aufstellen. Dafür hat sie einen Ventilator, den man hört. Den Platz dafür solltest du mit Blick auf Schlafzimmer und Nachbarn aussuchen.</p>

<h2 id="entscheidung" data-toc="Was für wen passt">Wann Erdwärme passt und wann Luft-Wasser</h2>
<p>Für Erdwärme spricht ein hoher Öl- oder Gasverbrauch, eine kalte Region und ein Vorlauf, der sich nicht weit senken lässt. Dann ist der Unterschied beim Strom am größten. Auch wer lange im Haus bleiben will oder keine Stelle hat, an der das Außengerät niemanden stört, sollte sich ein Angebot für die Bohrung holen.</p>
<p>Bei kleinem Verbrauch wird es schwer. Mit bisher 15.000 kWh Gas kommen in 15 Jahren rund 3.200 € weniger Stromkosten zusammen. Damit ist keine der beiden Bohrungen aus den Beispielen bezahlt. Hier ist Luft-Wasser nach dieser Rechnung die günstigere Wahl.</p>
<p>Lass dir im Zweifel beides anbieten und setz den echten Mehrpreis in die Rechnung oben ein.</p>
""",
        "faq": [
            ("Ist Erdwärme immer sparsamer als Luft-Wasser?",
             "Im Mittel ja, im Einzelfall nicht. Im Feldtest des Fraunhofer ISE reichte die Jahresarbeitszahl bei Luft-Wasser von 2,6 bis 4,9 und bei Erdwärme von 3,6 bis 5,4. Eine gut eingestellte Luft-Wasser-Wärmepumpe mit niedrigem Vorlauf kann also weniger Strom brauchen als eine schlecht ausgelegte mit Erdwärme."),
            ("Wird die Bohrung für Erdwärme gefördert?",
             "Ja. Stand 22.12.2026 zählen Erdsondenbohrungen, Probebohrungen und Erdkollektoren laut KfW zu den förderfähigen Kosten. Zusammen mit der Wärmepumpe gilt aber die Höchstgrenze von 28.000 € für die erste Wohneinheit. Kostet die Anlage mehr, erhöht die Bohrung den Zuschuss nicht."),
            ("Brauche ich für einen Erdkollektor eine Genehmigung?",
             "Laut co2online reicht für Kollektoren und Erdwärmekörbe in der Regel eine Anzeige bei der Behörde, eine Bohrung braucht dagegen eine Genehmigung. Frag früh nach, die Regeln hängen vom Ort ab."),
        ],
        "ask": ("Rechne beide für dein Haus",
                "Trag deinen Öl- oder Gasverbrauch und deine Postleitzahl ein und schalte zwischen Luft-Wasser und Erdwärme um. Der Rechner zeigt Strom und Kosten im Jahr."),
        "quellen": [Q_JAZ, Q_KEYMARK, Q_WPSMART, Q_PROGNOS, Q_CO2ONLINE_ERD, Q_VZ_ARTEN, Q_KFW458_2212, Q_BEG_REFORM, Q_WSB, Q_BNETZA, Q_DBU, Q_KFW_OEL, Q_WW, Q_PVGIS],
    },
    {
        "slug": "heizkosten-waermepumpe-oel-gas",
        "kat": "kosten", "zahl": "1.490 €", "zahl_text": "Heizkosten im Jahr statt rund 2.900 € mit Öl oder Gas",
        "kurz": "Heizkosten im Vergleich",
        "title": "Heizkosten im Vergleich: Wärmepumpe, Öl, Gas | klarheizen",
        "h1": "Heizkosten im Vergleich: Wärmepumpe gegen Öl und Gas",
        "desc": "Heizkosten im Vergleich: Was Wärmepumpe, Öl und Gas im selben Haus kosten, ab welchem Strompreis es kippt und was der CO₂-Preis 2027 ausmacht.",
        "datum": "2026-12-29",
        "meta": "Heizkosten aus dem klarheizen-Rechner, Preise und Politik mit Quelle.",
        "teaser": "Was dasselbe Haus mit Wärmepumpe, Öl und Gas kostet und bei welchem Strompreis es kippt.",
        "lead": "Ein Haus, das bisher 20.000 kWh Gas im Jahr verbraucht, kostet mit einer Luft-Wasser-Wärmepumpe rund 1.490 € Strom im Jahr. Mit Gas sind es bei einem neuen Vertrag 2.900 €, mit Öl 2.920 € (Preise vom Dezember 2026, Annahmen unten). Die Anschaffung ist da noch nicht drin. Rechnet man sie zu einem üblichen Angebotspreis mit, liegen alle drei nach 15 Jahren fast gleichauf.",
        "body": """
<h2 id="vergleich" data-toc="Heizkosten im Jahr">Heizkosten im Jahr: dasselbe Haus, drei Heizungen</h2>
<p>Vergleichen lässt sich nur, was dieselbe Wärme liefert. Aus 20.000 kWh Gas macht ein Brennwertkessel 17.320 kWh Wärme. Für dieselbe Wärme braucht ein Ölkessel mit gleichem Nutzungsgrad 1.876 Liter und eine Luft-Wasser-Wärmepumpe rund 4.760 kWh Strom.</p>
<div class="rg-table"><table>
<caption>17.320 kWh Wärme im Jahr, Heizung und Warmwasser</caption>
<thead><tr><th>Heizung und Preis</th><th class="num">Kosten im Jahr</th><th class="num">je kWh Wärme</th></tr></thead>
<tbody>
<tr><td>Öl, 155,77 € je 100 Liter</td><td class="num">2.920 €</td><td class="num">16,9 ct</td></tr>
<tr><td>Gas, neuer Vertrag, 14,5 ct/kWh</td><td class="num">2.900 €</td><td class="num">16,7 ct</td></tr>
<tr><td>Wärmepumpe mit Haushaltsstrom, 40,3 ct/kWh</td><td class="num">1.920 €</td><td class="num">11,1 ct</td></tr>
<tr class="hl"><td>Wärmepumpe, 31,2 ct/kWh</td><td class="num">1.490 €</td><td class="num">8,6 ct</td></tr>
<tr><td>Wärmepumpe, getrennter Zähler, 26 ct/kWh</td><td class="num">1.240 €</td><td class="num">7,2 ct</td></tr>
</tbody></table></div>
<p class="rg-note">""" + BEISPIEL + """ Vorlauf wie im Fraunhofer-Feldtest, Jahresarbeitszahl 3,64. Gas und Haushaltsstrom: BDEW, neue Verträge, 15.12.2026, Strom bei 3.500 kWh Verbrauch im Jahr. Öl: HeizOel24, 22.12.2026, 3.000 Liter Abnahme. Wärmepumpenstrom: Bundesnetzagentur, Durchschnitt zum 01.04.2026. Im Rechner sind für Gas noch 14,9 ct/kWh voreingestellt (BDEW, 25.11.2026), du kannst dort deinen eigenen Preis eintragen. Beispielrechnung, keine Zusage für dein Haus.</p>
<p>Der Abstand wächst mit dem Verbrauch:</p>
<div class="rg-table"><table>
<caption>Heizkosten im Jahr nach bisherigem Öl- oder Gasverbrauch, Preise wie oben</caption>
<thead><tr><th>Bisher im Jahr</th><th class="num">Kosten bisher</th><th class="num">Wärmepumpe, 31,2 ct</th></tr></thead>
<tbody>
<tr><td>15.000 kWh Gas</td><td class="num">2.180 €</td><td class="num">1.120 €</td></tr>
<tr class="hl"><td>20.000 kWh Gas</td><td class="num">2.900 €</td><td class="num">1.490 €</td></tr>
<tr><td>30.000 kWh Gas</td><td class="num">4.350 €</td><td class="num">2.220 €</td></tr>
<tr><td>1.500 Liter Öl</td><td class="num">2.340 €</td><td class="num">1.190 €</td></tr>
<tr><td>2.000 Liter Öl</td><td class="num">3.120 €</td><td class="num">1.580 €</td></tr>
<tr><td>3.000 Liter Öl</td><td class="num">4.670 €</td><td class="num">2.370 €</td></tr>
</tbody></table></div>
<p>Wie der Strombedarf zustande kommt und was Erdwärme anders macht, steht im Artikel <a href="/ratgeber/waermepumpe-stromverbrauch/">Stromverbrauch der Wärmepumpe</a>.</p>

<h2 id="strompreis" data-toc="Ab welchem Strompreis">Ab welchem Strompreis Öl und Gas günstiger sind</h2>
<p>Preise ändern sich, das Verhältnis dahinter bleibt für dein Haus gleich. Im Beispiel darf eine kWh Strom höchstens 4,2-mal so viel kosten wie eine kWh Gas. Darüber heizt Gas günstiger. Die 4,2 sind die Jahresarbeitszahl geteilt durch den Nutzungsgrad des Kessels:</p>
<div class="rg-calc">
<p>3,64 ÷ 86,6 % = 4,2</p>
<p class="rg-result">Gas: 14,5 ct × 4,2 = rund 61 ct/kWh Strom</p>
<p>Öl: 155,77 € je 100 Liter × 0,394 = rund 61 ct/kWh Strom</p>
</div>
<p>Die 0,394 enthalten zusätzlich die Umrechnung von Litern in kWh. Setz deine eigenen Preise ein. Liegt dein Strompreis unter dem Ergebnis, ist die Wärmepumpe im laufenden Betrieb günstiger. Mit einem älteren Niedertemperaturkessel liegt die Grenze höher, im Beispiel beim 4,8-Fachen des Gaspreises, weil dieser Kessel aus derselben kWh weniger Wärme macht.</p>
<p>Wie viel Luft du hast, hängt vor allem an der Vorlauftemperatur:</p>
<div class="rg-table"><table>
<caption>Strompreis, bei dem beide gleich viel kosten</caption>
<thead><tr><th>Vorlauf bei −8,1 °C</th><th class="num">Jahresarbeitszahl</th><th class="num">gegen Gas, 14,5 ct</th><th class="num">gegen Öl, 155,77 €</th></tr></thead>
<tbody>
<tr><td>35 °C</td><td class="num">4,5</td><td class="num">75 ct</td><td class="num">76 ct</td></tr>
<tr><td>45 °C</td><td class="num">3,9</td><td class="num">65 ct</td><td class="num">65 ct</td></tr>
<tr><td>55 °C</td><td class="num">3,3</td><td class="num">56 ct</td><td class="num">56 ct</td></tr>
<tr><td>65 °C</td><td class="num">2,9</td><td class="num">48 ct</td><td class="num">48 ct</td></tr>
</tbody></table></div>
<p class="rg-note">20.000 kWh Gas oder 1.876 Liter Öl bisher, Brennwertkessel, Region 4.</p>
<p>Die schwächste Luft-Wasser-Wärmepumpe im Feldtest des Fraunhofer ISE kam auf eine Jahresarbeitszahl von 2,6. Selbst dann läge die Grenze gegen Gas bei rund 44 ct/kWh, also noch über dem Haushaltsstrom für 40,3 ct. Wie du deinen Vorlauf testest, steht im Artikel <a href="/ratgeber/waermepumpe-altbau/">Wärmepumpe im Altbau</a>.</p>

<h2 id="guenstiger" data-toc="Wann Gas oder Öl gewinnt">Wann die alte Heizung günstiger bleibt</h2>
<p>Ein alter, günstiger Gasvertrag oder ein billig gefüllter Öltank kann die Rechnung umdrehen. Das Beispielhaus bei verschiedenen Gas- und Ölpreisen:</p>
<div class="rg-table"><table>
<caption>Heizkosten im Jahr, 20.000 kWh Gas oder 1.876 Liter Öl</caption>
<thead><tr><th>Dein Preis</th><th class="num">Kosten im Jahr</th></tr></thead>
<tbody>
<tr><td>Gas, 8 ct/kWh</td><td class="num">1.600 €</td></tr>
<tr><td>Gas, 10 ct/kWh</td><td class="num">2.000 €</td></tr>
<tr><td>Gas, 12 ct/kWh</td><td class="num">2.400 €</td></tr>
<tr><td>Öl, 80 € je 100 Liter</td><td class="num">1.500 €</td></tr>
<tr><td>Öl, 100 € je 100 Liter</td><td class="num">1.880 €</td></tr>
<tr><td>Öl, 120 € je 100 Liter</td><td class="num">2.250 €</td></tr>
<tr class="hl"><td>Wärmepumpe, 31,2 ct/kWh</td><td class="num">1.490 €</td></tr>
<tr><td>Wärmepumpe mit Haushaltsstrom, 40,3 ct/kWh</td><td class="num">1.920 €</td></tr>
</tbody></table></div>
<p>Wer Gas für 8 ct oder Öl für 100 € bekommt und die Wärmepumpe mit Haushaltsstrom für 40,3 ct betreiben müsste, heizt mit der alten Heizung günstiger. Mit einem Wärmepumpentarif für 31,2 ct liegt die Grenze bei 7,4 ct/kWh Gas oder 79 € je 100 Liter Öl. Frag deshalb nach dem Stromtarif, bevor du rechnest.</p>

<h2 id="co2-preis" data-toc="CO₂-Preis 2027">Was der CO₂-Preis 2027 ausmacht</h2>
<p>Zum Jahreswechsel steigt der gesetzliche Rahmen für den CO₂-Preis nicht. Stand 29.12.2026: Das Dritte Gesetz zur Änderung des Brennstoffemissionshandelsgesetzes ist in Kraft und lässt den Korridor auch 2027 bei 55 bis 65 € je Tonne. So viel steckt davon in den Heizkosten des Beispielhauses, wenn der Lieferant ihn voll weitergibt:</p>
<div class="rg-table"><table>
<caption>CO₂-Preis im Jahr, mit 19 % Mehrwertsteuer</caption>
<thead><tr><th>Bisher im Jahr</th><th class="num">CO₂</th><th class="num">bei 55 €</th><th class="num">bei 65 €</th><th class="num">je 10 € mehr</th></tr></thead>
<tbody>
<tr><td>20.000 kWh Gas</td><td class="num">3,6 t</td><td class="num">237 €</td><td class="num">281 €</td><td class="num">43 €</td></tr>
<tr><td>1.876 Liter Öl</td><td class="num">5,0 t</td><td class="num">329 €</td><td class="num">388 €</td><td class="num">60 €</td></tr>
</tbody></table></div>
<p class="rg-note">CO₂-Mengen mit den Standardwerten der Emissionsberichterstattungsverordnung 2030.</p>
<p>Ab 2028 soll der europäische Emissionshandel den nationalen weitgehend ablösen. Der Preis bildet sich dann am Markt, vorhersagen kann ihn niemand. Mit der letzten Spalte rechnest du selbst aus, was ein anderer Preis für dich hieße.</p>
<p>Offen ist auch die Quote für grünes Gas und grünes Heizöl. Das Bundeswirtschaftsministerium hat im Oktober Eckpunkte vorgelegt, nach denen Lieferanten ab 2028 mit 1 % anfangen sollen. Ein Gesetzentwurf lag am 03.12.2026 noch nicht vor, beschlossen ist nichts. klarheizen rechnet die Quote deshalb nicht ein.</p>

<h2 id="anschaffung" data-toc="Mit Anschaffung">Heizkosten plus Anschaffung über 15 Jahre</h2>
<p>Die 1.410 € weniger im Jahr gegenüber Gas müssen die Wärmepumpe erst bezahlen. Als Preis nimmt dieses Beispiel 34.898 €, den Median aus 160 Angeboten, die die Verbraucherzentrale Rheinland-Pfalz ausgewertet hat. Dazu kommt der Zuschuss der KfW für Selbstnutzer mit Ölheizung oder mindestens 20 Jahre alter Gasheizung und mehr als 50.000 € Einkommen (Stand 22.12.2026):</p>
<div class="rg-calc">
<p>34.898 € − 12.880 € Zuschuss (46 % von 28.000 €) = 22.018 €</p>
<p>Wärmepumpe: 22.018 € + 15 Jahre Strom = rund 44.300 €</p>
<p>Gas: 15 Jahre = rund 43.500 €</p>
<p>Öl: 15 Jahre = rund 43.800 €</p>
<p class="rg-result">Nach 15 Jahren fast gleich</p>
</div>
<p>Mit Preisen von heute liegt die Wärmepumpe nach 15 Jahren rund 800 € über Gas und rund 500 € über Öl. Nicht drin ist, dass auch die alte Heizung irgendwann ersetzt werden muss. Steht das ohnehin an, zieh die Kosten für den neuen Öl- oder Gaskessel vom Preis der Wärmepumpe ab, dann sieht es für sie besser aus. Neue Öl- und Gasheizungen müssen außerdem ab 2029 steigende Anteile klimaneutraler Brennstoffe nutzen (Gebäudemodernisierungsgesetz, in Kraft seit 29.07.2026). Was die kosten, ist offen und hier nicht eingerechnet. Läuft dein Kessel noch lange und ist dein Preis niedrig, spricht die Rechnung eher fürs Abwarten.</p>
<p>Abwarten kostet allerdings Zuschuss: Für Anträge ab 01.02.2027 sind es im selben Fall 11.445 € statt 12.880 €. Den Preis selbst solltest du prüfen, bevor du ihn in diese Rechnung einsetzt. Wie das geht, steht im Artikel <a href="/ratgeber/waermepumpe-angebot-pruefen/">Wärmepumpen-Angebot prüfen</a>.</p>

<h2 id="nicht-drin" data-toc="Was fehlt">Was in diesem Vergleich fehlt</h2>
<ul>
<li>Die Wartung. Laut einer Umfrage von co2online kostet sie im Schnitt 130 € bei Gas, 160 € bei Öl und 140 € bei der Wärmepumpe. Am Vergleich ändert das wenig.</li>
<li>Der Schornsteinfeger. Er fällt mit der Öl- oder Gasheizung weg, eine offene Durchschnittszahl dafür hat klarheizen nicht.</li>
<li>Der Gasanschluss. Kochst du weiter mit Gas, bleibt der Grundpreis. Im Gaspreis oben ist er anteilig enthalten.</li>
<li>Künftige Preise. Alle Zahlen gelten mit den Preisen von heute.</li>
</ul>
""",
        "faq": [
            ("Ist Heizen mit einer Wärmepumpe günstiger als mit Öl oder Gas?",
             "Im Betrieb meistens ja. Im Beispielhaus sind es rund 1.490 € Strom im Jahr gegen 2.900 € mit Gas und 2.920 € mit Öl, bei Preisen vom Dezember 2026. Mit einem sehr günstigen alten Gasvertrag und teurem Haushaltsstrom kann es umgekehrt sein."),
            ("Wie hoch darf der Strompreis für eine Wärmepumpe sein?",
             "Im Beispiel höchstens 4,2-mal so hoch wie der Gaspreis je kWh. Bei 14,5 ct/kWh Gas sind das rund 61 ct/kWh Strom, bei 55 °C Vorlauf rund 56 ct/kWh. Bei Öl multiplizierst du den Preis je 100 Liter mit 0,394."),
            ("Steigt der CO₂-Preis 2027 für Öl und Gas?",
             "Der gesetzliche Korridor bleibt 2027 bei 55 bis 65 € je Tonne, wie 2026 (Stand 29.12.2026). Im Beispielhaus macht das mit Mehrwertsteuer 237 bis 281 € im Jahr bei Gas und 329 bis 388 € bei Öl aus. Ab 2028 ist der europäische Emissionshandel mit einem Marktpreis geplant."),
        ],
        "ask": ("Rechne mit deinen eigenen Preisen",
                "Trag deinen Öl- oder Gasverbrauch, deine Postleitzahl und deine Preise ein. Der Rechner zeigt dir die Heizkosten im Jahr für beide Heizungen."),
        "quellen": [Q_BDEW_2212, Q_HEIZOEL24, Q_BNETZA, Q_JAZ, Q_KEYMARK, Q_WPSMART, Q_DBU, Q_KFW_OEL, Q_BEHG_2027, Q_ETS2, Q_EBEV, Q_QUOTE, Q_GMODG, Q_VZRLP, Q_KFW458_2212, Q_CO2ONLINE_WARTUNG, Q_WW, Q_PVGIS],
    },
]

UEBERSICHT = {
    "title": "Ratgeber Wärmepumpe: Heizlast, Altbau, Strom, Angebot | klarheizen",
    "h1": "Wärmepumpe, ehrlich gerechnet",
    "desc": "Artikel von klarheizen zur Wärmepumpe: Heizlast aus dem Öl- oder Gasverbrauch, Wärmepumpe im Altbau, Stromverbrauch, Angebot prüfen. Jede Zahl mit Rechenweg und Quelle.",
    "lead": "Jede Zahl mit Rechenweg und Quelle, ohne Provision von irgendwem.",
}

# Einstieg nach Fragen und Filter auf der Übersicht. Reihenfolge = Reihenfolge der Karten.
KATEGORIEN = [
    ("angebot", "Angebot prüfen", "Du hast ein Angebot auf dem Tisch",
     "Heizleistung, Preis, Förderung und Vorlauf: woran du ein Wärmepumpen-Angebot misst."),
    ("haus", "Haus und Heizleistung", "Passt eine Wärmepumpe zu meinem Haus?",
     "Wie viel kW dein Haus braucht und was die Vorlauftemperatur im Altbau ausmacht."),
    ("kosten", "Strom und Kosten", "Was kostet der Betrieb im Jahr?",
     "Wie viel Strom die Wärmepumpe braucht, gerechnet aus deinem Öl- oder Gasverbrauch."),
]
