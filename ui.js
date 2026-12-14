/* ui.js – Oberfläche des Rechners. Rechnet nichts selbst, alles kommt aus heat.js. */
(function () {
  "use strict";
  var H = window.HEAT, W = window.WETTER, Q = H.QUELLEN;
  var $ = function (id) { return document.getElementById(id); };
  var nf0 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });
  var nf1 = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  var r100 = function (v) { return nf0.format(Math.round(v / 100) * 100); };
  var r10 = function (v) { return nf0.format(Math.round(v / 10) * 10); };
  var val = function (id) { var v = $(id).value.trim(); return v === "" ? NaN : +v; };
  var radio = function (n) { return document.querySelector('input[name="' + n + '"]:checked').value; };

  $("pStrom").placeholder = nf1.format(Q.preisStrom.v);
  $("pGas").placeholder = nf1.format(Q.preisGas.v);

  // Jahre für das Ende der Abrechnung: so weit die Wetterdaten reichen
  var W0 = W["0"], erstes = +W0.y0.slice(0, 4), letztesM = +W0.y0.slice(0, 4) * 12 + (+W0.y0.slice(5, 7) - 1) + W0.y.length - 1;
  for (var j = Math.floor(letztesM / 12); j >= erstes; j--) {
    var o = document.createElement("option"); o.value = o.textContent = j; $("ende-j").appendChild(o);
  }
  var MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  var mText = function (ym) { return MONATE[+ym.slice(5, 7) - 1] + " " + ym.slice(0, 4); };

  function eingaben() {
    var plz = $("plz").value.trim();
    var ok = /^[0-9]{5}$/.test(plz);
    // PLZ-Gebiet (zwei Ziffern), wenn es Wetterdaten dafür gibt, sonst die große Region (erste Ziffer)
    var region = !ok ? "4" : W[plz.slice(0, 2)] ? plz.slice(0, 2) : plz[0];
    return {
      traeger: radio("traeger"), menge: val("menge"), kessel: $("kessel").value, ww: $("ww").checked,
      region: region, plzOk: ok, tnorm: val("tnorm"), wp: radio("wp"),
      ende: $("ende-j").value && $("ende-m").value ? $("ende-j").value + "-" + $("ende-m").value : null,
      jahre: +$("jahre").value, zaehler: $("zaehler").value,
      vorlauf: val("a-vl"),
      preisStrom: val("pStrom"), preisGas: val("pGas"), preisOel: val("pOel"), grundGas: val("gGas"), grundWP: val("gWP")
    };
  }

  var LAMP = { g: "grün", y: "gelb", r: "rot" };
  function setLamp(k, f, why) {
    var row = document.querySelector('.ampel-row[data-k="' + k + '"]');
    var lamps = row.querySelector(".lamps");
    lamps.querySelectorAll(".lamp").forEach(function (l) { l.classList.remove("on"); });
    if (f && LAMP[f]) lamps.querySelector(".lamp." + f).classList.add("on");
    lamps.setAttribute("aria-label", LAMP[f] || "grau");
    row.querySelector(".ampel-why").textContent = why || "";
  }

  function update() {
    var p = eingaben(), oel = p.traeger === "oel";
    $("menge-l").textContent = oel ? "Ölverbrauch im Jahr in Litern" : "Gasverbrauch im Jahr in kWh";
    $("menge").step = oel ? "50" : "100";
    $("pGas-f").hidden = oel; $("pOel-f").hidden = !oel; $("gGas-f").hidden = oel;
    $("gWP-f").hidden = p.zaehler !== "eigen";
    $("pStrom").placeholder = nf1.format(p.zaehler === "eigen" ? Q.preisStromWP.v : Q.preisStrom.v);
    $("a-alt20-f").hidden = oel;
    $("o-alt-l").textContent = oel ? "Öl im mittleren Jahr" : "Gas im mittleren Jahr";

    var warn = $("o-warn"); warn.hidden = true;
    if (!(p.menge > 0)) { leer("Trag deinen Verbrauch ein."); return; }
    var r = H.rechne(p);
    if (!r.ok) { leer("Bei diesem Verbrauch bleibt nach dem Warmwasser keine Raumwärme übrig. Stimmt die Einheit?"); return; }

    $("o-hl").textContent = nf1.format(r.heizlast);
    $("o-hl-sub").textContent = "bei " + nf1.format(r.tnorm) + " °C Normaußentemperatur" +
      (p.tnorm === p.tnorm ? " (deine Eingabe)" : (p.region.length === 2 ? ", PLZ-Gebiet " : ", Region ") + p.region + ": " + r.region.split(",")[0]) +
      ". An rund " + r100(r.stundenUeberHalb) + " Stunden im Jahr braucht dein Haus mehr als die Hälfte davon.";
    $("o-w").textContent = r100(r.waerme);
    $("o-s").textContent = r100(r.strom);
    $("o-ka").textContent = r.kostenAlt === null ? "Ölpreis fehlt" : r10(r.kostenAlt);
    $("o-kw").textContent = r10(r.kostenWP);
    var pS = r.preisStrom, alt = oel ? "Öl" : "Gas";
    var u = $("o-urteil");
    if (r.urteil === "wp") u.textContent = "In einem mittleren Jahr kostet die Wärmepumpe rund " + r10(r.differenz) + "\u00a0€ weniger als " + alt + ".";
    else if (r.urteil === "alt") u.textContent = alt + " kostet in einem mittleren Jahr rund " + r10(-r.differenz) + "\u00a0€ weniger als die Wärmepumpe. Bei diesen Preisen spart die Wärmepumpe keine laufenden Kosten.";
    else if (r.urteil === "gleich") u.textContent = "In einem mittleren Jahr kosten beide gleich viel.";
    else u.textContent = "";
    var wtr = "";
    if (r.wetter && r.wetter.faktor) {
      var proz = Math.round((r.faktor - 1) * 100);
      wtr = "Wetter " + mText(r.wetter.von) + " bis " + mText(r.wetter.bis) + ": " +
        (proz === 0 ? "so kalt wie ein mittleres Jahr. " : Math.abs(proz) + " % " + (proz < 0 ? "weniger" : "mehr") +
        " Heizgradstunden als im mittleren Jahr, deshalb rechnet klarheizen die Raumwärme " + (proz < 0 ? "hoch. " : "herunter. "));
    } else if (!r.wetter) wtr = "Ohne Abrechnungszeitraum rechnet klarheizen, als passe dein Verbrauch zu einem mittleren Jahr. ";
    $("o-note").textContent = wtr + "Annahmen: Jahresnutzungsgrad " + nf1.format(r.eta * 100) + " %, " +
      (p.ww ? "Warmwasser " + r100(r.ww) + " kWh, " : "ohne Warmwasser, ") +
      (p.wp === "sole" ? "Erdwärme" : "Luft-Wasser") + " mit Jahresarbeitszahl " + nf1.format(r.jaz) +
      " bei " + nf0.format(r.vorlauf) + " °C Vorlauf am kältesten Tag" + (r.vorlaufEigen ? " (laut Angebot)" : " (wie im Fraunhofer-Feldtest)") +
      ", Strom " + nf1.format(pS) + " ct/kWh" +
      (oel ? (r.kostenAlt === null ? "" : ", Öl " + nf0.format(p.preisOel) + " € je 100 Liter")
        : ", Gas " + nf1.format(p.preisGas === p.preisGas ? p.preisGas : Q.preisGas.v) + " ct/kWh") +
      (p.grundGas > 0 && !oel ? ", Grundpreis Gas " + nf0.format(p.grundGas) + "\u00a0€" : "") +
      (p.grundWP > 0 && p.zaehler === "eigen" ? ", Grundpreis Wärmepumpenzähler " + nf0.format(p.grundWP) + "\u00a0€" : "") +
      ". Kosten für ein mittleres Jahr, ohne Wartung, Schornsteinfeger und Kaufpreis. Quellen unten im Rechenweg.";
    if (oel && r.kostenAlt === null) { warn.textContent = "Für den Kostenvergleich trag unter „Preise ändern“ deinen Ölpreis ein."; warn.hidden = false; }
    if (!p.plzOk && $("plz").value.trim() !== "") { warn.textContent = "Die Postleitzahl hat nicht 5 Ziffern, gerechnet wird mit Region 4."; warn.hidden = false; }
    if (r.wetter && r.wetter.fehler === "frueh") { warn.textContent = "Wetterdaten für diesen Zeitraum gibt es erst ab Ende " + mText(r.wetter.erster) + ". Gerechnet wird mit einem mittleren Jahr."; warn.hidden = false; }
    if (r.wetter && r.wetter.fehler === "spaet") { warn.textContent = "Wetterdaten reichen bis " + mText(r.wetter.letzter) + ". Gerechnet wird mit einem mittleren Jahr."; warn.hidden = false; }

    ampel(p, r);
  }

  function leer(msg) {
    ["o-hl", "o-w", "o-s", "o-ka", "o-kw"].forEach(function (id) { $(id).textContent = "…"; });
    $("o-hl-sub").textContent = ""; $("o-note").textContent = ""; $("o-urteil").textContent = "";
    var w = $("o-warn"); w.textContent = msg; w.hidden = false;
    ["leistung", "preis", "foerderung", "vorlauf"].forEach(function (k) { setLamp(k, null, ""); });
  }

  function ampel(p, r) {
    var a = { kw: val("a-kw"), preis: val("a-preis"), foerderung: val("a-foe"), vorlauf: val("a-vl"),
      selbst: $("a-selbst").checked, alt20: $("a-alt20").checked, einkommen: $("a-eink").value };
    var res = H.ampel(p, r, a);

    var l = res.leistung;
    var lt = "";
    if (l) {
      lt = "Angebot " + nf1.format(a.kw) + " kW, klarheizen " + nf1.format(r.heizlast) + " kW, also " + nf0.format(l.verh * 100) +
        " %. Grün wäre " + nf0.format(l.gruen[0] * 100) + " bis " + nf0.format(l.gruen[1] * 100) + " %.";
      if (l.verh > l.gruen[1]) lt += " Eine größere Wärmepumpe kostet meist mehr. Frag, wie die Leistung berechnet wurde.";
      if (l.verh < l.gruen[0]) lt += " Bei dieser Leistung müsste der Heizstab im mittleren Jahr bis zu rund " + r10(l.heizstab) +
        " kWh Wärme liefern, das kostet bis zu " + r10(l.heizstabKosten) + "\u00a0€ mehr Strom. Frag nach der Heizlastberechnung.";
    }
    setLamp("leistung", l && l.f, l ? lt : "Trag die Heizleistung aus dem Angebot ein.");

    var pr = res.preis;
    if (pr && pr.f === "x") setLamp("preis", null, "Für Erdwärme fehlen offene Vergleichsdaten.");
    else setLamp("preis", pr && pr.f, pr ? nf0.format(Math.round(pr.proKw)) + "\u00a0€ je kW. Üblich in dieser Leistungsklasse: bis " +
      nf0.format(pr.band) + "\u00a0€ je kW, Median aller Angebote " + nf0.format(Q.preisVZ.v.median) + "\u00a0€ je kW."
      : "Trag Preis und Heizleistung aus dem Angebot ein.");

    var fo = res.foerderung;
    if (fo) {
      var t = "Dir stehen laut deinen Angaben " + nf0.format(fo.quote) + " % zu, also " + r10(fo.zuschuss) + "\u00a0€" +
        (fo.quote === fo.deckel ? " (Höchstsatz)" : "") + ". Förderfähig sind bis " + nf0.format(fo.hoechst) + "\u00a0€.";
      if (fo.f === "r") t += " Das Angebot rechnet mit mehr.";
      if (fo.f === "y") t += " Das Angebot rechnet mit weniger, frag nach.";
      setLamp("foerderung", fo.f, t);
    } else setLamp("foerderung", null, "Trag den Gesamtpreis aus dem Angebot ein.");

    var vl = res.vorlauf, mehr = "";
    if (vl && vl.f !== "g") {
      var r35 = H.rechne(Object.assign({}, p, { vorlauf: Q.vorlauf.v[0] }));
      mehr = " Mit " + Q.vorlauf.v[0] + " °C bräuchte sie im mittleren Jahr rund " + r100(r.strom - r35.strom) + " kWh Strom weniger.";
    }
    setLamp("vorlauf", vl && vl.f, vl ? (vl.f === "g" ? "Niedrig, gut für die Jahresarbeitszahl." : vl.f === "y" ? "Machbar. Je niedriger, desto weniger Strom." + mehr : "Je höher der Vorlauf, desto mehr Strom braucht die Wärmepumpe." + mehr + " Frag, ob einzelne Heizkörper getauscht werden können.")
      : "Trag die Vorlauftemperatur aus dem Angebot ein.");
  }

  // Quellenliste aus heat.js
  var ol = $("quellen");
  Object.keys(Q).forEach(function (k) {
    var li = document.createElement("li"); li.textContent = Q[k].q; ol.appendChild(li);
  });

  document.querySelectorAll("#f input, #f select, #fa input, #fa select").forEach(function (el) {
    el.addEventListener("input", update); el.addEventListener("change", update);
  });
  update();
})();
