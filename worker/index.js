/* klarheizen Pro – Kauf und Freischaltung über Stripe Checkout (Manuel ist Verkäufer, Stripe nur Zahlungsdienst).
   Läuft als Cloudflare Worker. Der Lizenzschlüssel enthält die Stripe-Checkout-ID und eine Signatur.

   POST /checkout  {}                    → { url }              Bezahlseite
   POST /verify    { session, device }   → { key, email, until } nach dem Kauf: bezahlt? Schlüssel ausgeben, Gerät eintragen, Mail auslösen
   POST /validate  { key, device }       → { ok, email, until } Signatur, bezahlt, nicht erstattet, nicht gesperrt, nicht abgelaufen, Gerätelimit
   POST /recover   { email }             → { ok }               Schlüssel noch einmal per Mail (die Antwort verrät nicht, ob es einen Kauf gibt)
   POST /stripe    (Stripe-Webhook checkout.session.completed) → { ok }  schickt den Schlüssel auch, wenn der Käufer nach dem Bezahlen nicht zurückkommt
   POST /widerruf  { name, bestellung, email } → { ok, zeit, mailed } Widerrufsfunktion nach § 356a BGB: speichern, Eingang per Mail bestätigen

   Test und Betrieb: LIVE = "0" nimmt nur Stripe-Testschlüssel (sk_test_, rk_test_) und Testkäufe (cs_test_), LIVE = "1" nur echte.
   Produkt-Kennung: Jeder Kauf trägt metadata.produkt = klarheizen-pro. Käufe anderer Produkte im selben Stripe-Konto schalten nichts frei.

   KV LICENSES:  "lic:<checkout-id>" → { devices: [..], email: "m•••@example.de", mailed, blocked, activatedAt, until (optional) }
                 "wid:<zeit>-<zufall>" → { name, bestellung, email, zeit }, 3 Jahre gespeichert
                 "rec:<hash>", "rl:<hash>", "rlday:<datum>" → Zähler gegen Missbrauch, 2 Tage gespeichert (Hash aus Mail oder IP, Datum, LICENSE_SECRET)
   Sperren: im Cloudflare-Dashboard unter Workers KV den Eintrag lic:<checkout-id> öffnen und "blocked": true setzen.
   Verlängern: dort "until": "JJJJ-MM-TT" setzen (letzter gültiger Tag). Gerät freigeben: Eintrag aus "devices" löschen.

   Geheimnisse: STRIPE_SECRET_KEY, LICENSE_SECRET, MAILERLITE_API_KEY (ohne diesen geht keine Mail raus) */

const PRODUKT = "klarheizen-pro";
const enc = new TextEncoder();

function cors(req, env) {
  const origin = req.headers.get("Origin") || "";
  const allowed = String(env.ALLOWED_ORIGINS || env.SITE).split(",").map((s) => s.trim());
  return {
    "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}
const json = (req, env, body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(req, env) } });

const isLive = (env) => env.LIVE === "1";
// Schützt vor echten Abbuchungen im Test und vor Testkäufen im Betrieb
function keyFits(env) {
  return new RegExp(`^(sk|rk)_${isLive(env) ? "live" : "test"}_`).test(String(env.STRIPE_SECRET_KEY || ""));
}
const SESSION = (env) => new RegExp(`^cs_${isLive(env) ? "live" : "test"}_[A-Za-z0-9]+$`);

async function stripe(env, method, path, params) {
  if (!keyFits(env)) throw new Error("Stripe-Schlüssel passt nicht zu LIVE");
  const headers = { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` };
  let url = `https://api.stripe.com/v1/${path}`, body;
  if (params) {
    const form = new URLSearchParams(params).toString();
    if (method === "GET") url += `?${form}`;
    else { body = form; headers["Content-Type"] = "application/x-www-form-urlencoded"; }
  }
  const r = await fetch(url, { method, headers, body });
  const data = await r.json();
  if (!r.ok) throw Object.assign(new Error((data.error && data.error.message) || `Stripe ${r.status}`), { status: r.status });
  return data;
}

async function hmac(env, text) {
  if (!env.LICENSE_SECRET) throw new Error("LICENSE_SECRET fehlt");
  const key = await crypto.subtle.importKey("raw", enc.encode(env.LICENSE_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(text)));
  return btoa(String.fromCharCode(...mac.slice(0, 12))).replace(/\+/g, "-").replace(/\//g, "_");
}
const makeKey = async (env, id) => `KH.${id}.${await hmac(env, "lic|" + id)}`;
async function parseKey(env, key) {
  const m = /^KH\.(cs_[A-Za-z0-9_]+)\.([A-Za-z0-9_-]{16})$/.exec(String(key || "").trim());
  if (!m || !SESSION(env).test(m[1])) return null;
  return (await hmac(env, "lic|" + m[1])) === m[2] ? m[1] : null;
}

// m•••@example.de: erkennbar für den Käufer, für andere nicht vollständig lesbar
function maskEmail(e) {
  const [u, d] = String(e || "").split("@");
  return u && d ? `${u[0]}•••@${d}` : "";
}
const validEmail = (e) => /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(e) && e.length <= 200;
const validDevice = (d) => /^[A-Za-z0-9-]{8,64}$/.test(String(d || ""));
const today = () => new Date().toISOString().slice(0, 10);

const isOurs = (s) => !!(s.metadata && s.metadata.produkt === PRODUKT);
// Unser Kauf, bezahlt, nicht erstattet und ohne Rückbuchung? Liefert auch die Käufer-Adresse.
async function paidSession(env, id) {
  let s;
  try { s = await stripe(env, "GET", `checkout/sessions/${encodeURIComponent(id)}`, { "expand[]": "payment_intent.latest_charge" }); }
  catch (e) { if (e.status === 404) return { ok: false, reason: "unknown" }; throw e; }
  if (!isOurs(s)) return { ok: false, reason: "unknown" };
  if (s.payment_status !== "paid") return { ok: false, reason: "unpaid" };
  const charge = s.payment_intent && s.payment_intent.latest_charge;
  if (charge && (charge.refunded || charge.disputed)) return { ok: false, reason: "refunded" };
  return { ok: true, email: (s.customer_details && s.customer_details.email) || "" };
}

const getLic = async (env, id) => (await env.LICENSES.get(`lic:${id}`, "json")) || { devices: [] };
const putLic = (env, id, lic) => env.LICENSES.put(`lic:${id}`, JSON.stringify(lic));

// Laufzeit ab der ersten Freischaltung, liefert den letzten gültigen Tag (JJJJ-MM-TT)
function access(env, lic) {
  if (!lic.activatedAt) { lic.activatedAt = new Date().toISOString(); lic.changed = true; }
  if (lic.until) return lic.until;
  return new Date(Date.parse(lic.activatedAt) + (Number(env.ACCESS_DAYS || 90) - 1) * 86400000).toISOString().slice(0, 10);
}
// Zustand des Schlüssels; trägt das Gerät ein, solange das Limit nicht erreicht ist
function admit(env, lic, device, until) {
  if (lic.blocked) return "blocked";
  if (today() > until) return "expired";
  if (!validDevice(device)) return "device";
  if (lic.devices.includes(device)) return "ok";
  if (lic.devices.length >= Number(env.MAX_DEVICES || 3)) return "limit";
  lic.devices.push(device); lic.changed = true;
  return "ok";
}

// Zähler mit Grenze; true = Grenze erreicht
async function overLimit(env, k, max) {
  const n = Number((await env.LICENSES.get(k)) || 0);
  if (n >= max) return true;
  await env.LICENSES.put(k, String(n + 1), { expirationTtl: 172800 });
  return false;
}

/* MailerLite: Adresse mit Feldern in eine Gruppe eintragen, die Automatisierung dieser Gruppe verschickt die Mail.
   Erst austragen, dann eintragen, damit sie auch beim zweiten Mal startet. Ein Fehler hier darf den Kauf nicht aufhalten. */
async function mail(env, email, group, fields) {
  if (!env.MAILERLITE_API_KEY || !group || !email) return false;
  try {
    const h = { Authorization: `Bearer ${env.MAILERLITE_API_KEY}`, "Content-Type": "application/json", Accept: "application/json" };
    const base = "https://connect.mailerlite.com/api/subscribers";
    const r = await fetch(base, { method: "POST", headers: h, body: JSON.stringify({ email, fields }) });
    if (!r.ok) return false;
    const id = (await r.json()).data.id;
    await fetch(`${base}/${id}/groups/${group}`, { method: "DELETE", headers: h });
    return (await fetch(`${base}/${id}/groups/${group}`, { method: "POST", headers: h })).ok;
  } catch (e) { return false; }
}

async function checkout(env) {
  const intro = env.INTRO_CENT && env.INTRO_UNTIL && today() <= env.INTRO_UNTIL;
  const s = await stripe(env, "POST", "checkout/sessions", {
    mode: "payment",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "eur",
    "line_items[0][price_data][unit_amount]": intro ? env.INTRO_CENT : env.PRICE_CENT,
    "line_items[0][price_data][product_data][name]": "klarheizen Pro",
    "line_items[0][price_data][product_data][description]": `Angebots-Check für deine Wärmepumpe als Bericht. ${env.ACCESS_DAYS} Tage Zugang, bis zu ${env.MAX_DEVICES} Geräte, kein Abo.`,
    "metadata[produkt]": PRODUKT,
    "payment_intent_data[metadata][produkt]": PRODUKT,
    "payment_intent_data[description]": "klarheizen Pro",
    // Manuel verkauft selbst, Stripe ist nur Zahlungsdienst: Managed Payments ausdrücklich aus
    "managed_payments[enabled]": "false",
    locale: "de",
    submit_type: "pay",
    // Pflicht-Häkchen: sofortige Freischaltung, Widerrufsrecht erlischt (§ 356 Abs. 5 BGB).
    // Braucht im Stripe-Dashboard unter „Öffentliche Details“ die Adresse der AGB.
    "consent_collection[terms_of_service]": "required",
    "custom_text[terms_of_service_acceptance][message]": `Ich möchte, dass klarheizen Pro sofort freigeschaltet wird, und weiß, dass mein [Widerrufsrecht](${env.SITE}/widerruf.html) damit erlischt. Es gelten die [AGB](${env.SITE}/agb.html).`,
    "custom_text[submit][message]": "Mit „Bezahlen“ bestellst du klarheizen Pro zahlungspflichtig. Verkäufer ist Manuel Maurer, Krefeld (Kleinunternehmer, keine Umsatzsteuer nach § 19 UStG).",
    success_url: `${env.SITE}/pro/?kauf={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.SITE}/pro/`,
  });
  return [{ url: s.url }];
}

const UNGUELTIG = { unknown: ["Diesen Kauf finde ich nicht.", 404], refunded: ["Dieser Kauf wurde erstattet.", 410], unpaid: ["Die Zahlung ist noch nicht abgeschlossen.", 402] };

async function verify(env, body) {
  const id = String(body.session || "");
  if (!SESSION(env).test(id)) return [{ error: "Ungültige Kauf-ID" }, 400];
  const p = await paidSession(env, id);
  if (!p.ok) return [{ error: UNGUELTIG[p.reason][0] }, UNGUELTIG[p.reason][1]];
  const key = await makeKey(env, id), lic = await getLic(env, id);
  const until = access(env, lic), st = admit(env, lic, body.device, until);
  if (!lic.email) { lic.email = maskEmail(p.email); lic.changed = true; }
  if (!lic.mailed && await mail(env, p.email, env.ML_GROUP_BUYERS, { kh_lizenz: key })) { lic.mailed = true; lic.changed = true; }
  if (lic.changed) { delete lic.changed; await putLic(env, id, lic); }
  if (st === "blocked") return [{ error: "Dieser Schlüssel ist gesperrt." }, 410];
  if (st === "expired") return [{ error: "Dieser Schlüssel ist abgelaufen.", until }, 410];
  if (st === "device") return [{ error: "Geräte-ID fehlt" }, 400];
  // Limit erreicht: Der Käufer bekommt seinen Schlüssel zu sehen, dieses Gerät wird aber nicht freigeschaltet
  return [{ key, email: lic.email, mailed: !!lic.mailed, limit: st === "limit", until }];
}

/* Webhook von Stripe. Vom Inhalt zählt nur die Checkout-ID, der Kauf wird bei Stripe nachgefragt. Eine gefälschte
   Anfrage kann deshalb höchstens die ohnehin fällige Kauf-Mail an den Käufer auslösen. Die Laufzeit beginnt hier nicht. */
async function webhook(env, body) {
  const id = String((body.data && body.data.object && body.data.object.id) || "");
  if (!SESSION(env).test(id)) return [{ ok: true }];
  const p = await paidSession(env, id);
  if (!p.ok) return [{ ok: true }];
  const lic = await getLic(env, id);
  if (lic.mailed) return [{ ok: true }];
  if (!(await mail(env, p.email, env.ML_GROUP_BUYERS, { kh_lizenz: await makeKey(env, id) }))) return [{ ok: false }, 503]; // Stripe versucht es später noch einmal
  await putLic(env, id, { ...(await getLic(env, id)), email: maskEmail(p.email), mailed: true });
  return [{ ok: true }];
}

async function validate(env, body) {
  const id = await parseKey(env, body.key);
  if (!id) return [{ ok: false, error: "unknown" }, 404];
  const p = await paidSession(env, id);
  if (!p.ok) return [{ ok: false, error: p.reason }, UNGUELTIG[p.reason][1]];
  const lic = await getLic(env, id), until = access(env, lic), st = admit(env, lic, body.device, until);
  if (!lic.email) { lic.email = maskEmail(p.email); lic.changed = true; }
  if (lic.changed) { delete lic.changed; await putLic(env, id, lic); }
  if (st === "ok") return [{ ok: true, email: lic.email, until }];
  if (st === "limit") return [{ ok: false, error: "limit", max: Number(env.MAX_DEVICES || 3) }, 409];
  return [{ ok: false, error: st, until }, st === "device" ? 400 : 410];
}

async function recover(env, body) {
  const email = String(body.email || "").trim().toLowerCase();
  if (!validEmail(email)) return [{ error: "Bitte gib eine gültige E-Mail-Adresse ein." }, 400];
  // höchstens 3 Anfragen je Adresse und Tag
  if (await overLimit(env, `rec:${await hmac(env, `rec|${email}|${today()}`)}`, 3)) return [{ ok: true }];
  const list = await stripe(env, "GET", "checkout/sessions", { "customer_details[email]": email, status: "complete", limit: "100" });
  for (const s of (list.data || []).filter((x) => isOurs(x) && x.payment_status === "paid")) {
    // neuester Kauf, der nicht erstattet ist
    if (!(await paidSession(env, s.id)).ok) continue;
    await mail(env, email, env.ML_GROUP_RESEND || env.ML_GROUP_BUYERS, { kh_lizenz: await makeKey(env, s.id) });
    break;
  }
  return [{ ok: true }];
}

// Uhrzeit für Menschen: 28.12.2026, 08:15 Uhr
const zeitText = (d) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(d) + " Uhr";

/* Widerrufsfunktion (§ 356a BGB). Nimmt jede Erklärung an und prüft nicht, ob das Widerrufsrecht noch besteht;
   das entscheidet Manuel. Gespeichert wird vor der Mail, damit keine Erklärung verloren geht. */
async function widerruf(req, env, body) {
  const clean = (v, max) => String(v || "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
  const name = clean(body.name, 100), bestellung = clean(body.bestellung, 200), email = String(body.email || "").trim();
  if (!name) return [{ error: "Bitte gib deinen Namen an." }, 400];
  if (!bestellung) return [{ error: "Bitte gib an, welchen Kauf du widerrufst." }, 400];
  if (!validEmail(email)) return [{ error: "Bitte gib eine gültige E-Mail-Adresse an." }, 400];
  // Die Bestätigung enthält eingetippten Text: ohne Links, damit niemand darüber Werbung verschickt
  if (/https?:|www\./i.test(name + " " + bestellung)) return [{ error: "Bitte ohne Links ausfüllen." }, 400];
  const ip = req.headers.get("CF-Connecting-IP") || "";
  if (await overLimit(env, `rl:${await hmac(env, `wid|${ip}|${today()}`)}`, 5) || await overLimit(env, `rlday:${today()}`, 200))
    return [{ error: `Heute kamen von hier schon mehrere Erklärungen. Schick deinen Widerruf bitte per Mail an ${env.KONTAKT}.` }, 429];
  const now = new Date(), zeit = zeitText(now);
  const zufall = [...crypto.getRandomValues(new Uint8Array(4))].map((b) => b.toString(16).padStart(2, "0")).join("");
  await env.LICENSES.put(`wid:${now.toISOString()}-${zufall}`, JSON.stringify({ name, bestellung, email, zeit }), { expirationTtl: 3 * 366 * 86400 });
  const f = { kh_widerruf_name: name, kh_widerruf_kauf: bestellung, kh_widerruf_mail: email, kh_widerruf_zeit: zeit };
  const mailed = await mail(env, email, env.ML_GROUP_WIDERRUF, f);
  await mail(env, env.KONTAKT, env.ML_GROUP_WIDERRUF, f);
  return [{ ok: true, zeit, mailed }];
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req, env) });
    if (req.method !== "POST") return json(req, env, { error: "Nur POST" }, 405);
    let body = {};
    try { body = (await req.json()) || {}; } catch (e) {}
    try {
      const path = new URL(req.url).pathname;
      const r = path === "/checkout" ? await checkout(env)
        : path === "/verify" ? await verify(env, body)
        : path === "/validate" ? await validate(env, body)
        : path === "/recover" ? await recover(env, body)
        : path === "/stripe" ? await webhook(env, body)
        : path === "/widerruf" ? await widerruf(req, env, body)
        : [{ error: "Unbekannter Pfad" }, 404];
      return json(req, env, r[0], r[1]);
    } catch (e) {
      console.error(e.message);
      return json(req, env, { error: "Der Dienst ist gerade nicht erreichbar. Bitte versuch es gleich noch einmal." }, 502);
    }
  },
};
