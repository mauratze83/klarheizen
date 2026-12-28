// Kauf und Freischaltung (worker/index.js) gegen ein nachgebautes Stripe und MailerLite, dazu die Kaufseiten.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import worker from "../worker/index.js";

const root = new URL("../", import.meta.url);
const read = (p) => fs.readFileSync(new URL(p, root), "utf8");
const C = createRequire(import.meta.url)("../pro/config.js");
const toml = Object.fromEntries([...read("worker/wrangler.toml").matchAll(/^([A-Z_]+) = "([^"]*)"/gm)].map((m) => [m[1], m[2]]));

function welt(extra = {}) {
  const kv = new Map(), sessions = {}, mails = [], calls = [];
  const env = {
    ...toml, STRIPE_SECRET_KEY: "sk_test_x", LICENSE_SECRET: "geheim", MAILERLITE_API_KEY: "ml",
    ML_GROUP_BUYERS: "1", ML_GROUP_RESEND: "2", ML_GROUP_WIDERRUF: "3",
    LICENSES: { get: async (k, t) => (kv.has(k) ? (t === "json" ? JSON.parse(kv.get(k)) : kv.get(k)) : null), put: async (k, v) => void kv.set(k, v) },
    ...extra,
  };
  const abos = new Map();
  globalThis.fetch = async (url, o = {}) => {
    const u = new URL(url), J = (b, s = 200) => new Response(JSON.stringify(b), { status: s });
    calls.push({ url: String(url), method: o.method, body: o.body });
    if (u.host === "api.stripe.com") {
      if (o.method === "POST") return J({ url: "https://checkout.stripe.com/c/pay/x" });
      const id = u.pathname.split("/sessions/")[1];
      if (id) return sessions[id] ? J(sessions[id]) : J({ error: { message: "No such session" } }, 404);
      return J({ data: Object.values(sessions).filter((s) => s.customer_details.email === u.searchParams.get("customer_details[email]")) });
    }
    if (u.host === "connect.mailerlite.com") {
      if (env.mailKaputt) return J({}, 500);
      const m = /subscribers\/(.+)\/groups\/(\d+)/.exec(u.pathname);
      if (!m) { const b = JSON.parse(o.body); abos.set(b.email, b.fields); return J({ data: { id: b.email } }); }
      if (o.method === "POST") mails.push({ an: decodeURIComponent(m[1]), gruppe: m[2], felder: abos.get(decodeURIComponent(m[1])) });
      return J({});
    }
    throw new Error("unerwartet: " + url);
  };
  const post = async (path, body, h = {}) => {
    const r = await worker.fetch(new Request("https://w.test" + path, { method: "POST", headers: { Origin: "https://klarheizen.de", ...h }, body: JSON.stringify(body) }), env);
    return { s: r.status, ...(await r.json()) };
  };
  const kauf = (id = "cs_test_a1", o = {}) => (sessions[id] = { id, payment_status: "paid", metadata: { produkt: "klarheizen-pro" }, customer_details: { email: "kunde@example.de" }, payment_intent: { latest_charge: { refunded: false, disputed: false } }, ...o });
  return { env, kv, sessions, mails, calls, post, kauf };
}
const G = (n) => `geraet-000${n}`;

test("Checkout: Preis, Produkt-Kennung, Häkchen, kein Managed Payments", async () => {
  const w = welt(), r = await w.post("/checkout", {});
  assert.equal(r.url, "https://checkout.stripe.com/c/pay/x");
  const p = new URLSearchParams(w.calls[0].body);
  assert.equal(p.get("line_items[0][price_data][unit_amount]"), String(C.price * 100));
  assert.equal(p.get("metadata[produkt]"), "klarheizen-pro");
  assert.equal(p.get("consent_collection[terms_of_service]"), "required");
  assert.equal(p.get("managed_payments[enabled]"), "false");
  assert.ok(p.get("custom_text[terms_of_service_acceptance][message]").includes("/widerruf.html"));
});

test("Checkout: Einführungspreis gilt bis einschließlich zum letzten Tag", async () => {
  const heute = new Date().toISOString().slice(0, 10);
  const preis = async (bis) => { const w = welt({ INTRO_CENT: "4900", INTRO_UNTIL: bis }); await w.post("/checkout", {}); return new URLSearchParams(w.calls[0].body).get("line_items[0][price_data][unit_amount]"); };
  assert.equal(await preis(heute), "4900");
  assert.equal(await preis("2020-01-01"), toml.PRICE_CENT);
});

test("Test- und Livemodus sind getrennt", async () => {
  let w = welt({ STRIPE_SECRET_KEY: "sk_live_x" });
  assert.equal((await w.post("/checkout", {})).s, 502);
  assert.equal(w.calls.length, 0, "kein Aufruf bei Stripe mit echtem Schlüssel im Testmodus");
  w = welt({ LIVE: "1", STRIPE_SECRET_KEY: "sk_live_x" });
  w.kauf("cs_test_a1");
  assert.equal((await w.post("/verify", { session: "cs_test_a1", device: G(1) })).s, 400);
  const t = welt(); t.kauf();
  const { key } = await t.post("/verify", { session: "cs_test_a1", device: G(1) });
  const l = welt({ LIVE: "1", STRIPE_SECRET_KEY: "sk_live_x" }); l.kauf();
  assert.equal((await l.post("/validate", { key, device: G(1) })).error, "unknown");
});

test("Kauf: Schlüssel, Mail genau einmal, Laufzeit, Gerätelimit", async () => {
  const w = welt(); w.kauf();
  const r = await w.post("/verify", { session: "cs_test_a1", device: G(1) });
  assert.match(r.key, /^KH\.cs_test_a1\./);
  assert.equal(r.email, "k•••@example.de");
  assert.equal(r.until, new Date(Date.now() + (C.accessDays - 1) * 864e5).toISOString().slice(0, 10));
  await w.post("/verify", { session: "cs_test_a1", device: G(1) });
  assert.deepEqual(w.mails, [{ an: "kunde@example.de", gruppe: "1", felder: { kh_lizenz: r.key } }]);
  for (let i = 2; i <= C.maxDevices; i++) assert.equal((await w.post("/validate", { key: r.key, device: G(i) })).ok, true);
  const zuviel = await w.post("/validate", { key: r.key, device: G(9) });
  assert.deepEqual([zuviel.s, zuviel.error, zuviel.max], [409, "limit", C.maxDevices]);
  assert.equal((await w.post("/validate", { key: r.key, device: G(1) })).ok, true, "bekanntes Gerät geht weiter");
  assert.equal((await w.post("/verify", { session: "cs_test_a1", device: G(9) })).limit, true);
  assert.equal((await w.post("/validate", { key: r.key })).s, 400, "ohne Geräte-ID kein Umgehen des Limits");
});

test("Ungültig: gefälscht, fremdes Produkt, unbezahlt, erstattet, gesperrt, abgelaufen", async () => {
  const w = welt(); w.kauf();
  const { key } = await w.post("/verify", { session: "cs_test_a1", device: G(1) });
  const v = (k = key) => w.post("/validate", { key: k, device: G(1) });
  assert.equal((await v(key.slice(0, -1) + (key.endsWith("A") ? "B" : "A"))).error, "unknown");
  assert.equal((await v(key.replace("a1", "b2"))).error, "unknown");
  w.kauf("cs_test_fremd", { metadata: {} });
  assert.equal((await w.post("/verify", { session: "cs_test_fremd", device: G(1) })).s, 404);
  w.kauf("cs_test_offen", { payment_status: "unpaid" });
  assert.equal((await w.post("/verify", { session: "cs_test_offen", device: G(1) })).s, 402);
  w.kauf("cs_test_a1", { payment_intent: { latest_charge: { refunded: true } } });
  assert.equal((await v()).error, "refunded");
  w.kauf();
  const lic = JSON.parse(w.kv.get("lic:cs_test_a1"));
  w.kv.set("lic:cs_test_a1", JSON.stringify({ ...lic, blocked: true }));
  assert.equal((await v()).error, "blocked");
  w.kv.set("lic:cs_test_a1", JSON.stringify({ ...lic, activatedAt: "2026-01-01T00:00:00.000Z" }));
  assert.equal((await v()).error, "expired");
  w.kv.set("lic:cs_test_a1", JSON.stringify({ ...lic, until: "2099-01-01" }));
  assert.equal((await v()).until, "2099-01-01");
});

test("Webhook: Mail auch ohne Rückkehr, Laufzeit startet nicht, keine zweite Mail", async () => {
  const w = welt(); w.kauf();
  const ev = { data: { object: { id: "cs_test_a1" } } };
  assert.equal((await w.post("/stripe", ev)).ok, true);
  assert.equal(JSON.parse(w.kv.get("lic:cs_test_a1")).activatedAt, undefined);
  await w.post("/stripe", ev);
  const r = await w.post("/verify", { session: "cs_test_a1", device: G(1) });
  assert.equal(r.mailed, true);
  assert.equal(w.mails.length, 1);
  w.kauf("cs_test_fremd", { metadata: {} });
  await w.post("/stripe", { data: { object: { id: "cs_test_fremd" } } });
  assert.equal(w.mails.length, 1);
  const k = welt({ mailKaputt: true }); k.kauf();
  assert.equal((await k.post("/stripe", ev)).s, 503, "Stripe soll es noch einmal versuchen");
});

test("Schlüssel vergessen: nur eigene gültige Käufe, Antwort verrät nichts, höchstens 3 am Tag", async () => {
  const w = welt();
  w.kauf("cs_test_fremd", { metadata: {} });
  w.kauf("cs_test_erst", { payment_intent: { latest_charge: { refunded: true } } });
  assert.deepEqual(await w.post("/recover", { email: "kunde@example.de" }), { s: 200, ok: true });
  assert.equal(w.mails.length, 0);
  w.kauf();
  for (let i = 0; i < 4; i++) assert.equal((await w.post("/recover", { email: "Kunde@example.de" })).ok, true);
  assert.equal(w.mails.length, 2);
  assert.match(w.mails[0].felder.kh_lizenz, /^KH\.cs_test_a1\./);
  assert.ok(![...w.kv.keys()].some((k) => k.includes("kunde")), "keine Adresse im Klartext im Zähler");
  assert.equal((await w.post("/recover", { email: "quatsch" })).s, 400);
});

test("Widerruf: gespeichert, bestätigt, Kopie an Kontakt, auch wenn die Mail scheitert", async () => {
  const w = welt(), b = { name: "Kim Beispiel", bestellung: "Kauf vom 28.12.2026", email: "kim@example.de" };
  const r = await w.post("/widerruf", b, { "CF-Connecting-IP": "1.2.3.4" });
  assert.equal(r.ok, true);
  assert.match(r.zeit, /^\d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr$/);
  assert.deepEqual(w.mails.map((m) => [m.an, m.gruppe]), [["kim@example.de", "3"], ["kontakt@klarheizen.de", "3"]]);
  assert.equal(w.mails[0].felder.kh_widerruf_zeit, r.zeit);
  assert.equal([...w.kv.keys()].filter((k) => k.startsWith("wid:")).length, 1);
  assert.equal((await w.post("/widerruf", { ...b, name: "" })).s, 400);
  assert.equal((await w.post("/widerruf", { ...b, name: "Schau auf https://x.de" })).s, 400);
  const k = welt({ mailKaputt: true }), r2 = await k.post("/widerruf", b);
  assert.deepEqual([r2.ok, r2.mailed], [true, false]);
  assert.equal([...k.kv.keys()].filter((x) => x.startsWith("wid:")).length, 1);
});

test("CORS nur für klarheizen.de, nur POST", async () => {
  const w = welt();
  const r = await worker.fetch(new Request("https://w.test/validate", { method: "OPTIONS", headers: { Origin: "https://boese.example" } }), w.env);
  assert.equal(r.headers.get("Access-Control-Allow-Origin"), "https://klarheizen.de");
  assert.equal((await worker.fetch(new Request("https://w.test/validate"), w.env)).status, 405);
});

test("Preis, Laufzeit und Geräte stimmen überall überein", () => {
  assert.equal(Number(toml.PRICE_CENT), C.price * 100);
  assert.equal(Number(toml.INTRO_CENT || 0), C.introPrice * 100);
  assert.equal(toml.INTRO_UNTIL, C.introUntil);
  assert.equal(Number(toml.ACCESS_DAYS), C.accessDays);
  assert.equal(Number(toml.MAX_DEVICES), C.maxDevices);
  assert.equal(toml.LIVE === "1", !C.test);
  for (const p of ["pro/index.html", "agb.html"]) assert.ok(read(p).includes(`${C.accessDays} Tage`), p);
  assert.ok(read("pro/index.html").includes(`${C.price}&nbsp;€`));
  assert.ok(read("index.html").includes(`${C.price}&nbsp;€`));
});

test("Kaufseiten sind aktuell gebaut und halten die Regeln", () => {
  const out = JSON.parse(execFileSync("python3", ["-c", "import sys,json; sys.path.insert(0,'scripts'); from build_kauf import seiten; print(json.dumps(seiten()))"], { cwd: root }).toString());
  for (const [p, html] of Object.entries(out)) {
    assert.equal(read(p), html, `${p}: python3 scripts/build_kauf.py ausführen`);
    const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ");
    assert.ok(!/[–—]/.test(text), p + ": Gedankenstriche");
    assert.ok(!/Newsletter|Warteliste|Rendite/i.test(text), p);
    assert.ok(html.includes('href="/vertrag-widerrufen/"'), p);
    if (C.test || !C.api) assert.ok(html.includes('content="noindex"'), p + ": vor dem Livegang nicht indexieren");
  }
});
