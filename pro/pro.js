/* pro/pro.js – Seite /pro/: Eingaben, Kauf über Stripe (worker/index.js), Lizenzschlüssel, Bericht.
   Rechnet nichts selbst, der Bericht kommt aus pro/bericht.js und heat.js. Eingaben bleiben in diesem Browser. */
(function () {
  "use strict";
  var C = window.KH_PRO, H = window.HEAT, W = window.WETTER, B = window.KH_BERICHT, Q = H.QUELLEN;
  var $ = function (id) { return document.getElementById(id); };
  var KONTAKT = "kontakt@klarheizen.de";
  var nf1 = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function store(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function today() { return new Date().toISOString().slice(0, 10); }
  function dateDe(iso) { return iso ? iso.split("-").reverse().join(".") : ""; }
  function say(el, text, err) { el.textContent = text; el.className = "kf-msg" + (err ? " err" : ""); el.hidden = !text; }

  // ---------- Eingaben (gleiche Felder wie auf der Startseite, dazu das Gerät) ----------
  var W0 = W["0"], letzter = +W0.y0.slice(0, 4) * 12 + (+W0.y0.slice(5, 7) - 1) + W0.y.length - 1;
  for (var j = Math.floor(letzter / 12); j >= +W0.y0.slice(0, 4); j--) {
    var o = document.createElement("option"); o.value = o.textContent = j; $("ende-j").appendChild(o);
  }
  $("pGas").placeholder = nf1.format(Q.preisGas.v);
  var felder = [].slice.call(document.querySelectorAll("#f input, #f select, #fa input, #fa select"));
  function val(id) { var v = $(id).value.trim(); return v === "" ? NaN : +v; }
  function radio(n) { return document.querySelector('input[name="' + n + '"]:checked').value; }
  function haus() {
    var plz = $("plz").value.trim(), ok = /^[0-9]{5}$/.test(plz);
    return {
      traeger: radio("traeger"), menge: val("menge"), kessel: $("kessel").value, ww: $("ww").checked, wp: radio("wp"),
      region: !ok ? "4" : W[plz.slice(0, 2)] ? plz.slice(0, 2) : plz[0], tnorm: val("tnorm"),
      ende: $("ende-j").value && $("ende-m").value ? $("ende-j").value + "-" + $("ende-m").value : null, jahre: +$("jahre").value,
      zaehler: $("zaehler").value, preisStrom: val("pStrom"), preisGas: val("pGas"), preisOel: val("pOel"), grundGas: val("gGas"), grundWP: val("gWP")
    };
  }
  function angebot() {
    return { kw: val("a-kw"), preis: val("a-preis"), foerderung: val("a-foe"), vorlauf: val("a-vl"), geraet: $("a-geraet").value.trim(),
      selbst: $("a-selbst").checked, alt20: $("a-alt20").checked, einkommen: $("a-eink").value };
  }
  function merken() {
    var d = {};
    felder.forEach(function (el) {
      if (el.type === "radio") { if (el.checked) d[el.name] = el.value; }
      else d[el.id] = el.type === "checkbox" ? el.checked : el.value;
    });
    store("kh-pro-eingabe", d);
  }
  function holen() {
    var d = load("kh-pro-eingabe"); if (!d) return;
    felder.forEach(function (el) {
      if (el.type === "radio") { if (d[el.name] !== undefined) el.checked = d[el.name] === el.value; }
      else if (d[el.id] !== undefined) { if (el.type === "checkbox") el.checked = !!d[el.id]; else el.value = d[el.id]; }
    });
  }

  var offen = false; // Bericht freigeschaltet?
  function update() {
    var oel = radio("traeger") === "oel", eigen = $("zaehler").value === "eigen";
    $("menge-l").textContent = oel ? "Ölverbrauch im Jahr in Litern" : "Gasverbrauch im Jahr in kWh";
    $("menge").step = oel ? "50" : "100";
    $("pGas-f").hidden = $("gGas-f").hidden = oel; $("pOel-f").hidden = !oel;
    $("gWP-f").hidden = !eigen; $("a-alt20-f").hidden = oel;
    $("pStrom").placeholder = nf1.format(eigen ? Q.preisStromWP.v : Q.preisStrom.v);
    if (!offen) return;
    var p = haus(), a = angebot(), hinweis = "";
    if (!(p.menge > 0)) hinweis = "Trag deinen Verbrauch ein, dann erscheint der Bericht.";
    else if (!(a.kw > 0) || !(a.preis > 0)) hinweis = "Trag Heizleistung und Gesamtpreis aus dem Angebot ein, dann erscheint der Bericht.";
    say($("bericht-msg"), hinweis);
    $("bericht").hidden = $("drucken").hidden = !!hinweis;
    if (!hinweis) $("bericht").innerHTML = B.berichtHTML(p, a, { datum: today() }) +
      '<p class="pb-note">' + ($("plz").value.trim() === "" ? "Ohne Postleitzahl rechnet klarheizen mit dem Wetter der Region 4. " : "") + "Erstellt mit klarheizen Pro, klarheizen.de.</p>";
  }

  // ---------- Kauf ----------
  function api(path, body) {
    return fetch(C.api + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (x) { x.status = r.status; return x; }, function () { return { status: r.status }; }); });
  }
  if (/[?&]test=0/.test(location.search)) store("kh-pro-test", null);
  if (/[?&]test=1/.test(location.search)) store("kh-pro-test", true);
  var kaufbar = !!C.api && (!C.test || load("kh-pro-test") === true);
  var intro = C.introPrice > 0 && C.introUntil && today() <= C.introUntil, preis = intro ? C.introPrice : C.price;
  $("preis").textContent = preis + "\u00a0€ einmalig, kein Abo";
  $("preis-n").textContent = intro ? "Einführungspreis bis " + dateDe(C.introUntil) + ", danach " + C.price + "\u00a0€." : "";
  $("preis-n").hidden = !intro;
  $("testhinweis").hidden = !(kaufbar && C.test);
  $("schluessel").hidden = !kaufbar;
  $("noch-nicht").hidden = kaufbar; $("kauf-n").hidden = !kaufbar;
  if (kaufbar) {
    $("kaufen").disabled = false; $("kaufen").classList.remove("btn-off"); $("kaufen").textContent = "Bericht freischalten für " + preis + "\u00a0€";
    $("kaufen").addEventListener("click", function () {
      var b = this, t = b.textContent;
      merken(); b.disabled = true; b.textContent = "Bezahlseite öffnet sich";
      var fehler = function () { b.disabled = false; b.textContent = t; say($("kaufmsg"), "Die Bezahlseite ließ sich gerade nicht öffnen. Bitte versuch es gleich noch einmal.", true); };
      api("/checkout").then(function (x) { if (x.url) location.href = x.url; else fehler(); }, fehler);
    });
    // Kommt der Browser mit „Zurück“ von der Bezahlseite, ist der Knopf sonst noch gesperrt
    window.addEventListener("pageshow", function (e) { if (e.persisted) location.reload(); });
  }

  // ---------- Lizenzschlüssel ----------
  function geraet() { // zufällige Nummer für das Gerätelimit, keine Gerätedaten
    var d = load("kh-pro-geraet");
    if (!d) { d = crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2, 12); store("kh-pro-geraet", d); }
    return d;
  }
  function abgelaufen(until) {
    return "Dein Zugang ist " + (until ? "am " + dateDe(until) + " " : "") + "abgelaufen (" + C.accessDays + " Tage ab Freischaltung). Gespeicherte PDF-Berichte bleiben deine. Fragen? " + KONTAKT;
  }
  function pruefen(key) {
    var netz = { net: true, msg: "Die Prüfung hat gerade nicht geklappt. Bitte versuch es gleich noch einmal." };
    return api("/validate", { key: key, device: geraet() }).then(function (x) {
      if (x.ok) return x;
      var m = {
        unknown: "Diesen Schlüssel kenne ich nicht. Bitte kopier ihn genau so, wie er in der Mail steht.",
        limit: "Dieser Schlüssel ist schon auf " + (x.max || C.maxDevices) + " Geräten aktiv. Hast du ein Gerät gewechselt, schreib an " + KONTAKT + ", dann gebe ich einen Platz frei.",
        expired: abgelaufen(x.until), refunded: "Dieser Kauf wurde erstattet, der Schlüssel gilt nicht mehr.",
        blocked: "Dieser Schlüssel ist gesperrt. Fragen? " + KONTAKT, unpaid: "Zu diesem Schlüssel gibt es keine abgeschlossene Zahlung."
      }[x.error];
      return m ? { msg: m } : netz;
    }, function () { return netz; });
  }
  function freischalten(l) {
    store("kh-pro-lizenz", { key: l.key, until: l.until || "", email: l.email || "" });
    offen = true;
    $("kaufbox").hidden = true; $("lizenzbox").hidden = false; $("berichtteil").hidden = false;
    $("lz-key").textContent = l.key; $("lz-bis").textContent = l.until ? "Gültig bis " + dateDe(l.until) + "." : "";
    update();
  }
  function sperren(msg) {
    store("kh-pro-lizenz", null); offen = false;
    $("kaufbox").hidden = false; $("lizenzbox").hidden = true; $("berichtteil").hidden = true; $("bericht").innerHTML = "";
    say($("kaufmsg"), msg, true);
  }
  $("lz-copy").addEventListener("click", function () {
    var b = this, r = document.createRange(), s = getSelection();
    r.selectNodeContents($("lz-key")); s.removeAllRanges(); s.addRange(r);
    if (navigator.clipboard) navigator.clipboard.writeText($("lz-key").textContent).then(function () { b.textContent = "Kopiert"; setTimeout(function () { b.textContent = "Schlüssel kopieren"; }, 1800); }, function () {});
  });
  $("keyform").addEventListener("submit", function (e) {
    e.preventDefault();
    var key = $("key").value.trim(), b = $("keybtn");
    if (!key) { say($("keymsg"), "Bitte gib deinen Lizenzschlüssel ein.", true); return; }
    b.disabled = true;
    pruefen(key).then(function (x) {
      b.disabled = false;
      if (x.ok) { say($("keymsg"), ""); say($("kaufmsg"), ""); freischalten({ key: key, until: x.until, email: x.email }); } else say($("keymsg"), x.msg, true);
    });
  });
  $("recform").addEventListener("submit", function (e) {
    e.preventDefault();
    var b = $("recbtn"), m = $("recmsg"); b.disabled = true;
    var fehler = function (x) { b.disabled = false; say(m, (x && x.error) || "Das hat gerade nicht geklappt. Bitte versuch es gleich noch einmal.", true); };
    api("/recover", { email: $("recmail").value.trim() }).then(function (x) {
      if (!x.ok) return fehler(x);
      b.disabled = false; say(m, "Gibt es zu dieser Adresse einen Kauf, kommt der Schlüssel in wenigen Minuten per Mail. Schau auch im Spam-Ordner nach.");
    }, fehler);
  });

  // Zurück von Stripe: Kauf prüfen, Schlüssel holen
  function nachKauf(id) {
    history.replaceState(null, "", location.pathname);
    say($("kaufmsg"), "Danke. Dein Kauf wird geprüft.");
    var versuche = 0;
    var nochmal = function (text) { say($("kaufmsg"), text + " Lad die Seite in einer Minute neu, dein Kauf geht nicht verloren. Sonst schreib an " + KONTAKT + ".", true); history.replaceState(null, "", location.pathname + "?kauf=" + id); };
    (function los() {
      api("/verify", { session: id, device: geraet() }).then(function (x) {
        if (x.key && x.limit) { say($("kaufmsg"), "Dein Kauf ist bezahlt, der Schlüssel ist aber schon auf " + C.maxDevices + " Geräten aktiv. Schreib an " + KONTAKT + ", dann gebe ich einen Platz frei.", true); return; }
        if (x.key) {
          freischalten(x);
          say($("kaufmsg"), "Danke für deinen Kauf. Der Bericht ist freigeschaltet." + (x.mailed ? " Deinen Schlüssel bekommst du auch per Mail." : " Bitte kopier dir deinen Schlüssel, die Mail dazu ging gerade nicht raus."));
        } else if (x.status === 402 && ++versuche < 5) setTimeout(los, 3000);
        else nochmal(x.error || "Der Kauf ließ sich gerade nicht prüfen.");
      }, function () { nochmal("Keine Verbindung zur Prüfung."); });
    })();
  }

  holen();
  felder.forEach(function (el) { ["input", "change"].forEach(function (t) { el.addEventListener(t, function () { merken(); update(); }); }); });
  document.querySelectorAll("#f, #fa").forEach(function (f) { f.addEventListener("submit", function (e) { e.preventDefault(); }); });
  $("drucken").addEventListener("click", function () { window.print(); });
  window.addEventListener("beforeprint", function () { document.querySelectorAll("#bericht details").forEach(function (d) { d.open = true; }); });

  var kauf = /[?&]kauf=(cs_[A-Za-z0-9_]+)/.exec(location.search), link = /[#&]lizenz=([^&]+)/.exec(location.hash), lz = load("kh-pro-lizenz");
  if (C.api && kauf) nachKauf(kauf[1]);
  else if (C.api && lz && lz.key) {
    if (lz.until && today() > lz.until) sperren(abgelaufen(lz.until));
    else {
      // Gleich freischalten und nachprüfen: Ohne Verbindung bleibt der Bericht offen, ein ungültiger Schlüssel sperrt ihn
      freischalten(lz);
      pruefen(lz.key).then(function (x) { if (x.ok) freischalten({ key: lz.key, until: x.until, email: x.email }); else if (!x.net) sperren(x.msg); });
    }
  } else if (C.api && link) { // Link aus der Mail: /pro/#lizenz=KH… (der Teil nach # geht an keinen Server)
    history.replaceState(null, "", location.pathname);
    $("schluessel").hidden = false; $("schluessel").open = true; $("key").value = decodeURIComponent(link[1]);
    $("keyform").requestSubmit();
  }
  update();
})();
