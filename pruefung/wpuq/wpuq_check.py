"""klarheizen: Prüfung an den WPuQ-Häusern (ISFH Hameln, Zenodo 10.5281/zenodo.5642902, CC BY 4.0).

Zwei Schritte:
  1. Tageswerte aus den Rohdaten (auf dem Rechner, wo die HDF5-Dateien liegen):
     Wärmepumpen-Strom je Haus und Tag aus /NO_PV|WITH_PV/SFHxx/HEATPUMP, Spalte P_TOT (W, Stundenmittel,
     Summe der gültigen Stunden / 1000), Tagesmittel der Außentemperatur aus WEATHER_TEMPERATURE_TOTAL
     (erst Stundenmittel, dann Tag; leer bei weniger als 20 Stunden). Kalendertag nach Ortszeit Berlin.
     Ergebnis: wpuq_tage.csv mit jahr,datum,haus,wp_kwh,stunden_gueltig,t_aussen_mittel.
  2. Dieses Skript: python3 wpuq_check.py wpuq_tage.csv

Was es prüft (siehe README.md):
  A. Heizgrenze je Haus-Jahr: Strom = Sockel + Steigung * max(0, Heizgrenze - Außentemperatur), Heizgrenze 8 bis 20 °C.
  B. Monatsanteile des Heizstroms mit dem Wetter 2019/2020: gemessen gegen Gradtage bei 16 °C (heat.js) und bei der
     gemessenen Heizgrenze. Trennt "anderes Wetter" von "andere Heizgrenze".
  C. Kennfeld: Heizstrom bei -5 °C gegen +5 °C, gemessen gegen heat.js (KEYMARK-Kennfeld, Quelle 11 °C,
     Fußbodenheizung 35 °C bei Normaußentemperatur, gerade Heizkurve auf 20 °C bei 20 °C).
"""
import math
import sys

import numpy as np
import pandas as pd

# Aus heat.js (QUELLEN): KEYMARK-Populationsmodell, Heizkurve, Basis
B0, B1, B2, DT_MIN = -1.8528, 18.0463, 7.2602, 12
BASIS = 16.0
QUELLE_WPUQ = 11.0   # kaltes Nahwärmenetz 10 bis 12 °C (WPuQ-Beschreibung), Mitte
VL_NORM = 35.0       # Fußbodenheizung, Niedertemperaturanwendung VO (EU) 811/2013
TN_HAMELN = -9.3     # Normaußentemperatur PLZ-Gebiet 31 (Hameln) in heat.js, wetter.js

MIN_TAGE = 330       # Haus-Jahr nur mit mindestens so vielen vollständigen Tagen
MAX_KWH = 200        # Tageswerte darüber gelten als Messfehler (SFH6, 19.09.2020: 273,6 kWh bei 14 °C)


def cop(dt):
    dt = max(DT_MIN, dt)
    return B2 + B0 * math.log(dt) + B1 / math.sqrt(dt)


def vorlauf(t, tn):
    return max(20.0, VL_NORM - (VL_NORM - 20.0) * (t - tn) / (20.0 - tn))


def fit_knick(t, e):
    """Kleinste Quadrate über Heizgrenzen 8..20 °C in 0,1-K-Schritten. Gibt (tg, sockel, steigung, r2)."""
    best = None
    sst = ((e - e.mean()) ** 2).sum()
    for tg in np.arange(8.0, 20.01, 0.1):
        x = np.maximum(0.0, tg - t)
        A = np.vstack([np.ones_like(x), x]).T
        coef, res, *_ = np.linalg.lstsq(A, e, rcond=None)
        sse = ((A @ coef - e) ** 2).sum()
        if best is None or sse < best[0]:
            best = (sse, tg, coef[0], coef[1])
    sse, tg, a, b = best
    return tg, a, b, 1 - sse / sst


def main(pfad, tn=TN_HAMELN):
    d = pd.read_csv(pfad, parse_dates=["datum"])
    d = d.dropna(subset=["t_aussen_mittel"])
    voll = d["stunden_gueltig"] >= 23
    nullfehler = (d["wp_kwh"] == 0) & voll
    d = d[voll & ~nullfehler & (d["wp_kwh"] <= MAX_KWH)].copy()
    d["monat"] = d["datum"].dt.month

    zeilen = []
    for (jahr, haus), g in d.groupby(["jahr", "haus"]):
        if len(g) < MIN_TAGE:
            continue
        tg, a, b, r2 = fit_knick(g["t_aussen_mittel"].to_numpy(), g["wp_kwh"].to_numpy())
        zeilen.append(dict(jahr=jahr, haus=haus, tage=len(g), heizgrenze=tg, sockel=a, steigung=b, r2=r2,
                           jahr_kwh=g["wp_kwh"].sum() * 365 / len(g)))
    f = pd.DataFrame(zeilen)
    print(f"Haus-Jahre mit mindestens {MIN_TAGE} vollständigen Tagen: {len(f)} "
          f"(2019: {(f.jahr == 2019).sum()}, 2020: {(f.jahr == 2020).sum()})")
    print("\nA. Heizgrenze je Haus-Jahr (Knickgerade, Tageswerte)")
    q = f["heizgrenze"].quantile([0.1, 0.25, 0.5, 0.75, 0.9])
    print(f"   Median {q[0.5]:.1f} °C, Quartile {q[0.25]:.1f} bis {q[0.75]:.1f} °C, 10/90 % {q[0.1]:.1f} / {q[0.9]:.1f} °C")
    print(f"   R² Median {f.r2.median():.2f}; Sockel Median {f.sockel.median():.1f} kWh/Tag; Jahresstrom Median {f.jahr_kwh.median():.0f} kWh")
    print(f"   heat.js nimmt {BASIS:.0f} °C (FeBOp-Mehrfamilienhäuser mit Gaskessel, Median 16,4 °C)")
    for j in (2019, 2020):
        print(f"   {j}: Median {f[f.jahr == j].heizgrenze.median():.1f} °C")

    print("\nB. Monatsanteile des Heizstroms (Strom minus Sockel je Haus), Mittel der Haus-Jahre")
    tg_med = f["heizgrenze"].median()
    anteile = {"gemessen": [], "16 °C": [], "gemessene Grenze": []}
    for _, r in f.iterrows():
        g = d[(d.jahr == r.jahr) & (d.haus == r.haus)].copy()
        g["heiz"] = (g["wp_kwh"] - r.sockel).clip(lower=0)
        g["gt16"] = (BASIS - g["t_aussen_mittel"]).clip(lower=0)
        g["gtx"] = (r.heizgrenze - g["t_aussen_mittel"]).clip(lower=0)
        m = g.groupby("monat")[["heiz", "gt16", "gtx"]].sum().reindex(range(1, 13), fill_value=0)
        anteile["gemessen"].append(m.heiz / m.heiz.sum())
        anteile["16 °C"].append(m.gt16 / m.gt16.sum())
        anteile["gemessene Grenze"].append(m.gtx / m.gtx.sum())
    tab = pd.DataFrame({k: pd.concat(v, axis=1).mean(axis=1) * 100 for k, v in anteile.items()})
    print("   Monat  gemessen  Gradtage 16 °C  Gradtage gemessene Grenze")
    for mo, r in tab.iterrows():
        print(f"   {mo:>5}  {r['gemessen']:7.1f} %  {r['16 °C']:13.1f} %  {r['gemessene Grenze']:13.1f} %")
    for k in ("16 °C", "gemessene Grenze"):
        mae = (tab[k] - tab["gemessen"]).abs().mean()
        print(f"   Mittlere Abweichung je Monat mit {k}: {mae:.2f} Prozentpunkte")

    print("\nC. Heizstrom bei -5 °C gegen +5 °C (Tage im Band ±1,5 K, Strom minus Sockel)")
    rat = []
    for _, r in f.iterrows():
        g = d[(d.jahr == r.jahr) & (d.haus == r.haus)]
        kalt = g[(g.t_aussen_mittel - (-5)).abs() <= 1.5]
        mild = g[(g.t_aussen_mittel - 5).abs() <= 1.5]
        if len(kalt) >= 3 and len(mild) >= 3:
            ek = (kalt.wp_kwh - r.sockel).mean()
            em = (mild.wp_kwh - r.sockel).mean()
            if em > 0:
                rat.append(ek / em)
    rat = np.array(rat)
    print(f"   gemessen: {len(rat)} Haus-Jahre, Verhältnis Median {np.median(rat):.2f}, Quartile "
          f"{np.quantile(rat, 0.25):.2f} bis {np.quantile(rat, 0.75):.2f}")
    for tg in (BASIS, tg_med):
        waerme = (tg + 5) / (tg - 5)
        k = waerme * cop(vorlauf(5, tn) - QUELLE_WPUQ) / cop(vorlauf(-5, tn) - QUELLE_WPUQ)
        print(f"   heat.js mit Heizgrenze {tg:.1f} °C: Verhältnis {k:.2f} (davon Wärme {waerme:.2f}, "
              f"COP {cop(vorlauf(5, tn) - QUELLE_WPUQ):.2f} bei +5 °C, {cop(vorlauf(-5, tn) - QUELLE_WPUQ):.2f} bei -5 °C)")

    print("\nHaus-Jahre:")
    print(f.sort_values(["jahr", "haus"]).to_string(index=False, float_format=lambda v: f"{v:.2f}"))


if __name__ == "__main__":
    main(sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else TN_HAMELN)
