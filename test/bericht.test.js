// klarheizen Pro: Empfehlung, 15 Jahre und Musterbericht. node --test test/heat.test.js test/ratgeber.test.js test/bericht.test.js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const H = require("../heat.js");
const B = require("../pro/bericht.js");
const BEISPIEL = require("../pro/beispiel.json");

const p = { traeger: "gas", menge: 20000, kessel: "brennwert", ww: true, region: "4", wp: "luft" };
const a = { kw: 12, preis: 34898, vorlauf: 55, selbst: true, alt20: true, einkommen: "d", datum: "2026-12-21" };

test("Empfehlung = grüne Zone der Ampel", () => {
  const r = H.rechne(p), e = H.empfehlung(p, r), l = H.ampel(p, r, a).leistung;
  assert.ok(Math.abs(e.von / r.heizlast - l.gruen[0]) < 1e-12);
  assert.ok(Math.abs(e.bis / r.heizlast - l.gruen[1]) < 1e-12);
  assert.ok(e.von < r.heizlast && r.heizlast < e.bis);
  // Heizstab-Wärme am unteren Rand entspricht der Ampel bei genau dieser Leistung
  assert.ok(Math.abs(e.heizstabVon - H.ampel(p, r, { ...a, kw: e.von }).leistung.heizstab) < 1e-9);
  // Teillast: Bedarf bei 2, 7, 12 °C fällt und ist Steigung × (16 − t)
  assert.deepStrictEqual(e.mild.map((m) => m.t), [2, 7, 12]);
  for (const m of e.mild) assert.ok(Math.abs(m.kw - r.steigung * (16 - m.t)) < 1e-12);
  // Mit eigener Normaußentemperatur kein DIN-Aufschlag oben
  const r2 = H.rechne({ ...p, tnorm: -12 }), e2 = H.empfehlung({ ...p, tnorm: -12 }, r2);
  assert.ok(Math.abs(e2.bis - r2.heizlast / (1 - 0.108)) < 1e-9);
});

test("15 Jahre: Kaufpreis minus Zuschuss, dann laufende Kosten, Gleichstandspreis", () => {
  const pp = { ...p, vorlauf: a.vorlauf }, r = H.rechne(pp), res = H.ampel(pp, r, a), j = H.jahre15(pp, r, a, res);
  assert.strictEqual(j.jahre, 15);
  assert.strictEqual(j.invest, a.preis - res.foerderung.zuschuss);
  assert.ok(Math.abs(j.wp[15] - (j.invest + 15 * r.kostenWP)) < 1e-6);
  assert.ok(Math.abs(j.alt[15] - 15 * r.kostenAlt) < 1e-6);
  // Beim Gleichstandspreis sind beide Summen nach 15 Jahren gleich
  const rg = H.rechne({ ...pp, preisGas: j.preisGleich });
  assert.ok(Math.abs(15 * rg.kostenAlt - j.wp[15]) < 1e-6);
  // Öl ohne Preis: kein Vergleich
  const po = { ...pp, traeger: "oel", menge: 2000 };
  assert.strictEqual(H.jahre15(po, H.rechne(po), a, res), null);
  // Öl mit Preis: Gleichstand in € je 100 Liter
  const po2 = { ...po, preisOel: 110 }, ro = H.rechne(po2), jo = H.jahre15(po2, ro, a, H.ampel(po2, ro, a));
  assert.strictEqual(jo.einheit, "€ je 100 Liter");
  assert.ok(Math.abs(15 * H.rechne({ ...po2, preisOel: jo.preisGleich }).kostenAlt - jo.wp[15]) < 1e-6);
});

test("Fragen an den Installateur folgen der Ampel", () => {
  const d = B.daten(p, a, a.datum), f = B.fragen(d);
  assert.ok(f.some((t) => t.includes("Heizlastberechnung")), "Leistung zu hoch");
  assert.ok(f.some((t) => t.includes("Heizkörper")), "Vorlauf gelb");
  const d2 = B.daten(p, { ...a, kw: 7, vorlauf: 35 }, a.datum), f2 = B.fragen(d2);
  assert.ok(!f2.some((t) => t.includes("Heizlastberechnung")));
  assert.ok(!f2.some((t) => t.includes("Heizkörper")));
});

test("Musterbericht ist aktuell gebaut und hält die Regeln", () => {
  const html = fs.readFileSync(path.join(__dirname, "../pro/musterbericht/index.html"), "utf8");
  const body = B.berichtHTML(BEISPIEL.haus, BEISPIEL.angebot, { datum: BEISPIEL.datum, muster: true });
  assert.ok(html.includes(body), "node scripts/build_musterbericht.js ausführen");
  const text = body.replace(/<[^>]+>/g, " ");
  assert.ok(!/[–—]/.test(text), "keine Geviertstriche");
  assert.ok(/Öl/.test(text) && /Gas/.test(text), "Öl und Gas nennen");
  assert.ok(!/Newsletter|Warteliste|Rendite/i.test(text));
  assert.ok(text.includes("ersetzt keine Heizlastberechnung"));
  // Zahlen im Bericht stammen aus heat.js
  const r = H.rechne({ ...BEISPIEL.haus, vorlauf: BEISPIEL.angebot.vorlauf });
  const e = H.empfehlung(BEISPIEL.haus, r);
  const nf1 = (v) => v.toFixed(1).replace(".", ",");
  assert.ok(text.includes(nf1(e.von)) && text.includes(nf1(e.bis)) && text.includes(nf1(r.heizlast)));
});
