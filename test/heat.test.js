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
  assert.ok(Math.abs(r.kostenWP - r.strom * 0.404) < 1e-9);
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
  assert.strictEqual(f(r.heizlast), "g");
  assert.strictEqual(f(r.heizlast * 1.5), "y");
  assert.strictEqual(f(r.heizlast * 2), "r");
  assert.strictEqual(f(r.heizlast * 0.75), "y");
  assert.strictEqual(f(r.heizlast * 0.5), "r");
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
