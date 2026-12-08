"""Prüfung des klarheizen-Rechenwegs (heat.js, Arbeitsstand) an gemessenen Mehrfamilienhäusern.

Zweck
  Der Rechner kennt nur den Gasverbrauch (wie auf der Gasrechnung). Daraus schätzt er Wärme,
  Warmwasser-Anteil, Raumwärme, stündlichen Verlauf, Heizsteigung und Heizlast. Dieses Skript
  rechnet genau das aus dem gemessenen Gaseinsatz nach und vergleicht jeden Schritt mit den
  Wärmemengenzählern der Heizzentrale.

Datenquelle
  FeBOp – Feldmessung Betriebsoptimierung Mehrfamilienhäuser, ISFH, Zenodo
  doi:10.5281/zenodo.17469426, Datei FeBOp-data-small.hdf5.
  Lizenz CC BY-NC-SA 4.0: nur zur Prüfung, nicht als Rechengrundlage im Produkt.
  Wetter darin: DWD, 10-Minuten-Werte, CC BY 4.0.

Aufruf
  python3 -m venv /tmp/febop-venv && /tmp/febop-venv/bin/pip install h5py numpy pandas
  /tmp/febop-venv/bin/python -I febop_check.py ~/Downloads/FeBOp-data-small.hdf5 [Ausgabeordner] [--basis 16]

Annahmen (Konstanten unten)
  - ETA_BRENNWERT 0,866 bezogen auf Hs (DBU AZ 14133) – Wärme = Gas × ETA.
  - Gas-kWh in der Datei beruhen WAHRSCHEINLICH auf Hs (gas_calorific_value 9,9–11,4 kWh/m³),
    das ist in der Datei nicht dokumentiert und unbestätigt.
  - Warmwasser = mittlerer Gasverbrauch Juni–August je Monat × 12 × ETA (Sommersockel);
    0 bei Häusern ohne zentrales Warmwasser (domestic_hot_water_included = 0).
  - Stündliche Raumwärme ∝ Gradstunden max(0, 16 °C − T_Stunde) (bis 08.12.2026: 15 °C).
  - Heizsteigung = Raumwärme_Jahr / Σ Gradstunden (kWh/Kh = kW/K),
    Heizlast = Heizsteigung × (16 − THETA_NORM), THETA_NORM = −12 °C ist PLATZHALTER.
  - Jahressummen werden mit der Datenabdeckung des Kanals auf das volle Jahr hochgerechnet
    (Summe / Abdeckung). Nur Haus-Jahre mit Abdeckung ≥ ABDECKUNG_MIN in Gas, Kesselwärme
    und Raumheizung werden bewertet.
  - Gaszähler: Zuwachs nur zwischen zwei aufeinanderfolgenden Minuten, Lücken werden nicht
    überbrückt.
  - Kennzahlen Zeitverlauf (ASHRAE Guideline 14): NMBE = Σ(gemessen − geschätzt)/(n · Mittel
    gemessen), positiv = Rechner schätzt zu wenig; CV(RMSE) = RMSE / Mittel gemessen.
    Einordnung: Stunde ±10 % / 30 %, Monat ±5 % / 15 %.
"""
import sys
import os
import h5py
import numpy as np
import pandas as pd

# ---- Annahmen heat.js (Arbeitsstand) -------------------------------------------------
ETA_BRENNWERT = 0.866        # Jahresnutzungsgrad bezogen auf Hs (DBU AZ 14133)
GS_BASIS = 16.0              # Basis Gradstunden in °C (Entscheidung Manuel 08.12.2026, vorher 15)
G_HEIZGRENZE = 15.0          # Heiztag nach VDI 3807, wenn Tagesmittel < 15 °C
G_RAUM = 20.0                # Raumtemperatur der Gradtagzahl G20/15
THETA_NORM = -12.0           # Normaußentemperatur, PLATZHALTER
# ---- Prüfregeln ----------------------------------------------------------------------
ABDECKUNG_MIN = 0.95
REGRESSION_TM_MAX = 12.0     # Tage mit Tagesmittel < 12 °C für die gemessene Heizsteigung
AUSSCHLUSS = {'129': 'Gaszähler steht ab 2022', '77': 'Werte viel zu klein',
              '18': 'keine Gasdaten', '128': 'Wärme fast ganz aus Erdwärmepumpe'}
JAHRE = [2021, 2022, 2023]   # Abrechnungsjahr Juni–Mai, z. B. 2022 = 06/2022–05/2023
TZ = 'Europe/Berlin'
GAS_HS_HINWEIS = 'Gas-kWh wahrscheinlich Hs (in der Datei nicht dokumentiert, unbestätigt)'


def lade(ds):
    a = ds[:]
    return a[:, 0].astype(np.int64), a[:, 1]


def fenster(jahr):
    t0 = int(pd.Timestamp(f'{jahr}-06-01', tz=TZ).timestamp())
    t1 = int(pd.Timestamp(f'{jahr + 1}-06-01', tz=TZ).timestamp())
    return t0, t1


def stunden_leistung(ds, t0, t1):
    """W-Kanal -> DataFrame je Stunde: kWh (Summe gültiger Minuten) und Anzahl gültiger Minuten."""
    t, p = lade(ds)
    m = (t >= t0) & (t < t1) & np.isfinite(p)
    s = pd.DataFrame({'kwh': p[m] * 60 / 3.6e6, 'h': t[m] // 3600})
    return s.groupby('h')['kwh'].agg(['sum', 'count'])


def stunden_gas(ds, t0, t1):
    """Zählerstand kWh -> Zuwachs je Stunde aus Minutendifferenzen."""
    t, z = lade(ds)
    m = (t >= t0 - 60) & (t <= t1)
    t, z = t[m], z[m]
    dz = np.diff(z)
    ok = (np.diff(t) == 60) & np.isfinite(dz) & (t[:-1] >= t0) & (t[:-1] < t1)
    s = pd.DataFrame({'kwh': dz[ok], 'h': t[:-1][ok] // 3600})
    return s.groupby('h')['kwh'].agg(['sum', 'count'])


def wetter_stunden(cluster):
    t, v = lade(cluster['weather_temperature_outside'])
    m = np.isfinite(v)
    s = pd.Series(v[m]).groupby(t[m] // 3600).mean()
    voll = np.arange(s.index.min(), s.index.max() + 1)
    return s.reindex(voll).interpolate(limit=3)   # max. 3 h Lücken überbrücken


def lokal(h_index):
    return pd.to_datetime(np.asarray(h_index) * 3600, unit='s', utc=True).tz_convert(TZ)


def kennzahlen(gem, ges):
    gem = np.asarray(gem, float)
    ges = np.asarray(ges, float)
    n = len(gem)
    if n < 3 or gem.mean() <= 0:
        return np.nan, np.nan, np.nan
    mu = gem.mean()
    nmbe = (gem - ges).sum() / (n * mu) * 100
    cv = np.sqrt(((gem - ges) ** 2).mean()) / mu * 100
    sst = ((gem - mu) ** 2).sum()
    r2 = 1 - ((gem - ges) ** 2).sum() / sst if sst > 0 else np.nan
    return nmbe, cv, r2


def pct(ges, gem):
    return (ges - gem) / gem * 100 if gem and gem > 0 else np.nan


def pruefe(b, temp_h, jahr, attrs):
    t0, t1 = fenster(jahr)
    h_soll = np.arange(t0 // 3600, t1 // 3600)
    n_min = (t1 - t0) / 60
    gas = stunden_gas(b['boiler_in_gas_energy'], t0, t1).reindex(h_soll)
    hg1 = stunden_leistung(b['heat_generator_1_output_power'], t0, t1).reindex(h_soll)
    sh = (stunden_leistung(b['space_heating_input_power'], t0, t1).reindex(h_soll)
          if 'space_heating_input_power' in b else None)
    ww_zentral = int(attrs.get('domestic_hot_water_included', 0) or 0) == 1
    ww = (stunden_leistung(b['domestic_hot_water_input_power'], t0, t1).reindex(h_soll)
          if 'domestic_hot_water_input_power' in b else None)

    ab = {'gas': gas['count'].sum() / n_min, 'kessel': hg1['count'].sum() / n_min,
          'raum': sh['count'].sum() / n_min if sh is not None else 0.0,
          'ww': ww['count'].sum() / n_min if ww is not None else 0.0}
    r = {'jahr': f'{jahr}/{(jahr + 1) % 100:02d}',
         'abdeckung_gas': round(ab['gas'], 3), 'abdeckung_kessel': round(ab['kessel'], 3),
         'abdeckung_raum': round(ab['raum'], 3), 'abdeckung_ww': round(ab['ww'], 3)}
    if min(ab['gas'], ab['kessel'], ab['raum']) < ABDECKUNG_MIN:
        r['status'] = 'Abdeckung < %.0f %%' % (ABDECKUNG_MIN * 100)
        return r

    # ---- Messung, auf volles Jahr hochgerechnet --------------------------------------
    gas_jahr = gas['sum'].sum() / ab['gas']
    kessel_jahr = hg1['sum'].sum() / ab['kessel']
    raum_gem = sh['sum'].sum() / ab['raum']
    ww_gem = (ww['sum'].sum() / ab['ww']) if (ww is not None and ab['ww'] >= ABDECKUNG_MIN) else np.nan

    # gemessener Nutzungsgrad nur über Stunden, in denen beide Kanäle vollständig sind
    beide = (gas['count'] == 60) & (hg1['count'] == 60)
    eta_gem = hg1.loc[beide, 'sum'].sum() / gas.loc[beide, 'sum'].sum()

    # ---- Schätzung wie heat.js ------------------------------------------------------
    waerme_ges = gas_jahr * ETA_BRENNWERT
    mon = lokal(h_soll).month
    gas_mon = pd.DataFrame({'kwh': gas['sum'].values, 'n': gas['count'].values, 'm': mon}).groupby('m').sum()
    min_mon = pd.Series(lokal(h_soll).month).value_counts() * 60
    gas_mon['voll'] = gas_mon['kwh'] / (gas_mon['n'] / min_mon.reindex(gas_mon.index))
    sockel = gas_mon.loc[[6, 7, 8], 'voll'].mean()
    ww_ges = sockel * 12 * ETA_BRENNWERT if ww_zentral else 0.0
    raum_ges = waerme_ges - ww_ges

    # stündlicher Verlauf
    T = temp_h.reindex(h_soll)
    gs = np.maximum(0.0, GS_BASIS - T)
    gs_sum = np.nansum(gs)
    raum_h_ges = raum_ges * gs / gs_sum
    steigung_ges = raum_ges / gs_sum                     # kWh/Kh = kW/K
    heizlast_ges = steigung_ges * (GS_BASIS - THETA_NORM)
    # nur Diagnose: dieselbe Steigung mit gemessenem statt angenommenem Nutzungsgrad
    raum_ges_etagem = gas_jahr * eta_gem - (sockel * 12 * eta_gem if ww_zentral else 0.0)
    steigung_ges_etagem = raum_ges_etagem / gs_sum

    # Gradtagzahl G20/15 (Tagesmittel aus Stundenmitteln, lokale Kalendertage)
    tag = lokal(h_soll).normalize()
    tm = pd.Series(T.values, index=tag).groupby(level=0).agg(['mean', 'count'])
    tm = tm[tm['count'] >= 20]['mean']
    g2015 = float(np.where(tm < G_HEIZGRENZE, G_RAUM - tm, 0).sum())

    # Vergleich Zeitverlauf: nur vollständige Stunden mit Temperatur
    df = pd.DataFrame({'gem': sh['sum'].values, 'n': sh['count'].values,
                       'ges': raum_h_ges.values, 'T': T.values}, index=h_soll)
    df['tag'] = tag
    df['monat'] = lokal(h_soll).strftime('%Y-%m')
    ok = (df['n'] == 60) & df['T'].notna()
    hs = df[ok]
    k_h = kennzahlen(hs['gem'], hs['ges'])
    d = hs.groupby('tag').agg(gem=('gem', 'sum'), ges=('ges', 'sum'), n=('gem', 'size'), T=('T', 'mean'))
    d = d[d['n'] == 24]
    k_d = kennzahlen(d['gem'], d['ges'])
    mo = hs.groupby('monat').agg(gem=('gem', 'sum'), ges=('ges', 'sum'), n=('gem', 'size'))
    mo_soll = df.groupby('monat').size()
    mo = mo[mo['n'] >= 0.95 * mo_soll.reindex(mo.index)]
    k_m = kennzahlen(mo['gem'], mo['ges'])

    # gemessene Heizsteigung: Regression Tagesraumwärme über Tagesmittel (Tm < 12 °C)
    reg = d[d['T'] < REGRESSION_TM_MAX]
    if len(reg) >= 20:
        a, c = np.polyfit(reg['T'], reg['gem'], 1)        # kWh/d = a·T + c
        steigung_gem = -a / 24                           # kW/K
        heizgrenze_gem = -c / a if a != 0 else np.nan
        heizlast_gem_norm = (a * THETA_NORM + c) / 24
    else:
        steigung_gem = heizgrenze_gem = heizlast_gem_norm = np.nan

    # Spitzenlast: höchste gemessene Stunde vs. Schätzung bei derselben Temperatur
    i = hs['gem'].idxmax()
    spitze_gem = hs.loc[i, 'gem']
    spitze_T = hs.loc[i, 'T']
    spitze_ges = steigung_ges * max(0.0, GS_BASIS - spitze_T)

    r.update({
        'status': 'ok',
        'gas_kwh': round(gas_jahr), 'kesselwaerme_gem_kwh': round(kessel_jahr),
        'eta_gem': round(eta_gem, 3), 'eta_annahme': ETA_BRENNWERT,
        'fehler_waerme_pct': round(pct(waerme_ges, kessel_jahr), 1),
        'ww_zentral': int(ww_zentral),
        'ww_ges_kwh': round(ww_ges), 'ww_gem_kwh': round(ww_gem) if np.isfinite(ww_gem) else '',
        'ww_anteil_ges_pct': round(ww_ges / waerme_ges * 100, 1),
        'ww_anteil_gem_pct': round(ww_gem / kessel_jahr * 100, 1) if np.isfinite(ww_gem) else '',
        'raum_ges_kwh': round(raum_ges), 'raum_gem_kwh': round(raum_gem),
        'fehler_raum_pct': round(pct(raum_ges, raum_gem), 1),
        'verlust_zentrale_pct': round((kessel_jahr - raum_gem - (ww_gem if np.isfinite(ww_gem) else 0)) / kessel_jahr * 100, 1),
        'g20_15': round(g2015), 'gradstunden_15': round(gs_sum),
        'nmbe_h_pct': round(k_h[0], 1), 'cvrmse_h_pct': round(k_h[1], 1), 'r2_h': round(k_h[2], 3),
        'nmbe_d_pct': round(k_d[0], 1), 'cvrmse_d_pct': round(k_d[1], 1), 'r2_d': round(k_d[2], 3),
        'nmbe_m_pct': round(k_m[0], 1), 'cvrmse_m_pct': round(k_m[1], 1), 'r2_m': round(k_m[2], 3),
        'n_monate': len(mo),
        'steigung_ges_kw_k': round(steigung_ges, 3), 'steigung_gem_kw_k': round(steigung_gem, 3),
        'fehler_steigung_pct': round(pct(steigung_ges, steigung_gem), 1),
        'fehler_steigung_etagem_pct': round(pct(steigung_ges_etagem, steigung_gem), 1),
        'gs_basis': GS_BASIS,
        'heizgrenze_gem_c': round(heizgrenze_gem, 1),
        'heizlast_ges_kw': round(heizlast_ges, 1), 'heizlast_gem_norm_kw': round(heizlast_gem_norm, 1),
        'spitze_gem_kw': round(spitze_gem, 1), 'spitze_T_c': round(spitze_T, 1),
        'spitze_ges_kw': round(spitze_ges, 1), 'fehler_spitze_pct': round(pct(spitze_ges, spitze_gem), 1),
        'kessel_nenn_kw': attrs.get('hg1_nominal_power', ''),
    })
    return r


def wert(v):
    if isinstance(v, bytes):
        v = v.decode()
    if isinstance(v, np.generic):
        v = v.item()
    if isinstance(v, float) and np.isnan(v):
        return ''
    return v


def main():
    global GS_BASIS
    args = sys.argv[1:]
    datei = 'ergebnis_je_haus.csv'
    if '--basis' in args:                      # optional: --basis 16 -> ergebnis_je_haus_basis16.csv
        i = args.index('--basis')
        GS_BASIS = float(args[i + 1])
        del args[i:i + 2]
        datei = f'ergebnis_je_haus_basis{GS_BASIS:g}.csv'
    pfad = args[0]
    aus = args[1] if len(args) > 1 else os.path.dirname(os.path.abspath(__file__))
    f = h5py.File(pfad, 'r')
    zeilen = []
    for cn in [k for k in f if isinstance(f[k], h5py.Group)]:
        temp_h = wetter_stunden(f[cn])
        for bn in f[cn]:
            if not str(bn).startswith('Building'):
                continue
            b = f[cn][bn]
            attrs = {k: wert(v) for k, v in b.attrs.items()}
            nr = bn.split('_')[1]
            basis = {'cluster': cn.split('_')[1], 'haus': nr,
                     'erzeuger': f"{attrs.get('heat_generator_1_type')}/{attrs.get('heat_generator_2_type') or '-'}",
                     'baujahr': attrs.get('construction_year', ''), 'wohnflaeche_m2': attrs.get('living_space', ''),
                     'wohnungen': attrs.get('housing_units', ''),
                     'endenergie_ausweis': attrs.get('final_energy_need_according_to_certificate', '')}
            grund = None
            if nr in AUSSCHLUSS:
                grund = 'ausgeschlossen: ' + AUSSCHLUSS[nr]
            elif 'boiler_in_gas_energy' not in b or 'heat_generator_1_output_power' not in b:
                grund = 'kein Gas- oder Kesselkanal'
            elif attrs.get('heat_generator_2_type'):
                grund = 'zweiter Erzeuger (%s)' % attrs.get('heat_generator_2_type')
            elif 'gas' not in str(attrs.get('heat_generator_1_type')):
                grund = 'kein Gaskessel'
            if grund:
                zeilen.append({**basis, 'status': grund})
                continue
            for j in JAHRE:
                zeilen.append({**basis, **pruefe(b, temp_h, j, attrs)})

    df = pd.DataFrame(zeilen)
    df['hinweis'] = GAS_HS_HINWEIS
    os.makedirs(aus, exist_ok=True)
    out = os.path.join(aus, datei)
    df.to_csv(out, index=False)

    ok = df[df['status'] == 'ok']
    print(f'Datei: {out}')
    print(f'Annahmen: ETA {ETA_BRENNWERT} (Hs), Gradstunden Basis {GS_BASIS} °C, '
          f'THETA_NORM {THETA_NORM} °C (Platzhalter), Abdeckung ≥ {ABDECKUNG_MIN:.0%}. {GAS_HS_HINWEIS}.')
    print(f'Bewertet: {len(ok)} Haus-Jahre aus {ok["haus"].nunique()} Häusern; '
          f'übrige Zeilen: {dict(df[df["status"] != "ok"]["status"].value_counts())}')
    spalten = ['eta_gem', 'fehler_waerme_pct', 'ww_anteil_ges_pct', 'ww_anteil_gem_pct', 'fehler_raum_pct',
               'verlust_zentrale_pct', 'nmbe_h_pct', 'cvrmse_h_pct', 'r2_h', 'nmbe_d_pct', 'cvrmse_d_pct', 'r2_d',
               'nmbe_m_pct', 'cvrmse_m_pct', 'r2_m', 'fehler_steigung_pct', 'heizgrenze_gem_c', 'fehler_spitze_pct']
    print(f'{"Kennzahl":22s} {"n":>3s} {"Median":>8s} {"Min":>8s} {"Max":>8s}')
    for c in spalten:
        v = pd.to_numeric(ok[c], errors='coerce').dropna()
        if len(v):
            print(f'{c:22s} {len(v):3d} {v.median():8.2f} {v.min():8.2f} {v.max():8.2f}')
    for name, lim_n, lim_cv, cn_, cc in (('Stunde', 10, 30, 'nmbe_h_pct', 'cvrmse_h_pct'),
                                         ('Monat', 5, 15, 'nmbe_m_pct', 'cvrmse_m_pct')):
        v = ok[[cn_, cc]].apply(pd.to_numeric, errors='coerce').dropna()
        inn = ((v[cn_].abs() <= lim_n) & (v[cc] <= lim_cv)).sum()
        print(f'ASHRAE 14 {name} (±{lim_n} % / {lim_cv} %): {inn} von {len(v)} Haus-Jahren innerhalb')


if __name__ == '__main__':
    main()
