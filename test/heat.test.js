// node --test test/
const test = require("node:test");
const assert = require("node:assert");
const H = require("../heat.js");
const W = require("../wetter.js");

const basis = { traeger: "gas", menge: 20000, kessel: "brennwert", ww: true, region: "4", wp: "luft" };

test("Kette Gas: Nutzungsgrad, Warmwasser, Gradstunden, Heizlast", () => {
  const r = H.rechne(basis);
  assert.strictEqual(r.waerme, 20000 * 0.866);
  assert.strictEqual(r.ww, 3.1 * 365);
  assert.strictEqual(r.raum, 20000 * 0.866 - 3.1 * 365);
  assert.strictEqual(r.tnorm, W["4"].tn);
  const steigung = r.raum / W["4"].gs;
  assert.ok(Math.abs(r.heizlast - steigung * (16 - W["4"].tn)) < 1e-9);
  // Monatswerte ergeben die Jahreswärme (bis auf Rundung der Monats-Gradstunden)
  const summe = r.monate.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(summe / r.waerme - 1) < 0.002, summe);
});

test("Öl: Liter über Heizwert 10 kWh und Faktor 0,938 auf Brennwert", () => {
  const r = H.rechne({ ...basis, traeger: "oel", menge: 2000, preisOel: 100 });
  assert.ok(Math.abs(r.brennstoffHs - 2000 * 10 / 0.938) < 1e-9);
  assert.strictEqual(r.kostenAlt, 2000);
  assert.strictEqual(H.rechne({ ...basis, traeger: "oel", menge: 2000 }).kostenAlt, null);
});

test("Wärmepumpe: Strom = Wärme / JAZ, Kosten mit Standardpreisen", () => {
  const r = H.rechne(basis);
  assert.ok(Math.abs(r.strom - r.waerme / r.jaz) < 1e-9);
  assert.ok(Math.abs(r.kostenWP - r.strom * 0.312) < 1e-9);
  assert.ok(Math.abs(r.kostenAlt - 20000 * 0.149) < 1e-9);
  const s = H.rechne({ ...basis, wp: "sole" });
  assert.ok(Math.abs(s.strom - s.waerme / s.jaz) < 1e-9);
  assert.ok(s.jaz > r.jaz);
});

test("KEYMARK-Kennfeld: Formel, Untergrenze des Hubs, Heizkurve nach EN 14825", () => {
  const cop = (d) => 7.2602 - 1.8528 * Math.log(d) + 18.0463 / Math.sqrt(d);
  assert.ok(Math.abs(H.copKennfeld(28) - cop(28)) < 1e-12);   // A7/W35
  assert.strictEqual(H.copKennfeld(5), H.copKennfeld(12));     // nicht unter dem kleinsten Prüfhub
  // Heizkurve: gerade von (Normaußentemperatur, Vorlauf) auf 20 °C bei 20 °C trifft die Prüfpunkte mittleres Klima auf 1 K
  const pkt = { 35: [[-7, 34], [2, 30], [7, 27], [12, 24]], 55: [[-7, 52], [2, 42], [7, 36], [12, 30]] };
  for (const [vl, p] of Object.entries(pkt))
    for (const [t, soll] of p) assert.ok(Math.abs(H.vorlaufBei(t, +vl, -10) - soll) <= 1, vl + " " + t);
  assert.strictEqual(H.vorlaufBei(25, 55, -10), 20);
});

test("Kennfeld geeicht: Mittel über alle Regionen trifft den Fraunhofer-Feldtest", () => {
  for (const [wp, soll] of [["luft", 3.4], ["sole", 4.3]]) {
    let sum = 0;
    for (const R of "0123456789".split("").map((k) => W[k])) sum += H.kennfeldJahr(R, wp, H.vorlaufFeld(wp, R.tn), R.tn, 0.85, 0.15, H.FELD[wp]).jaz;
    assert.ok(Math.abs(sum / 10 - soll) < 1e-9, wp);
  }
  // Standard-Vorlauf: Heizkurve durch den gemessenen Punkt 43,6 °C bei −3 °C (Luft)
  assert.ok(Math.abs(H.vorlaufBei(-3, H.vorlaufFeld("luft", -8.1), -8.1) - 43.6) < 1e-9);
});

test("Vorlauf wirkt auf Jahresarbeitszahl und Strom", () => {
  const j = (wp, vorlauf) => H.rechne({ ...basis, wp, vorlauf });
  for (const wp of ["luft", "sole"]) {
    const a = j(wp, 35), b = j(wp, 45), c = j(wp, 55), d = j(wp, 65);
    assert.ok(a.jaz > b.jaz && b.jaz > c.jaz && c.jaz > d.jaz, wp);
    assert.ok(a.strom < d.strom);
    assert.strictEqual(a.vorlaufEigen, true);
    assert.strictEqual(a.copWW, d.copWW); // Warmwasser hängt nicht am Heizungsvorlauf
  }
  // im Rahmen der Feldwerte (Luft 2,6 bis 4,9, Erdreich 3,6 bis 5,4 inkl. Ausreißer der Messung)
  assert.ok(j("luft", 35).jaz < 4.9 && j("luft", 65).jaz > 2.6);
  // kalte Region braucht mehr Strom als milde bei gleicher Wärme
  const kalt = H.rechne({ ...basis, region: "8" }), mild = H.rechne({ ...basis, region: "4" });
  assert.ok(kalt.jaz < mild.jaz);
  // ohne Vorlauf: Feld-Heizkurve
  assert.strictEqual(H.rechne(basis).vorlaufEigen, false);
});

test("Ohne Warmwasser und mit eigener Normaußentemperatur", () => {
  const r = H.rechne({ ...basis, ww: false, tnorm: -12 });
  assert.strictEqual(r.raum, r.waerme);
  assert.ok(Math.abs(r.heizlast - r.raum / W["4"].gs * 28) < 1e-9);
});

test("Zu kleiner Verbrauch ergibt keine Heizlast", () => {
  const r = H.rechne({ ...basis, menge: 1000 });
  assert.strictEqual(r.ok, false);
});

test("Ampel Heizleistung und Vorlauf", () => {
  const r = H.rechne(basis);
  const f = (kw) => H.ampel(basis, r, { kw }).leistung.f;
  // Grenzen aus der FeBOp-Prüfung: Hälfte der Haus-Jahre ±10,8 %, Spanne −45 bis +48 %
  assert.strictEqual(f(r.heizlast), "g");
  assert.strictEqual(f(r.heizlast * 0.91), "g");
  assert.strictEqual(f(r.heizlast * 0.89), "y");
  assert.strictEqual(f(r.heizlast * 1.5), "y");
  assert.strictEqual(f(r.heizlast * 0.75), "y");
  assert.strictEqual(f(r.heizlast * 0.6), "r");
  // ohne eigene Normaußentemperatur: obere Grenzen um bis zu 4 K kältere DIN-Werte verschoben
  const din = (16 - W["4"].tn + 4) / (16 - W["4"].tn);
  const l = H.ampel(basis, r, { kw: r.heizlast }).leistung;
  assert.ok(Math.abs(l.gruen[1] - din / 0.892) < 1e-9);
  assert.ok(Math.abs(l.gelb[1] - din / 0.55) < 1e-9);
  assert.strictEqual(f(r.heizlast * 2.2), "r");
  // mit eigener Normaußentemperatur ohne Verschiebung
  const pe = { ...basis, tnorm: -12 }, re = H.rechne(pe);
  const le = H.ampel(pe, re, { kw: re.heizlast * 1.2 }).leistung;
  assert.strictEqual(le.f, "y");
  assert.ok(Math.abs(le.gruen[1] - 1 / 0.892) < 1e-9);
  const v = (t) => H.ampel(basis, r, { vorlauf: t }).vorlauf.f;
  assert.deepStrictEqual([v(35), v(50), v(60)], ["g", "y", "r"]);
});

test("Ampel Preis: Band der Verbraucherzentrale RLP, Erdwärme ohne Vergleich", () => {
  const r = H.rechne(basis);
  const f = (kw, preis, wp = "luft") => H.ampel({ ...basis, wp }, r, { kw, preis }).preis.f;
  assert.strictEqual(f(10, 40000), "g");   // 4.000 €/kW, Band 8–12 kW bis 5.000
  assert.strictEqual(f(10, 52000), "y");   // 5.200 €/kW
  assert.strictEqual(f(10, 60000), "r");   // über dem teuersten Angebot
  assert.strictEqual(f(10, 40000, "sole"), "x");
});

test("Ampel Förderung KfW 458", () => {
  const r = H.rechne(basis);
  const a = (o) => H.ampel(basis, r, { preis: 40000, datum: "2026-12-08", ...o }).foerderung;
  assert.strictEqual(a({ selbst: true, alt20: true, einkommen: "d" }).zuschuss, 28000 * 0.46);
  assert.strictEqual(a({ selbst: true, alt20: false, einkommen: "d" }).quote, 30);
  assert.strictEqual(a({ selbst: true, alt20: true, einkommen: "a" }).quote, 80);
  assert.strictEqual(a({ selbst: false, alt20: true, einkommen: "a" }).quote, 30);
  assert.strictEqual(a({ selbst: true, alt20: true, einkommen: "d", datum: "2027-02-01" }).quote, 42);
  assert.strictEqual(a({ selbst: true, alt20: true, einkommen: "d", datum: "2027-02-01" }).hoechst, 27250);
  assert.strictEqual(a({ selbst: true, alt20: false, einkommen: "d", foerderung: 8400 }).f, "g");
  assert.strictEqual(a({ selbst: true, alt20: false, einkommen: "d", foerderung: 12000 }).f, "r");
  assert.strictEqual(a({ selbst: true, alt20: false, einkommen: "d", foerderung: 6000 }).f, "y");
  // Deckel 70 %, 80 % nur in der niedrigsten Einkommensstufe (Merkblatt 458, Stand 09/2026)
  assert.strictEqual(a({ selbst: true, alt20: true, einkommen: "b" }).quote, 70);
  assert.strictEqual(a({ selbst: true, alt20: true, einkommen: "c" }).quote, 56);
  assert.strictEqual(a({ selbst: true, alt20: false, einkommen: "a" }).quote, 70);
  // Manuels Testfall 13.12.2026: Angebot setzt 20.800 € an, vorher 21.280 € geschätzt, richtig höchstens 19.600 €
  const m = a({ selbst: true, alt20: true, einkommen: "b", foerderung: 20800 });
  assert.strictEqual(m.zuschuss, 19600);
  assert.strictEqual(m.f, "r");
  assert.strictEqual(a({ selbst: true, alt20: true, einkommen: "a", foerderung: 20800 }).zuschuss, 22400);
  // Öl: Klimageschwindigkeitsbonus auch ohne Altersgrenze
  const o = { ...basis, traeger: "oel", menge: 2000 };
  assert.strictEqual(H.ampel(o, H.rechne(o), { preis: 40000, selbst: true, einkommen: "d", datum: "2026-12-08" }).foerderung.quote, 46);
});

test("Wetterdaten: 10 Regionen, plausible Normaußentemperatur und Stundenzahl", () => {
  assert.strictEqual(Object.keys(W).filter((k) => k.length === 1).length, 10);
  for (const [k, r] of Object.entries(W)) {
    assert.ok(r.tn < -4 && r.tn > -17, k + " " + r.tn);
    const std = r.h.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(std - 8766) < 2, k + " " + std);
    assert.ok(Math.abs(r.gsm.reduce((a, b) => a + b, 0) - r.gs) < 15, k);
  }
});

test("Wetter des Abrechnungszeitraums", () => {
  const R = W["4"];
  // Faktor = Gradstunden der 12 Monate / Jahresmittel derselben Reihe
  const wf = H.wetterFaktor(R, "2024-12", 1);
  const i = (2024 - 2016) * 12;
  const summe = R.y.slice(i, i + 12).reduce((a, b) => a + b, 0) * 10;
  assert.ok(Math.abs(wf.faktor - summe / R.ym) < 1e-12);
  assert.strictEqual(wf.von, "2024-01");
  assert.strictEqual(wf.bis, "2024-12");
  // Zwei Jahre gemittelt
  const w2 = H.wetterFaktor(R, "2025-06", 2);
  assert.strictEqual(w2.von, "2023-07");
  // Raumwärme wird auf das mittlere Jahr umgerechnet, Warmwasser nicht
  const r0 = H.rechne(basis), r1 = H.rechne({ ...basis, ende: "2024-12", jahre: 1 });
  assert.ok(Math.abs(r1.raum - r0.raum / wf.faktor) < 1e-9);
  assert.strictEqual(r1.ww, r0.ww);
  assert.ok(Math.abs(r1.heizlast / r0.heizlast - 1 / wf.faktor) < 1e-9);
  // 2024 war in Region 4 milder als das Mittel: Heizlast steigt
  assert.ok(wf.faktor < 1 && r1.heizlast > r0.heizlast);
  // Gas im mittleren Jahr für die Kosten
  assert.ok(Math.abs(r1.mengeN - r1.waerme / 0.866) < 1e-9);
  // außerhalb der Daten: mittleres Jahr
  assert.strictEqual(H.rechne({ ...basis, ende: "2015-12", jahre: 1 }).faktor, 1);
  assert.strictEqual(H.wetterFaktor(R, "2016-11", 1).fehler, "frueh");
  assert.strictEqual(H.wetterFaktor(R, "2030-01", 1).fehler, "spaet");
  // Datenreihe: jede Region ab 2016-01, 131 Monate, Mittel plausibel nahe PVGIS
  for (const [k, x] of Object.entries(W)) {
    assert.strictEqual(x.y0, "2016-01");
    assert.strictEqual(x.y.length, 131);
    // anderer Gitterpunkt und andere Höhe (PVGIS rechnet auf die Höhe des Punkts um), deshalb nur das Verhältnis innerhalb der Reihe
    assert.ok(Math.abs(x.ym / x.gs - 1) < (k.length === 1 ? 0.07 : 0.3), k);
  }
});

test("Kosten: Wärmepumpentarif, Grundpreise, Urteil", () => {
  const r = H.rechne(basis);
  assert.strictEqual(r.urteil, r.kostenAlt > r.kostenWP ? "wp" : "alt");
  const t = H.rechne({ ...basis, zaehler: "eigen", grundWP: 100 });
  assert.ok(Math.abs(t.kostenWP - (t.strom * 0.26 + 100)) < 1e-9);
  const g = H.rechne({ ...basis, preisGas: 10, grundGas: 150 });
  assert.ok(Math.abs(g.kostenAlt - (20000 * 0.10 + 150)) < 1e-9);
  // teurer Strom: Gas günstiger
  assert.strictEqual(H.rechne({ ...basis, preisStrom: 70 }).urteil, "alt");
});

test("Heizstab bei zu kleiner Wärmepumpe", () => {
  const r = H.rechne(basis);
  const voll = H.ampel(basis, r, { kw: r.heizlast }).leistung;
  // auch bei voller Leistung bleiben die Stunden unter der Normaußentemperatur
  assert.ok(voll.heizstab < 0.005 * r.raum, voll.heizstab);
  const klein = H.ampel(basis, r, { kw: r.heizlast * 0.7 }).leistung;
  assert.ok(klein.heizstab > 5 * voll.heizstab);
  assert.ok(Math.abs(klein.heizstabKosten - klein.heizstab * (1 - 1 / r.jaz) * 0.312) < 1e-9);
});

test("PLZ-Gebiete: zwei Ziffern, gleiche Reihe wie die großen Regionen", () => {
  const p2 = Object.keys(W).filter((k) => k.length === 2);
  assert.ok(p2.length >= 90, p2.length);
  for (const k of p2) assert.ok(W[k[0]], k);   // jedes Gebiet hat seine große Region als Rückfall
  // Mittelpunkt von 47 (Duisburg, Krefeld) liegt nah an Region 4: Gradstunden auf 5 % gleich
  assert.ok(Math.abs(W["47"].gs / W["4"].gs - 1) < 0.05);
  // gebirgige Gebiete sind kälter als ihre Region
  assert.ok(W["87"].tn < W["8"].tn || W["87"].gs > W["8"].gs);
  const r = H.rechne({ ...basis, region: "47" });
  assert.ok(r.ok && r.heizlast > 0 && r.jaz > 3 && r.jaz < 4.2);
  // Eichung bleibt über die 10 Regionen
  let sum = 0;
  for (const k of "0123456789") sum += H.kennfeldJahr(W[k], "luft", H.vorlaufFeld("luft", W[k].tn), W[k].tn, 0.85, 0.15, H.FELD.luft).jaz;
  assert.ok(Math.abs(sum / 10 - 3.4) < 1e-9);
});
