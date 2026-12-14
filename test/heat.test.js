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
  assert.ok(Math.abs(r.strom - r.waerme / 3.4) < 1e-9);
  assert.ok(Math.abs(r.kostenWP - r.strom * 0.312) < 1e-9);
  assert.ok(Math.abs(r.kostenAlt - 20000 * 0.149) < 1e-9);
  const s = H.rechne({ ...basis, wp: "sole" });
  assert.ok(Math.abs(s.strom - s.waerme / 4.3) < 1e-9);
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
  assert.strictEqual(Object.keys(W).length, 10);
  for (const [k, r] of Object.entries(W)) {
    assert.ok(r.tn < -5 && r.tn > -15, k + " " + r.tn);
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
    assert.ok(Math.abs(x.ym / x.gs - 1) < 0.07, k); // anderer Gitterpunkt, deshalb nur das Verhältnis innerhalb der Reihe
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
  assert.strictEqual(H.rechne({ ...basis, preisStrom: 60 }).urteil, "alt");
});

test("Heizstab bei zu kleiner Wärmepumpe", () => {
  const r = H.rechne(basis);
  const voll = H.ampel(basis, r, { kw: r.heizlast }).leistung;
  // auch bei voller Leistung bleiben die Stunden unter der Normaußentemperatur
  assert.ok(voll.heizstab < 0.005 * r.raum, voll.heizstab);
  const klein = H.ampel(basis, r, { kw: r.heizlast * 0.7 }).leistung;
  assert.ok(klein.heizstab > 5 * voll.heizstab);
  assert.ok(Math.abs(klein.heizstabKosten - klein.heizstab * (1 - 1 / 3.4) * 0.312) < 1e-9);
});
