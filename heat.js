/* heat.js – Simulationskern von klarheizen (Version 2: Wärmepumpe stündlich mit KEYMARK-Kennfeld).
 * Vom bisherigen Öl- oder Gasverbrauch zu Wärmebedarf, Heizlast, Wärmepumpen-Strom, Kosten und Ampel.
 * Jede Zahl hier steht in QUELLEN mit Herkunft und Stand. Läuft im Browser und in Node (test/heat.test.js). */
(function (root) {
  "use strict";
  var WETTER = root.WETTER || (typeof require !== "undefined" ? require("./wetter.js") : null);

  var Q = {
    etaBrennwert: { v: 0.866, q: "DBU-Feldtest AZ 14133: Jahresnutzungsgrad Gas-Brennwertkessel 86,6 % (bezogen auf den Brennwert)" },
    etaNT: { v: 0.753, q: "DBU-Feldtest AZ 14133: Jahresnutzungsgrad Niedertemperaturkessel 75,3 % (bezogen auf den Brennwert)" },
    oelHi: { v: 10, q: "KfW Infoblatt CO₂-Faktoren (Stand 06/2026), Tab. 3: Heizöl EL 10 kWh je Liter (Heizwert)" },
    oelHiHs: { v: 0.938, q: "KfW Infoblatt CO₂-Faktoren (Stand 06/2026), Tab. 3: Umrechnung Brennwert in Heizwert, Heizöl 0,938" },
    wwTag: { v: 3.1, q: "Fraunhofer ISE, WPsmart im Bestand, Schlussbericht S. 55: Warmwasser Median 3,1 kWh je Tag und Wohneinheit (55 Gebäude)" },
    basis: { v: 16, q: "klarheizen-Prüfung an FeBOp-Messdaten (ISFH), 08.12.2026: gemessene Heizgrenze Median 16,4 °C, Basis 16 °C fest" },
    jazLuft: { v: 3.4, q: "Fraunhofer ISE, Pressemitteilung 20.11.2025 (WP-QS im Bestand, 77 Anlagen, Bezugsjahr 2024): Luft/Wasser-Wärmepumpen im Bestand, Jahresarbeitszahl im Mittel 3,4 (Spanne 2,6 bis 4,9). Eichpunkt für das Kennfeld" },
    jazSole: { v: 4.3, q: "Fraunhofer ISE, Pressemitteilung 20.11.2025 (WP-QS im Bestand): Erdreich-Wärmepumpen im Bestand, Jahresarbeitszahl im Mittel 4,3 (Spanne 3,6 bis 5,4). Eichpunkt für das Kennfeld" },
    keymark: { v: { b0: -1.8528, b1: 18.0463, b2: 7.2602, dtMin: 12 },
      q: "Võsa, Simson, Mikola, Kurnitski (TalTech, Aalto), Heat Pump KEYMARK Datensatz, Zenodo 10.5281/zenodo.20627397, v1 vom 10.06.2026, CC BY 4.0: COP = 7,2602 − 1,8528·ln(ΔT) + 18,0463/√ΔT aus 53.551 Prüfpunkten nach EN 14825 (Luft-Wasser, alle Klimazonen). ΔT = Vorlauf minus Außenluft (Annahme klarheizen, die Quelle sagt Temperaturhub), nicht unter 12 K (kleinster Hub der Prüfpunkte, A12/W24)" },
    heizkurve: { v: { t20: 20 },
      q: "EN 14825, Prüfbedingungen mittleres Klima (Prüfresultate WPZ Buchs, OST, 21.05.2024): Vorlauf 35/34/30/27/24 °C und 55/52/42/36/30 °C bei −10/−7/2/7/12 °C Außenluft. klarheizen legt die Heizkurve gerade von der Vorlauftemperatur bei Normaußentemperatur auf 20 °C bei 20 °C; das trifft diese Punkte auf 1 K" },
    feldVorlauf: { v: { luft: [43.6, -3.0], sole: [45.4, -4.6] },
      q: "Fraunhofer ISE, WPsmart im Bestand, Abschlussbericht 2020, S. 6 und 7: höchste Vorlauftemperatur im Mittel 43,6 °C bei −3,0 °C (Luft, 29 Anlagen) und 45,4 °C bei −4,6 °C (Erdreich, 12 Anlagen). Standard, wenn kein Vorlauf eingetragen ist, und Heizkurve der Eichung" },
    feldWW: { v: { anteil: 0.15, temp: 47.1 },
      q: "Fraunhofer ISE, WPsmart im Bestand, S. 69: Warmwasser im Mittel 15 % der Wärme, Mitteltemperatur zur Trinkwassererwärmung 47,1 °C (nur für die Eichung und den Hub beim Warmwasser)" },
    soleQuelle: { v: 4.8, q: "Fraunhofer ISE, WPsmart im Bestand, S. 68: Erdreich-Wärmepumpen, Wärmequellentemperatur im Mittel (energetisch gewichtet) 4,8 °C" },
    preisStrom: { v: 31.2, q: "Bundesnetzagentur, Monitoringbericht 2026, S. 33: Wärmepumpenstrom für Haushalte, Durchschnitt 31,16 ct/kWh zum 01.04.2026 (mit getrenntem Zähler 25,99 ct/kWh)" },
    preisGas: { v: 14.9, q: "BDEW Quick Check Gas- und Strompreise, 25.11.2026: Einfamilienhaus, 20.000 kWh im Jahr, Neuverträge, 14,9 ct/kWh" },
    preisVZ: { v: { n: 156, median: 4098, max: 8498, totalMedian: 34898, totalMax: 54168 },
      q: "Verbraucherzentrale Rheinland-Pfalz, Luft-Wasser-Wärmepumpen: Zweiter Check von 160 Angeboten (Stand 07/2026), Angebote 09/2025 bis 04/2026" },
    preisBand: { v: [[0, 7.5, 8500], [7.5, 12.5, 5000], [12.5, 999, 3500]],
      q: "Verbraucherzentrale Rheinland-Pfalz (Stand 07/2026), S. 6: meist 5.000 bis 8.500 €/kW bei 4 bis 7 kW, 3.000 bis 5.000 €/kW bei 8 bis 12 kW, 2.300 bis 3.500 €/kW ab 12 kW" },
    kfw: { v: { grund: 30, maxQuote: 70, maxQuoteNiedrig: 80, einkommen: { a: 40, b: 30, c: 10, d: 0 } },
      q: "KfW, Merkblatt 458 BEG Heizungsförderung für Privatpersonen, Stand 09/2026 (gültig ab 24.09.2026), abgerufen 13.12.2026: Grundförderung 30 %, Einkommensbonus 40/30/10 % bis 30.000/40.000/50.000 € zvE, höchstens 70 %, 80 % nur für Selbstnutzer bis 30.000 € (mit Familienzuschlag 40.000 €). Familienzuschlag: Grenze einmalig +10.000 €, unabhängig von der Zahl der Kinder" },
    vorlauf: { v: [35, 55], q: "Verordnung (EU) 811/2013, Art. 2: Niedertemperaturanwendung 35 °C, Mitteltemperaturanwendung 55 °C" },
    preisStromWP: { v: 26.0, q: "Bundesnetzagentur, Monitoringbericht 2026, S. 33: Wärmepumpenstrom mit getrennter Messung, Bruttogesamtpreis 25,99 ct/kWh zum 01.04.2026" },
    wetterJahr: { v: "ERA5", q: "Wetter des Abrechnungszeitraums: ERA5 (Copernicus Climate Change Service) über die Open-Meteo Historical Weather API (CC BY 4.0), Gradstunden je Monat Januar 2016 bis November 2026, abgerufen 08.12.2026" },
    ampelLeistung: { v: { haelfte: 0.108, min: -0.45, max: 0.48, dinK: 4 },
      q: "klarheizen-Prüfung an FeBOp-Messdaten (ISFH), Basis 16 °C, 42 Haus-Jahre: Bei der Hälfte lag die berechnete Heizsteigung höchstens 10,8 % neben der Messung, insgesamt zwischen −45 und +48 %. Dazu bis zu 4 K kältere Normaußentemperatur nach DIN/TS 12831-1 (pruefung/wetter/README.md)" },
    teillast: { v: [2, 7, 12], q: "EN 14825, Prüfbedingungen mittleres Klima (Prüfresultate WPZ Buchs, OST, 21.05.2024): Teillastpunkte B, C, D bei 2, 7 und 12 °C Außenluft. klarheizen Pro nennt dort den Wärmebedarf deines Hauses, damit du nach der kleinsten Leistung des Geräts fragen kannst" },
    jahre: { v: 15, q: "klarheizen Pro: Vergleich über 15 Jahre (Festlegung klarheizen, Faktenblatt 27.11.2026), Preise von heute ohne Änderungen" }
  };

  // Klimageschwindigkeitsbonus und Höchstbetrag je Antragsdatum (KfW 458, Stand 08.12.2026)
  var KFW_STUFEN = [
    ["2026-07-21", 16, 28000], ["2027-02-01", 12, 27250], ["2027-08-01", 8, 26500],
    ["2028-02-01", 4, 25750], ["2028-08-01", 0, 25000],
    ["2029-02-01", 0, 24250], ["2029-08-01", 0, 23500], ["2030-02-01", 0, 22750], ["2030-08-01", 0, 22000]
  ];
  function kfwStufe(datum) {
    var s = KFW_STUFEN[0];
    for (var i = 0; i < KFW_STUFEN.length; i++) if (datum >= KFW_STUFEN[i][0]) s = KFW_STUFEN[i];
    return { ab: s[0], klima: s[1], hoechst: s[2] };
  }

  /* Wärmepumpe über jede Stunde des mittleren Jahres (Stunden in 1-K-Klassen der Außentemperatur).
   * COP aus dem KEYMARK-Kennfeld, Hub = Vorlauf der Heizkurve minus Quelle (Außenluft oder Erdreich 4,8 °C).
   * vln: Vorlauf bei Normaußentemperatur tn. raum: kWh Raumwärme, ww: kWh Warmwasser im Jahr. */
  function copKennfeld(dt) {
    var k = Q.keymark.v; dt = Math.max(k.dtMin, dt);
    return k.b2 + k.b0 * Math.log(dt) + k.b1 / Math.sqrt(dt);
  }
  function vorlaufBei(t, vln, tn) {
    var t20 = Q.heizkurve.v.t20;
    return Math.max(t20, vln - (vln - t20) * (t - tn) / (t20 - tn));
  }
  function kennfeldJahr(R, wp, vln, tn, raum, ww, feld) {
    var quelle = wp === "sole" ? Q.soleQuelle.v : null, gs = 0, eRaum = 0, h = 0, eWW = 0, vlq = 0;
    for (var i = 0; i < R.h.length; i++) {
      var t = R.hf + i + 0.5, n = R.h[i], src = quelle === null ? t : quelle;
      h += n; eWW += n / copKennfeld(Q.feldWW.v.temp - src);
      var g = Math.max(0, Q.basis.v - t) * n;
      if (!g) continue;
      var vl = vorlaufBei(t, vln, tn);
      gs += g; vlq += g * vl; eRaum += g / copKennfeld(vl - src);
    }
    var copRaum = feld * gs / eRaum, copWW = feld * h / eWW;
    var stromRaum = raum / copRaum, stromWW = ww / copWW;
    return { copRaum: copRaum, copWW: copWW, stromRaum: stromRaum, stromWW: stromWW, strom: stromRaum + stromWW,
      jaz: (raum + ww) / (stromRaum + stromWW), vorlaufMittel: vlq / gs };
  }
  // Vorlauf bei Normaußentemperatur, wenn die Heizkurve durch den Feldwert (Vorlauf, Außentemperatur) läuft
  function vorlaufFeld(wp, tn) {
    var f = Q.feldVorlauf.v[wp === "sole" ? "sole" : "luft"], t20 = Q.heizkurve.v.t20;
    return t20 + (f[0] - t20) * (t20 - tn) / (t20 - f[1]);
  }
  /* Feldfaktor: Das Kennfeld stammt aus Prüfstandswerten. Über alle Regionen gemittelt, mit der Heizkurve der
   * WPsmart-Anlagen und 15 % Warmwasser, soll es die gemessene Jahresarbeitszahl im Bestand treffen (3,4 bzw. 4,3).
   * Rechnet sich aus den Wetterdaten neu, wenn sich die Regionen ändern. */
  var FELD = {};
  ["luft", "sole"].forEach(function (wp) {
    // geeicht über die 10 großen Regionen (erste PLZ-Ziffer), nicht über die PLZ-Gebiete
    var keys = Object.keys(WETTER).filter(function (k) { return k.length === 1; }), sum = 0, a = Q.feldWW.v.anteil;
    keys.forEach(function (k) {
      var R = WETTER[k];
      sum += kennfeldJahr(R, wp, vorlaufFeld(wp, R.tn), R.tn, 1 - a, a, 1).jaz;
    });
    FELD[wp] = (wp === "sole" ? Q.jazSole.v : Q.jazLuft.v) / (sum / keys.length);
  });

  /* Wetter im Abrechnungszeitraum gegen das mittlere Jahr derselben Reihe.
   * ende "JJJJ-MM" (letzter Monat der Abrechnung), jahre 1 bis 3 (Verbrauch ist der Mittelwert je Jahr). */
  function wetterFaktor(R, ende, jahre) {
    if (!ende || !/^\d{4}-\d{2}$/.test(ende) || !R.y) return null;
    var n = (jahre || 1) * 12;
    var i0 = +R.y0.slice(0, 4) * 12 + (+R.y0.slice(5, 7) - 1);
    var idx = +ende.slice(0, 4) * 12 + (+ende.slice(5, 7) - 1) - i0;
    var von = idx - n + 1;
    var letzter = monat(i0 + R.y.length - 1);
    if (von < 0) return { fehler: "frueh", erster: monat(i0 + n - 1) };
    if (idx >= R.y.length) return { fehler: "spaet", letzter: letzter };
    var summe = 0;
    for (var i = von; i <= idx; i++) summe += R.y[i] * 10;
    return { faktor: summe / (jahre || 1) / R.ym, von: monat(i0 + von), bis: monat(i0 + idx) };
  }
  function monat(i) { var m = i % 12 + 1; return Math.floor(i / 12) + "-" + (m < 10 ? "0" : "") + m; }

  /* Eingaben p:
   *  traeger "gas" | "oel", menge (kWh Gas laut Rechnung oder Liter Öl, je Jahr), kessel "brennwert" | "nt",
   *  ww (Warmwasser lief über die Heizung), region "0".."9" oder PLZ-Gebiet "01".."99", tnorm (optional, °C),
   *  ende "JJJJ-MM" und jahre 1..3 (optional: Abrechnungszeitraum, für die Wetterbereinigung),
   *  wp "luft" | "sole", vorlauf (optional, °C bei Normaußentemperatur laut Angebot), zaehler "gemeinsam" | "eigen", preisStrom (ct/kWh), preisGas (ct/kWh), preisOel (€ je 100 Liter),
   *  grundGas, grundWP (optional, € im Jahr, nur bei eigenen Arbeitspreisen) */
  function rechne(p) {
    var R = WETTER[p.region];
    if (!R) throw new Error("Region fehlt");
    var eta = p.kessel === "nt" ? Q.etaNT.v : Q.etaBrennwert.v;
    var brennstoffHs = p.traeger === "oel" ? p.menge * Q.oelHi.v / Q.oelHiHs.v : p.menge;
    var waermeIst = brennstoffHs * eta;
    var ww = p.ww ? Q.wwTag.v * 365 : 0;
    var raumIst = waermeIst - ww;
    var wf = wetterFaktor(R, p.ende, p.jahre);
    var faktor = wf && wf.faktor ? wf.faktor : 1;
    var raum = raumIst / faktor;                       // Raumwärme im mittleren Jahr
    var waerme = raum + ww;
    var eigen = !(p.tnorm === undefined || p.tnorm === null || isNaN(p.tnorm));
    var tn = eigen ? p.tnorm : R.tn;
    var out = { region: R.n, eta: eta, brennstoffHs: brennstoffHs, waermeIst: waermeIst, waerme: waerme, ww: ww,
      raumIst: raumIst, raum: raum, wetter: wf, faktor: faktor,
      gradstunden: R.gs, tnorm: tn, tnormRegion: R.tn, tnormEigen: eigen, basis: Q.basis.v, ok: raumIst > 0 };
    if (!out.ok) return out;
    out.steigung = raum / R.gs;                       // kW/K
    out.heizlast = out.steigung * (Q.basis.v - tn);   // kW
    // Stunden im mittleren Jahr, in denen das Haus mehr als die Hälfte der Heizlast braucht
    var halb = 0;
    for (var i = 0; i < R.h.length; i++) {
      var t = R.hf + i + 0.5;
      if (out.steigung * Math.max(0, Q.basis.v - t) > out.heizlast / 2) halb += R.h[i];
    }
    out.stundenUeberHalb = halb;
    // Monatswerte der Raumwärme nach Gradstunden, Warmwasser gleichmäßig
    out.monate = R.gsm.map(function (g, m) {
      var tage = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m];
      return raum * g / R.gs + (p.ww ? Q.wwTag.v * tage : 0);
    });
    // Wärmepumpe: deckt Raumwärme und, wenn bisher auch, Warmwasser. Stunde für Stunde mit dem KEYMARK-Kennfeld,
    // Vorlauf laut Angebot (bei Normaußentemperatur) oder wie im Feldtest gemessen.
    var vlEigen = p.vorlauf > 0;
    out.vorlauf = vlEigen ? +p.vorlauf : vorlaufFeld(p.wp, tn);
    out.vorlaufEigen = vlEigen;
    var wpj = kennfeldJahr(R, p.wp, out.vorlauf, tn, raum, ww, FELD[p.wp === "sole" ? "sole" : "luft"]);
    out.jaz = wpj.jaz;
    out.copRaum = wpj.copRaum;
    out.copWW = wpj.copWW;
    out.vorlaufMittel = wpj.vorlaufMittel;
    out.strom = wpj.strom;
    var pS = num(p.preisStrom, p.zaehler === "eigen" ? Q.preisStromWP.v : Q.preisStrom.v);
    out.preisStrom = pS;
    out.kostenWP = out.strom * pS / 100 + num(p.grundWP, 0);
    // Brennstoff im mittleren Jahr
    var brennstoffN = waerme / eta;
    out.mengeN = p.traeger === "oel" ? brennstoffN * Q.oelHiHs.v / Q.oelHi.v : brennstoffN;
    if (p.traeger === "oel") {
      out.kostenAlt = isFinite(p.preisOel) && p.preisOel > 0 ? out.mengeN * p.preisOel / 100 : null;
    } else {
      out.kostenAlt = out.mengeN * num(p.preisGas, Q.preisGas.v) / 100 + num(p.grundGas, 0);
    }
    out.differenz = out.kostenAlt === null ? null : out.kostenAlt - out.kostenWP;
    out.urteil = out.differenz === null ? null : out.differenz > 0 ? "wp" : out.differenz < 0 ? "alt" : "gleich";
    return out;
  }

  function num(v, d) { return (v === undefined || v === null || v === "" || isNaN(v)) ? d : +v; }

  /* Ampel zum Angebot. a: kw (Heizleistung laut Angebot), preis (Gesamtpreis vor Förderung, €),
   *  foerderung (im Angebot angesetzter Zuschuss, €), vorlauf (°C bei Normaußentemperatur),
   *  selbst (selbst bewohnt), alt20 (Gaskessel mindestens 20 Jahre alt), einkommen "a"|"b"|"c"|"d", datum "JJJJ-MM-TT" */
  function ampel(p, r, a) {
    var res = {};
    // 1. Heizleistung: Verhältnis Angebot zu klarheizen-Heizlast. Grenzen aus der FeBOp-Prüfung:
    //    grün, solange der Fehler der Gegenrechnung das Angebot erklärt, den die Hälfte der Haus-Jahre unterschritt;
    //    gelb bis zum größten gemessenen Fehler; ohne eigene Normaußentemperatur oben bis zu 4 K kältere DIN-Werte dazu.
    if (a.kw > 0 && r.ok) {
      var L = Q.ampelLeistung.v, v = a.kw / r.heizlast, f;
      var din = r.tnormEigen ? 1 : (Q.basis.v - r.tnorm + L.dinK) / (Q.basis.v - r.tnorm);
      var g = [1 / (1 + L.haelfte), din / (1 - L.haelfte)], y = [1 / (1 + L.max), din / (1 + L.min)];
      if (v >= g[0] && v <= g[1]) f = "g"; else if (v >= y[0] && v <= y[1]) f = "y"; else f = "r";
      // Heizstab: Wärme in Stunden, in denen das Haus mehr braucht als die angebotene Leistung
      // (Leistung bei Normaußentemperatur als Untergrenze, bei milderem Wetter liefert die Wärmepumpe mehr)
      var R = WETTER[p.region], stab = 0;
      for (var i = 0; i < R.h.length; i++) {
        var bedarf = r.steigung * Math.max(0, Q.basis.v - (R.hf + i + 0.5));
        if (bedarf > a.kw) stab += (bedarf - a.kw) * R.h[i];
      }
      res.leistung = { f: f, verh: v, gruen: g, gelb: y, din: din, heizstab: stab,
        heizstabKosten: stab * (1 - 1 / r.jaz) * r.preisStrom / 100 };
    }
    // 2. Preis: €/kW gegen die Angebote der Verbraucherzentrale RLP (nur Luft-Wasser)
    if (a.kw > 0 && a.preis > 0) {
      if (p.wp !== "luft") res.preis = { f: "x", grund: "sole" };
      else {
        var proKw = a.preis / a.kw, band = 0;
        Q.preisBand.v.forEach(function (b) { if (a.kw >= b[0] && a.kw < b[1]) band = b[2]; });
        var vz = Q.preisVZ.v, fp;
        if (proKw > vz.max || a.preis > vz.totalMax) fp = "r"; else if (proKw > band) fp = "y"; else fp = "g";
        res.preis = { f: fp, proKw: proKw, band: band };
      }
    }
    // 3. Förderung KfW 458
    if (a.preis > 0) {
      var k = Q.kfw.v, st = kfwStufe(a.datum || heute());
      var klima = a.selbst && (p.traeger === "oel" || a.alt20) ? st.klima : 0;
      var eink = a.selbst ? (k.einkommen[a.einkommen] || 0) : 0;
      // Höchstsatz 70 %, 80 % nur in der niedrigsten Einkommensstufe (Selbstnutzer)
      var deckel = a.selbst && a.einkommen === "a" ? k.maxQuoteNiedrig : k.maxQuote;
      var quote = Math.min(deckel, k.grund + klima + eink);
      var basisKosten = Math.min(a.preis, st.hoechst);
      var zuschuss = basisKosten * quote / 100;
      var ff = null;
      if (a.foerderung > 0) {
        var vf = a.foerderung / zuschuss;
        ff = vf > 1.02 ? "r" : vf < 0.9 ? "y" : "g";
      }
      res.foerderung = { f: ff, quote: quote, deckel: deckel, klima: klima, eink: eink, hoechst: st.hoechst, stufeAb: st.ab, zuschuss: zuschuss };
    }
    // 4. Vorlauftemperatur
    if (a.vorlauf > 0) {
      var g = Q.vorlauf.v;
      res.vorlauf = { f: a.vorlauf <= g[0] ? "g" : a.vorlauf <= g[1] ? "y" : "r" };
    }
    return res;
  }

  function heute() { return new Date().toISOString().slice(0, 10); }

  /* klarheizen Pro: Empfehlung der Heizleistung. Spanne = grüner Bereich der Ampel (gleiche Grenzen aus der
   * FeBOp-Prüfung), dazu Heizstab-Wärme am unteren Rand und der Bedarf an milden Tagen (Teillast, Takten). */
  function empfehlung(p, r) {
    if (!r.ok) return null;
    var L = Q.ampelLeistung.v;
    var din = r.tnormEigen ? 1 : (Q.basis.v - r.tnorm + L.dinK) / (Q.basis.v - r.tnorm);
    var von = r.heizlast / (1 + L.haelfte), bis = r.heizlast * din / (1 - L.haelfte);
    var R = WETTER[p.region], stab = 0;
    for (var i = 0; i < R.h.length; i++) {
      var bedarf = r.steigung * Math.max(0, Q.basis.v - (R.hf + i + 0.5));
      if (bedarf > von) stab += (bedarf - von) * R.h[i];
    }
    // Wärmebedarf an den Prüfpunkten der EN 14825 (mittleres Klima): 2, 7 und 12 °C draußen
    var mild = Q.teillast.v.map(function (t) { return { t: t, kw: r.steigung * Math.max(0, Q.basis.v - t) }; });
    return { heizlast: r.heizlast, von: von, bis: bis, tnorm: r.tnorm, vorlauf: r.vorlauf, heizstabVon: stab, mild: mild };
  }

  /* klarheizen Pro: 15 Jahre Wärmepumpe gegen die bisherige Öl- oder Gasheizung, Preise von heute.
   * Wärmepumpe: Preis laut Angebot minus Zuschuss (aus der Förderampel, oder der Betrag aus dem Angebot),
   * dann jedes Jahr die Kosten eines mittleren Jahres. Bisherige Heizung: jedes Jahr ihre Kosten eines mittleren Jahres.
   * Nicht drin: Preisänderungen, Wartung, Schornsteinfeger, Ersatz des alten Kessels (keine offenen Durchschnittswerte). */
  function jahre15(p, r, a, res) {
    if (!r.ok || r.kostenAlt === null || !(a.preis > 0)) return null;
    var n = Q.jahre.v;
    var zuschuss = res && res.foerderung ? res.foerderung.zuschuss : 0;
    var invest = a.preis - zuschuss;
    var wp = [invest], alt = [0];
    for (var j = 1; j <= n; j++) { wp.push(wp[j - 1] + r.kostenWP); alt.push(alt[j - 1] + r.kostenAlt); }
    // Jahr, ab dem die Summe der Wärmepumpe unter der der alten Heizung liegt (null, wenn nicht in 15 Jahren)
    var ab = null;
    for (j = 1; j <= n; j++) if (wp[j] <= alt[j]) { ab = j; break; }
    // Preis des bisherigen Brennstoffs, bei dem beide Summen nach 15 Jahren gleich wären
    var grundAlt = p.traeger === "oel" ? 0 : num(p.grundGas, 0);
    var gleich = (invest / n + r.kostenWP - grundAlt) / r.mengeN * 100; // ct/kWh Gas oder € je 100 Liter Öl
    return { jahre: n, invest: invest, zuschuss: zuschuss, wp: wp, alt: alt, differenz: alt[n] - wp[n], ab: ab,
      preisGleich: gleich, einheit: p.traeger === "oel" ? "€ je 100 Liter" : "ct/kWh" };
  }

  var api = { QUELLEN: Q, rechne: rechne, ampel: ampel, kfwStufe: kfwStufe, wetterFaktor: wetterFaktor,
    empfehlung: empfehlung, jahre15: jahre15,
    copKennfeld: copKennfeld, vorlaufBei: vorlaufBei, vorlaufFeld: vorlaufFeld, kennfeldJahr: kennfeldJahr, FELD: FELD };
  if (typeof module !== "undefined") module.exports = api; else root.HEAT = api;
})(typeof window !== "undefined" ? window : globalThis);
