/* heat.js – Simulationskern von klarheizen (Version 1).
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
    jazLuft: { v: 3.4, q: "Fraunhofer ISE, Pressemitteilung 20.11.2025: Luft/Wasser-Wärmepumpen im Bestand, Jahresarbeitszahl im Mittel 3,4 (Spanne 2,6 bis 4,9)" },
    jazSole: { v: 4.3, q: "Fraunhofer ISE, Pressemitteilung 20.11.2025: Erdreich-Wärmepumpen im Bestand, Jahresarbeitszahl im Mittel 4,3 (Spanne 3,6 bis 5,4)" },
    preisStrom: { v: 31.2, q: "Bundesnetzagentur, Monitoringbericht 2026, S. 33: Wärmepumpenstrom für Haushalte, Durchschnitt 31,16 ct/kWh zum 01.04.2026 (mit getrenntem Zähler 25,99 ct/kWh)" },
    preisGas: { v: 14.9, q: "BDEW Quick Check Gas- und Strompreise, 25.11.2026: Einfamilienhaus, 20.000 kWh im Jahr, Neuverträge, 14,9 ct/kWh" },
    preisVZ: { v: { n: 156, median: 4098, max: 8498, totalMedian: 34898, totalMax: 54168 },
      q: "Verbraucherzentrale Rheinland-Pfalz, Luft-Wasser-Wärmepumpen: Zweiter Check von 160 Angeboten (Stand 07/2026), Angebote 09/2025 bis 04/2026" },
    preisBand: { v: [[0, 7.5, 8500], [7.5, 12.5, 5000], [12.5, 999, 3500]],
      q: "Verbraucherzentrale Rheinland-Pfalz (Stand 07/2026), S. 6: meist 5.000–8.500 €/kW bei 4–7 kW, 3.000–5.000 €/kW bei 8–12 kW, 2.300–3.500 €/kW ab 12 kW" },
    kfw: { v: { grund: 30, maxQuote: 80, einkommen: { a: 40, b: 30, c: 10, d: 0 } },
      q: "KfW, Heizungsförderung für Privatpersonen (458), Stand der Seite 08.12.2026: Grundförderung 30 %, Einkommensbonus 40/30/10 %, höchstens 80 %" },
    vorlauf: { v: [35, 55], q: "Verordnung (EU) 811/2013, Art. 2: Niedertemperaturanwendung 35 °C, Mitteltemperaturanwendung 55 °C" }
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

  /* Eingaben p:
   *  traeger "gas" | "oel", menge (kWh Gas laut Rechnung oder Liter Öl), kessel "brennwert" | "nt",
   *  ww (Warmwasser lief über die Heizung), region "0".."9", tnorm (optional, °C),
   *  wp "luft" | "sole", preisStrom (ct/kWh), preisGas (ct/kWh), preisOel (€ je 100 Liter) */
  function rechne(p) {
    var R = WETTER[p.region];
    if (!R) throw new Error("Region fehlt");
    var eta = p.kessel === "nt" ? Q.etaNT.v : Q.etaBrennwert.v;
    var brennstoffHs = p.traeger === "oel" ? p.menge * Q.oelHi.v / Q.oelHiHs.v : p.menge;
    var waerme = brennstoffHs * eta;
    var ww = p.ww ? Q.wwTag.v * 365 : 0;
    var raum = waerme - ww;
    var tn = (p.tnorm === undefined || p.tnorm === null || isNaN(p.tnorm)) ? R.tn : p.tnorm;
    var out = { region: R.n, eta: eta, brennstoffHs: brennstoffHs, waerme: waerme, ww: ww, raum: raum,
      gradstunden: R.gs, tnorm: tn, tnormRegion: R.tn, basis: Q.basis.v, ok: raum > 0 };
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
    // Wärmepumpe: deckt Raumwärme und, wenn bisher auch, Warmwasser
    var jaz = p.wp === "sole" ? Q.jazSole.v : Q.jazLuft.v;
    out.jaz = jaz;
    out.strom = (raum + ww) / jaz;
    var pS = num(p.preisStrom, Q.preisStrom.v);
    out.kostenWP = out.strom * pS / 100;
    if (p.traeger === "oel") {
      out.kostenAlt = isFinite(p.preisOel) && p.preisOel > 0 ? p.menge * p.preisOel / 100 : null;
    } else {
      out.kostenAlt = p.menge * num(p.preisGas, Q.preisGas.v) / 100;
    }
    out.differenz = out.kostenAlt === null ? null : out.kostenAlt - out.kostenWP;
    return out;
  }

  function num(v, d) { return (v === undefined || v === null || v === "" || isNaN(v)) ? d : +v; }

  /* Ampel zum Angebot. a: kw (Heizleistung laut Angebot), preis (Gesamtpreis vor Förderung, €),
   *  foerderung (im Angebot angesetzter Zuschuss, €), vorlauf (°C bei Normaußentemperatur),
   *  selbst (selbst bewohnt), alt20 (Gaskessel mindestens 20 Jahre alt), einkommen "a"|"b"|"c"|"d", datum "JJJJ-MM-TT" */
  function ampel(p, r, a) {
    var res = {};
    // 1. Heizleistung: Verhältnis Angebot zu klarheizen-Heizlast (Schwellen: klarheizen-Festlegung)
    if (a.kw > 0 && r.ok) {
      var v = a.kw / r.heizlast, f;
      if (v >= 0.8 && v <= 1.3) f = "g"; else if (v >= 0.7 && v <= 1.6) f = "y"; else f = "r";
      res.leistung = { f: f, verh: v };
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
      var quote = Math.min(k.maxQuote, k.grund + klima + eink);
      var basisKosten = Math.min(a.preis, st.hoechst);
      var zuschuss = basisKosten * quote / 100;
      var ff = null;
      if (a.foerderung > 0) {
        var vf = a.foerderung / zuschuss;
        ff = vf > 1.02 ? "r" : vf < 0.9 ? "y" : "g";
      }
      res.foerderung = { f: ff, quote: quote, klima: klima, eink: eink, hoechst: st.hoechst, stufeAb: st.ab, zuschuss: zuschuss };
    }
    // 4. Vorlauftemperatur
    if (a.vorlauf > 0) {
      var g = Q.vorlauf.v;
      res.vorlauf = { f: a.vorlauf <= g[0] ? "g" : a.vorlauf <= g[1] ? "y" : "r" };
    }
    return res;
  }

  function heute() { return new Date().toISOString().slice(0, 10); }

  var api = { QUELLEN: Q, rechne: rechne, ampel: ampel, kfwStufe: kfwStufe };
  if (typeof module !== "undefined") module.exports = api; else root.HEAT = api;
})(typeof window !== "undefined" ? window : globalThis);
