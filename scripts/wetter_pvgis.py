"""Wetterdaten für heat.js aus PVGIS (EU-Kommission, JRC).

Zwei Schritte:

  python3 -I scripts/wetter_pvgis.py holen   -> daten/pvgis-regionen-2005-2023.json
  python3 -I scripts/wetter_pvgis.py bauen   -> wetter.js

"holen" lädt für jede der 10 PLZ-Regionen (gleiche Mittelpunkte wie bei Speicherklar)
die stündliche Lufttemperatur in 2 m Höhe (T2m, ERA5 über PVGIS 5.3, Datenbank
PVGIS-SARAH3) für 2005 bis 2023 und fasst sie zusammen:

  gs       Gradstunden je Jahr: Summe über alle Stunden von max(0, 16 °C − T2m)
  gsm      mittlere Gradstunden je Monat
  hist     mittlere Stunden je Jahr in 1-K-Klassen der Außentemperatur (ab histFrom)
  low2d    die tiefsten Zwei-Tages-Mittel (Mittel aus zwei aufeinanderfolgenden
           Tagesmitteln, UTC-Tage), aufsteigend

"bauen" schreibt daraus wetter.js. Normaußentemperatur je Region: nach der Definition
in DIN EN 12831 das tiefste Zwei-Tages-Mittel, das in 20 Jahren 10-mal erreicht oder
unterschritten wurde. Bei 19 Jahren Daten sind das 9,5 Werte: Mittel aus dem 9. und
10. tiefsten Wert. Jeder Tag zählt mit seinem Zwei-Tages-Mittel einzeln.

Hinweis: ERA5 ist ein Gitter (rund 30 km). Es glättet Kältespitzen, und 2005–2023 war
milder als die Jahre hinter den Tabellenwerten der DIN/TS 12831-1. Die Werte hier
liegen deshalb meist über (wärmer als) den Normtabellen.

Der Cloud-Proxy sperrt re.jrc.ec.europa.eu. Am 08.12.2026 wurden die Daten mit
derselben Rechnung im Browser geholt (siehe pruefung/wetter/README.md).
"""
import json
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATEI = ROOT / 'daten' / 'pvgis-regionen-2005-2023.json'
# Monatliche Gradstunden ab 2016 für die Bereinigung des Abrechnungszeitraums (ERA5 über Open-Meteo,
# siehe Kopf der Datei und pruefung/wetter/README.md)
MONATE = ROOT / 'daten' / 'era5-gradstunden-monate.txt'
MONATE_AB = '2016-01'
# Zweistellige PLZ-Gebiete: Mittelpunkte aus GeoNames (CC BY 4.0), Werte wie oben, Abruf im eingebauten Browser
PLZ2 = ROOT / 'daten' / 'plz2-wetter.json'
# Namen, bei denen GeoNames eine Großkunden-PLZ oder einen Doppelnamen liefert
NAMEN = {}  # Namen stehen bereinigt in daten/plz2-wetter.json
BASIS = 16.0
JAHRE = (2005, 2023)

# Mittelpunkte der Regionen nach erster PLZ-Ziffer, wie in Speicherklar (src/sim.js)
REGIONEN = {
    '0': ('Sachsen, Thüringen-Ost, Sachsen-Anhalt-Süd', 51.2, 12.9),
    '1': ('Berlin, Brandenburg, Mecklenburg-Vorpommern', 52.8, 13.4),
    '2': ('Hamburg, Schleswig-Holstein, Bremen, Niedersachsen-Nord', 53.6, 9.6),
    '3': ('Hannover, Braunschweig, Magdeburg, Kassel', 52.0, 10.0),
    '4': ('Ruhrgebiet, Niederrhein, Münsterland, Westfalen', 51.6, 7.2),
    '5': ('Köln, Bonn, Aachen, Koblenz, Trier', 50.5, 7.0),
    '6': ('Rhein-Main, Pfalz, Saarland, Mannheim', 49.9, 8.4),
    '7': ('Stuttgart, Baden, Bodensee', 48.6, 9.0),
    '8': ('München, Augsburg, Allgäu, Oberbayern', 48.0, 11.2),
    '9': ('Nürnberg, Würzburg, Franken, Thüringen-Süd', 49.8, 11.0),
}


def holen_region(lat, lon):
    url = ('https://re.jrc.ec.europa.eu/api/v5_3/seriescalc?'
           f'lat={lat}&lon={lon}&startyear={JAHRE[0]}&endyear={JAHRE[1]}'
           '&raddatabase=PVGIS-SARAH3&outputformat=json')
    with urllib.request.urlopen(url, timeout=120) as r:
        d = json.load(r)
    jahre, tage = {}, {}
    for h in d['outputs']['hourly']:
        t = h['T2m']
        y, tag, m = h['time'][:4], h['time'][:8], int(h['time'][4:6])
        Y = jahre.setdefault(y, {'gs': 0.0, 'gsm': [0.0] * 12, 'hist': {}})
        if t < BASIS:
            Y['gs'] += BASIS - t
            Y['gsm'][m - 1] += BASIS - t
        b = int(t // 1)
        Y['hist'][b] = Y['hist'].get(b, 0) + 1
        s = tage.setdefault(tag, [0.0, 0])
        s[0] += t
        s[1] += 1
    tm = [(k, v[0] / v[1]) for k, v in sorted(tage.items())]
    zwei = sorted(((tm[i][0], round((tm[i][1] + tm[i - 1][1]) / 2, 2)) for i in range(1, len(tm))),
                  key=lambda x: x[1])
    n = len(jahre)
    gsm = [round(sum(j['gsm'][i] for j in jahre.values()) / n) for i in range(12)]
    hist = {}
    for j in jahre.values():
        for b, c in j['hist'].items():
            hist[b] = hist.get(b, 0) + c / n
    hb = sorted(hist)
    gs = {y: round(j['gs']) for y, j in sorted(jahre.items())}
    return {
        'elev': d['inputs']['location']['elevation'], 'meteo': d['inputs']['meteo_data']['meteo_db'],
        'gsYears': gs, 'gsMean': round(sum(gs.values()) / n), 'gsm': gsm,
        'histFrom': hb[0], 'hist': [round(hist.get(b, 0), 1) for b in range(hb[0], hb[-1] + 1)],
        'low2d': [f'{k}:{v}' for k, v in zwei[:12]],
    }


def theta_norm(low2d):
    v = [float(x.split(':')[1]) for x in low2d]
    return round((v[8] + v[9]) / 2, 1)


def monate_lesen():
    m = {}
    for zeile in MONATE.read_text().splitlines():
        if not zeile.strip() or zeile.startswith('#'):
            continue
        k, mittel, werte = zeile.split('|')
        m[k] = (int(mittel), [int(v) for v in werte.split(',')])
    return m


def bauen():
    d = json.loads(DATEI.read_text())
    mon = monate_lesen()
    reg = {}
    for k, (name, lat, lon) in REGIONEN.items():
        r = d[k]
        reg[k] = {'n': name, 'lat': lat, 'lon': lon, 'gs': r['gsMean'], 'gsm': r['gsm'],
                  'tn': theta_norm(r['low2d']), 'hf': r['histFrom'], 'h': r['hist'],
                  'ym': mon[k][0], 'y0': MONATE_AB, 'y': mon[k][1]}
    # Zweistellige PLZ-Gebiete (daten/plz2-wetter.json, siehe pruefung/wetter/README.md)
    if PLZ2.exists():
        p2 = json.loads(PLZ2.read_text())['gebiete']
        for k, g in sorted(p2.items()):
            r, e = g['pvgis'], g['era5']
            reg[k] = {'n': NAMEN.get(k, g['n']), 'lat': g['lat'], 'lon': g['lon'], 'gs': r['gsMean'], 'gsm': r['gsm'],
                      'tn': theta_norm(r['low2d']), 'hf': r['histFrom'], 'h': r['hist'],
                      'ym': e['ym'], 'y0': MONATE_AB, 'y': e['y']}
    js = ('/* Erzeugt von scripts/wetter_pvgis.py aus daten/pvgis-regionen-2005-2023.json. Nicht von Hand ändern.\n'
          ' * Quelle: PVGIS 5.3 © Europäische Union, T2m aus ERA5, 2005–2023, stündlich.\n'
          ' * gs: mittlere Gradstunden je Jahr, Basis 16 °C (K·h); gsm: dasselbe je Monat;\n'
          ' * tn: Normaußentemperatur (°C), tiefstes Zwei-Tages-Mittel, 10-mal in 20 Jahren erreicht;\n'
          ' * hf, h: mittlere Stunden je Jahr in 1-K-Klassen der Außentemperatur, beginnend bei hf °C.\n'
          ' * y: Gradstunden je Monat ab y0 in 10 K·h, ym: Jahresmittel 2005–2023 derselben Reihe (K·h);\n'
          ' *    Quelle ERA5 (Copernicus) über Open-Meteo, CC BY 4.0, aus daten/era5-gradstunden-monate.txt. */\n'
          'var WETTER = ' + json.dumps(reg, ensure_ascii=False, separators=(',', ':')) + ';\n'
          'if (typeof module !== "undefined") module.exports = WETTER;\n')
    (ROOT / 'wetter.js').write_text(js)
    for k, r in reg.items():
        print(k, r['gs'], r['tn'], r['n'])


if __name__ == '__main__':
    schritt = sys.argv[1] if len(sys.argv) > 1 else 'bauen'
    if schritt == 'holen':
        alt = json.loads(DATEI.read_text()) if DATEI.exists() else {}
        for k, (_, lat, lon) in REGIONEN.items():
            alt[k] = holen_region(lat, lon)
            print('geholt', k)
        DATEI.write_text(json.dumps(alt, ensure_ascii=False, separators=(',', ':')))
    bauen()
