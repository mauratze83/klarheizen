// Prüft die Zahlen in den Ratgeber-Artikeln gegen eine frische Rechnung mit heat.js.
// node --test test/
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const H = require("../heat.js");

const b = { traeger: "gas", menge: 20000, kessel: "brennwert", ww: true, region: "4", wp: "luft" };
const nf = (v, d = 0) => v.toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d });
const r100 = (v) => nf(Math.round(v / 100) * 100);
const r10 = (v) => nf(Math.round(v / 10) * 10);
const seite = (slug) => fs.readFileSync(path.join(__dirname, "..", "ratgeber", slug, "index.html"), "utf8");
const steht = (html, s) => assert.ok(html.includes(s), "fehlt im Artikel: " + s);

test("Heizlast berechnen", () => {
  const h = seite("heizlast-berechnen");
  const r = H.rechne(b);
  steht(h, nf(r.waerme) + " kWh Wärme");
  steht(h, nf(Math.round(r.raum)) + " kWh Raumwärme");
  steht(h, nf(r.gradstunden) + " Gradstunden");
  steht(h, nf(r.steigung, 3) + " kW je Grad");
  steht(h, nf(r.heizlast, 1) + " kW Heizlast");
  steht(h, "rund " + r100(r.stundenUeberHalb) + " Stunden");
  for (const m of [12000, 15000, 20000, 25000, 30000]) {
    const x = H.rechne({ ...b, menge: m });
    steht(h, `<td>${nf(m)} kWh</td><td class="num">${r100(x.waerme)} kWh</td><td class="num">${nf(x.heizlast, 1)} kW</td>`);
  }
  for (const l of [1500, 2000, 2500, 3000]) {
    const x = H.rechne({ ...b, traeger: "oel", menge: l });
    steht(h, `<td>${nf(l)} Liter</td><td class="num">${r100(x.waerme)} kWh</td><td class="num">${nf(x.heizlast, 1)} kW</td>`);
  }
  steht(h, nf(H.rechne({ ...b, kessel: "nt" }).heizlast, 1) + " kW statt");
  for (const g of "0123456789") {
    const x = H.rechne({ ...b, region: g });
    steht(h, `<td class="num">${nf(x.tnorm, 1).replace("-", "−")} °C</td><td class="num">${nf(x.heizlast, 1)} kW</td>`);
  }
  for (const t of [-10, -12]) steht(h, nf(H.rechne({ ...b, tnorm: t }).heizlast, 1) + " kW");
});

test("Wärmepumpe im Altbau", () => {
  const h = seite("waermepumpe-altbau");
  const a = H.rechne({ ...b, menge: 30000, kessel: "nt" });
  steht(h, nf(a.waerme) + " kWh als Wärme");
  steht(h, nf(a.heizlast, 1) + " kW");
  const vl = {};
  for (const v of [35, 45, 55, 65]) {
    const x = vl[v] = H.rechne({ ...b, menge: 30000, kessel: "nt", vorlauf: v });
    steht(h, `<td>${v} °C</td><td class="num">${nf(x.jaz, 1)}</td><td class="num">${r10(x.strom)} kWh</td><td class="num">${r10(x.kostenWP)} €</td>`);
  }
  steht(h, "rund " + r100(vl[65].strom - vl[35].strom) + " kWh Strom im Jahr");
  steht(h, "Vorlauf bei " + nf(a.tnorm, 1).replace("-", "−") + " °C");
  steht(h, "rund " + nf(H.rechne({ ...b, menge: 30000, kessel: "nt", wp: "sole" }).vorlauf) + " °C bei");
  steht(h, r10(a.kostenAlt) + " € im Jahr");
  steht(h, r10(H.rechne({ ...b, menge: 30000, kessel: "nt", wp: "sole" }).strom) + " kWh.");
  steht(h, "16 % Klimageschwindigkeitsbonus");
  steht(h, nf(H.kfwStufe("2026-12-08").hoechst) + " €");
  steht(h, nf(H.kfwStufe("2027-02-01").hoechst) + " €");
});

test("Stromverbrauch", () => {
  const h = seite("waermepumpe-stromverbrauch");
  const r = H.rechne(b), s = H.rechne({ ...b, wp: "sole" });
  steht(h, nf(r.waerme) + " kWh ÷ " + nf(r.jaz, 2) + " = rund " + r10(r.strom) + " kWh Strom (Luft-Wasser)");
  steht(h, nf(s.waerme) + " kWh ÷ " + nf(s.jaz, 2) + " = rund " + r10(s.strom) + " kWh Strom (Erdwärme)");
  steht(h, "auf " + nf(r.jaz, 2) + ", Erdwärme auf " + nf(s.jaz, 2));
  steht(h, "3,64 (Luft-Wasser) und 4,53 (Erdwärme)".replace("3,64", nf(r.jaz, 2)).replace("4,53", nf(s.jaz, 2)));
  steht(h, "rund " + r100(r.strom) + " kWh Strom im Jahr, mit Erdwärme bei rund " + r100(s.strom) + " kWh");
  steht(h, `<td class="num">${nf(r.strom)} kWh</td><td class="num">${r10(r.kostenWP)} €</td>`);
  steht(h, "Im Beispiel mit " + nf(r.strom) + " kWh Strom");
  steht(h, "rund " + r10(r.strom * (0.3116 - 0.2599)) + " € im Jahr aus");
  steht(h, `<td class="num">${nf(s.strom)} kWh</td><td class="num">${r10(s.kostenWP)} €</td>`);
  const v35 = H.rechne({ ...b, vorlauf: 35 }), v55 = H.rechne({ ...b, vorlauf: 55 });
  steht(h, "rund " + r10(v55.strom - v35.strom) + " kWh Strom im Jahr");
  steht(h, "um " + nf(r.monate[0] / r.jaz / 31) + " kWh am Tag");
  for (const m of [12000, 15000, 20000, 25000, 30000]) {
    const x = H.rechne({ ...b, menge: m }), y = H.rechne({ ...b, menge: m, wp: "sole" });
    steht(h, `<td>${nf(m)} kWh</td><td class="num">${r100(x.waerme)} kWh</td><td class="num">${r100(x.strom)} kWh</td><td class="num">${r100(y.strom)} kWh</td>`);
  }
  for (const l of [1500, 2000, 2500, 3000]) {
    const x = H.rechne({ ...b, traeger: "oel", menge: l }), y = H.rechne({ ...b, traeger: "oel", menge: l, wp: "sole" });
    steht(h, `<td>${nf(l)} Liter</td><td class="num">${r100(x.waerme)} kWh</td><td class="num">${r100(x.strom)} kWh</td><td class="num">${r100(y.strom)} kWh</td>`);
  }
  steht(h, r10(r.kostenAlt) + " €");
  steht(h, r10(r.kostenWP) + " €");
  steht(h, r10(r.strom * 0.2599) + " €");
  steht(h, r10(s.kostenWP) + " €");
  const winter = (r.monate[0] + r.monate[1] + r.monate[11]) / r.waerme * 100;
  steht(h, "rund " + nf(winter) + " %");
  steht(h, "rund " + r10(r.monate[0] / r.jaz) + " kWh Strom");
  steht(h, "rund " + r10(r.monate[6] / r.jaz) + " kWh");
  steht(h, r10(r.waerme / 2.6) + " und " + r10(r.waerme / 4.9) + " kWh");
});

test("Wärmepumpe Angebot prüfen", () => {
  const h = seite("waermepumpe-angebot-pruefen");
  const r = H.rechne(b);
  steht(h, "kommt klarheizen auf " + nf(r.heizlast, 1) + " kW");
  steht(h, "Heizlast nach klarheizen " + nf(r.heizlast, 1) + " kW");
  const L = H.ampel(b, r, { kw: 6 }).leistung;
  const g = L.gruen.map((x) => nf(x * r.heizlast, 1)), y = L.gelb.map((x) => nf(x * r.heizlast, 1));
  steht(h, `<td>${g[0]} bis ${g[1]} kW</td><td>grün</td>`);
  steht(h, `<td>${y[0]} bis ${g[0]} kW oder ${g[1]} bis ${y[1]} kW</td><td>gelb</td>`);
  steht(h, `<td>unter ${y[0]} kW oder über ${y[1]} kW</td><td>rot</td>`);
  // Grenzen aus QUELLEN, im Text genannt
  steht(h, "höchstens " + nf(H.QUELLEN.ampelLeistung.v.haelfte * 100, 1) + " % neben der Messung");
  steht(h, "bis zu " + H.QUELLEN.ampelLeistung.v.dinK + " Grad kälteren");
  // 6 kW: Heizstab-Wärme und Mehrkosten
  steht(h, "nur 6 kW, müsste der Heizstab in einem mittleren Jahr rund " + r10(L.heizstab) + " kWh");
  steht(h, "rund " + nf(L.heizstabKosten) + " € Strom mehr");
  assert.strictEqual(H.ampel(b, r, { kw: 7 }).leistung.f, "g");
  // Preis: 8 kW, 36.000 €
  const P = H.ampel(b, r, { kw: 8, preis: 36000, datum: "2026-12-15" }).preis;
  assert.strictEqual(P.f, "g");
  steht(h, "kommt auf " + nf(P.proKw) + " € je kW");
  const vz = H.QUELLEN.preisVZ.v;
  steht(h, nf(vz.n) + " Angeboten der Verbraucherzentrale");
  steht(h, "im Median bei " + nf(vz.median) + " €");
  steht(h, "und " + nf(vz.max) + " €");
  steht(h, "Median lag bei " + nf(vz.totalMedian) + " €");
  steht(h, "teuerste " + nf(vz.totalMax) + " €");
  for (const [, , band] of H.QUELLEN.preisBand.v) steht(h, " bis " + nf(band) + " €</td>");
  // Förderung
  const f1 = H.ampel(b, r, { kw: 8, preis: 36000, selbst: true, alt20: true, einkommen: "d", datum: "2026-12-15" }).foerderung;
  const f2 = H.ampel(b, r, { kw: 8, preis: 36000, selbst: true, alt20: true, einkommen: "d", datum: "2027-02-01" }).foerderung;
  steht(h, `${f1.quote} % von ${nf(f1.hoechst)} € = ${nf(f1.zuschuss)} € Zuschuss`);
  steht(h, `${f2.quote} % von ${nf(f2.hoechst)} € = ${nf(f2.zuschuss)} € Zuschuss`);
  steht(h, `${H.QUELLEN.kfw.v.grund} % Grundförderung + ${f1.klima} % Klimageschwindigkeitsbonus = ${f1.quote} %`);
  steht(h, "höchstens " + H.QUELLEN.kfw.v.maxQuote + " %");
  steht(h, "höchstens " + H.QUELLEN.kfw.v.maxQuoteNiedrig + " %");
  // Vorlauf-Ampel
  assert.strictEqual(H.ampel(b, r, { vorlauf: 35 }).vorlauf.f, "g");
  assert.strictEqual(H.ampel(b, r, { vorlauf: 55 }).vorlauf.f, "y");
  assert.strictEqual(H.ampel(b, r, { vorlauf: 56 }).vorlauf.f, "r");
});

test("Luft-Wasser oder Erdwärme", () => {
  const h = seite("luft-wasser-oder-erdwaerme");
  const paar = (o) => {
    const l = H.rechne({ ...b, ...o }), s = H.rechne({ ...b, ...o, wp: "sole" });
    return { l, s, d: l.kostenWP - s.kostenWP };
  };
  const x = paar({});
  steht(h, "rund " + r10(x.d) + " € Stromkosten im Jahr");
  // Leistungszahl je Außentemperatur, beide mit der Heizkurve aus dem Feldtest
  for (const t of [-5, 0, 7, 12]) {
    const l = H.copKennfeld(H.vorlaufBei(t, x.l.vorlauf, x.l.tnorm) - t) * H.FELD.luft;
    const s = H.copKennfeld(H.vorlaufBei(t, x.s.vorlauf, x.s.tnorm) - H.QUELLEN.soleQuelle.v) * H.FELD.sole;
    steht(h, `<td>${nf(t).replace("-", "−")} °C</td><td class="num">${nf(l, 1)}</td><td class="num">${nf(s, 1)}</td>`);
    assert.strictEqual(l > s, t === 12);
  }
  steht(h, "im Mittel " + nf(H.QUELLEN.soleQuelle.v, 1) + " °C");
  steht(h, "Jahresarbeitszahl von " + nf(H.QUELLEN.jazLuft.v, 1) + ", Erdwärme auf " + nf(H.QUELLEN.jazSole.v, 1));
  for (const [traeger, menge, einheit] of [["gas", 15000, "kWh Gas"], ["gas", 20000, "kWh Gas"], ["gas", 25000, "kWh Gas"], ["gas", 30000, "kWh Gas"], ["oel", 2000, "Liter Öl"], ["oel", 3000, "Liter Öl"]]) {
    const y = paar({ traeger, menge });
    steht(h, `<td>${nf(menge)} ${einheit}</td><td class="num">${r10(y.d)} €</td><td class="num">${r100(y.d * H.QUELLEN.jahre.v)} €</td><td class="num">${r10(y.l.kostenWP)} €</td><td class="num">${r10(y.s.kostenWP)} €</td>`);
  }
  steht(h, "rund " + nf(x.l.vorlauf) + " °C bei " + nf(x.l.tnorm, 1).replace("-", "−") + " °C");
  assert.strictEqual(nf(x.l.vorlauf), nf(x.s.vorlauf));
  steht(h, "(Region 8) rund " + r10(paar({ region: "8" }).d) + " € im Jahr statt " + r10(x.d) + " €");
  steht(h, "bleiben rund " + r10(paar({ vorlauf: 35 }).d) + " € im Jahr, bei 55 °C sind es rund " + r10(paar({ vorlauf: 55 }).d) + " €");
  steht(h, nf(H.QUELLEN.preisStromWP.v) + " ct/kWh sind es rund " + r10(paar({ zaehler: "eigen" }).d) + " € im Jahr");
  // Mehrpreis laut Prognos (Folie 7) gegen die Stromersparnis bei 30.000 kWh Gas
  const luft = 41556, sole = 52543, g = paar({ menge: 30000 });
  steht(h, `${nf(sole)} € − ${nf(luft)} € = ${nf(sole - luft)} €`);
  steht(h, "(" + nf(g.l.heizlast, 1) + " kW Heizlast)");
  steht(h, `${nf(sole - luft)} € ÷ ${nf(g.d)} € = rund ${nf((sole - luft) / g.d)} Jahre`);
  steht(h, "30.000 kWh Gas: " + nf(g.d) + " € im Jahr");
  steht(h, "in 15 Jahren rund " + r100(paar({ menge: 15000 }).d * 15) + " € weniger Stromkosten");
  // Förderung: Zuschuss bei beiden Preisen gleich
  const f = (preis, datum) => H.ampel(b, x.l, { kw: 11.3, preis, selbst: true, alt20: true, einkommen: "d", datum }).foerderung;
  for (const preis of [luft, sole]) {
    const y = f(preis, "2026-12-22");
    steht(h, `für ${nf(preis)} €: ${y.quote} % von ${nf(y.hoechst)} € = ${nf(y.zuschuss)} € Zuschuss`);
  }
  const n = f(sole, "2027-02-01");
  assert.strictEqual(n.zuschuss, f(luft, "2027-02-01").zuschuss);
  steht(h, `auf ${nf(n.zuschuss)} € (${n.quote} % von ${nf(n.hoechst)} €)`);
  // Faustwerte der Verbraucherzentrale: 20 m Sonde, 40 m² Kollektor je kW
  steht(h, "Beispielhaus mit " + nf(x.l.heizlast, 1) + " kW wären das rund " + r10(x.l.heizlast * 20) + " Meter Bohrung");
  steht(h, "rund " + r10(x.l.heizlast * 40) + " m² Garten");
});

test("Heizkosten im Vergleich", () => {
  const h = seite("heizkosten-waermepumpe-oel-gas");
  const GAS = 14.5, OEL = 155.77, HAUS = 40.3; // BDEW 15.12.2026, HeizOel24 22.12.2026, BDEW 15.12.2026
  const L = 20000 * H.QUELLEN.oelHiHs.v / H.QUELLEN.oelHi.v;
  const g = H.rechne({ ...b, preisGas: GAS });
  const o = H.rechne({ ...b, traeger: "oel", menge: L, preisOel: OEL });
  assert.ok(Math.abs(o.waerme - g.waerme) < 1e-6);
  const haus = H.rechne({ ...b, preisStrom: HAUS }), eigen = H.rechne({ ...b, zaehler: "eigen" });
  steht(h, nf(g.waerme) + " kWh Wärme");
  steht(h, nf(L) + " Liter und eine Luft-Wasser-Wärmepumpe rund " + r10(g.strom) + " kWh Strom");
  const ct = (k) => nf(k / g.waerme * 100, 1) + " ct";
  for (const [name, k] of [["Öl, 155,77 € je 100 Liter", o.kostenAlt], ["Gas, neuer Vertrag, 14,5 ct/kWh", g.kostenAlt],
    ["Wärmepumpe mit Haushaltsstrom, 40,3 ct/kWh", haus.kostenWP], ["Wärmepumpe, 31,2 ct/kWh", g.kostenWP],
    ["Wärmepumpe, getrennter Zähler, 26 ct/kWh", eigen.kostenWP]])
    steht(h, `<td>${name}</td><td class="num">${r10(k)} €</td><td class="num">${ct(k)}</td>`);
  steht(h, "Jahresarbeitszahl " + nf(g.jaz, 2));
  steht(h, nf(H.QUELLEN.preisGas.v, 1) + " ct/kWh voreingestellt");
  for (const [traeger, menge, einheit] of [["gas", 15000, "kWh Gas"], ["gas", 20000, "kWh Gas"], ["gas", 30000, "kWh Gas"], ["oel", 1500, "Liter Öl"], ["oel", 2000, "Liter Öl"], ["oel", 3000, "Liter Öl"]]) {
    const x = H.rechne({ ...b, traeger, menge, preisGas: GAS, preisOel: OEL });
    steht(h, `<td>${nf(menge)} ${einheit}</td><td class="num">${r10(x.kostenAlt)} €</td><td class="num">${r10(x.kostenWP)} €</td>`);
  }
  // Grenzstrompreis
  const v = g.jaz / g.eta, fOel = L / g.strom, nt = H.rechne({ ...b, kessel: "nt" });
  steht(h, nf(g.jaz, 2) + " ÷ 86,6 % = " + nf(v, 1));
  steht(h, "höchstens " + nf(v, 1) + "-mal");
  steht(h, "14,5 ct × " + nf(v, 1) + " = rund " + nf(GAS * v) + " ct/kWh Strom");
  steht(h, "× " + nf(fOel, 3) + " = rund " + nf(OEL * fOel) + " ct/kWh Strom");
  steht(h, "beim " + nf(nt.jaz / nt.eta, 1) + "-Fachen");
  for (const vl of [35, 45, 55, 65]) {
    const x = H.rechne({ ...b, vorlauf: vl });
    steht(h, `<td>${vl} °C</td><td class="num">${nf(x.jaz, 1)}</td><td class="num">${nf(GAS * x.mengeN / x.strom)} ct</td><td class="num">${nf(OEL * L / x.strom)} ct</td>`);
  }
  steht(h, "rund " + nf(GAS * 2.6 / g.eta) + " ct/kWh, also noch über");
  assert.ok(GAS * 2.6 / g.eta > HAUS);
  // andere Gas- und Ölpreise
  for (const p of [8, 10, 12]) steht(h, `<td>Gas, ${p} ct/kWh</td><td class="num">${r10(H.rechne({ ...b, preisGas: p }).kostenAlt)} €</td>`);
  for (const p of [80, 100, 120]) steht(h, `<td>Öl, ${p} € je 100 Liter</td><td class="num">${r10(H.rechne({ ...b, traeger: "oel", menge: L, preisOel: p }).kostenAlt)} €</td>`);
  assert.ok(L < haus.kostenWP && 1600 < haus.kostenWP);
  steht(h, "bei " + nf(g.kostenWP / 20000 * 100, 1) + " ct/kWh Gas oder " + nf(g.kostenWP / L * 100) + " € je 100 Liter Öl");
  // CO₂-Preis, Standardwerte EBeV 2030 Anlage 2, mit 19 % Mehrwertsteuer
  const tGas = 20 * 3.2508 * 0.0558, tOel = L / 1000 * 0.845 * 42.8 * 0.074;
  for (const [n, t] of [["20.000 kWh Gas", tGas], ["1.876 Liter Öl", tOel]])
    steht(h, `<td>${n}</td><td class="num">${nf(t, 1)} t</td><td class="num">${nf(t * 55 * 1.19)} €</td><td class="num">${nf(t * 65 * 1.19)} €</td><td class="num">${nf(t * 10 * 1.19)} €</td>`);
  steht(h, `${nf(tGas * 55 * 1.19)} bis ${nf(tGas * 65 * 1.19)} € im Jahr bei Gas und ${nf(tOel * 55 * 1.19)} bis ${nf(tOel * 65 * 1.19)} € bei Öl`);
  // 15 Jahre
  const preis = H.QUELLEN.preisVZ.v.totalMedian;
  const j15 = (p, r, datum) => { const a = { preis, selbst: true, alt20: true, einkommen: "d", datum }; return H.jahre15(p, r, a, H.ampel(p, r, a)); };
  const pg = { ...b, preisGas: GAS }, po = { ...b, traeger: "oel", menge: L, preisOel: OEL };
  const jg = j15(pg, g, "2026-12-29"), jo = j15(po, o, "2026-12-29");
  steht(h, "Die " + r10(g.kostenAlt - g.kostenWP) + " € weniger im Jahr");
  steht(h, `${nf(preis)} € − ${nf(jg.zuschuss)} € Zuschuss (46 % von 28.000 €) = ${nf(jg.invest)} €`);
  steht(h, "15 Jahre Strom = rund " + r100(jg.wp[15]) + " €");
  steht(h, "Gas: 15 Jahre = rund " + r100(jg.alt[15]) + " €");
  steht(h, "Öl: 15 Jahre = rund " + r100(jo.alt[15]) + " €");
  steht(h, "rund " + r100(-jg.differenz) + " € über Gas und rund " + r100(-jo.differenz) + " € über Öl");
  steht(h, nf(j15(pg, g, "2027-02-01").zuschuss) + " € statt " + nf(jg.zuschuss) + " €");
});

test("Übersicht: Kennzahlen aus heat.js, neuester Artikel zuerst", () => {
  const h = fs.readFileSync(path.join(__dirname, "..", "ratgeber", "index.html"), "utf8");
  const r = H.rechne(b);
  const zahl = (slug, z) => assert.ok(new RegExp(`data-kat="[a-z]+"[^\\n]*?<span class="rg-fig-n">${z}</span>[^\\n]*?href="/ratgeber/${slug}/"`).test(h), "Kennzahl fehlt: " + slug + " " + z);
  zahl("heizlast-berechnen", nf(r.heizlast, 1) + " kW");
  zahl("waermepumpe-stromverbrauch", r100(r.strom) + " kWh");
  zahl("waermepumpe-altbau", H.QUELLEN.vorlauf.v[1] + " °C");
  zahl("waermepumpe-angebot-pruefen", nf(H.QUELLEN.preisVZ.v.totalMedian) + " €");
  zahl("luft-wasser-oder-erdwaerme", r10(r.kostenWP - H.rechne({ ...b, wp: "sole" }).kostenWP) + " €");
  zahl("heizkosten-waermepumpe-oel-gas", r10(r.kostenWP) + " €");
  steht(h, "Median aus 160 Angeboten");
  // Reihenfolge: nach Datum absteigend, der neueste trägt das Etikett
  const slugs = [...h.matchAll(/<h3><a href="\/ratgeber\/([^/]+)\/">/g)].map((m) => m[1]);
  const src = fs.readFileSync(path.join(__dirname, "..", "scripts", "ratgeber_artikel.py"), "utf8");
  const datum = (s) => src.match(new RegExp(`"slug": "${s}",[\\s\\S]*?"datum": "([0-9-]+)"`))[1];
  for (let i = 1; i < slugs.length; i++) assert.ok(datum(slugs[i - 1]) >= datum(slugs[i]), "Reihenfolge: " + slugs.join(", "));
  assert.ok(/<li class="rg-card"[^>]*><p class="rg-new">Neuester Artikel<\/p>[\s\S]*?href="\/ratgeber\/([^/]+)\//.exec(h)[1] === slugs[0]);
});
