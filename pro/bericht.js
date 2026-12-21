/* pro/bericht.js – Bericht von klarheizen Pro (Angebots-Check). Rechnet nichts selbst, alle Zahlen kommen aus heat.js.
 * berichtHTML(p, a, opt) liefert den Bericht als HTML. p: Eingaben wie HEAT.rechne, a: Angaben aus dem Angebot wie
 * HEAT.ampel, dazu a.geraet (Hersteller und Modell, Text). opt.datum "JJJJ-MM-TT", opt.muster (Musterbericht).
 * Läuft im Browser (window.KH_BERICHT) und in Node (scripts/build_musterbericht.js, test/bericht.test.js). */
(function (root) {
  "use strict";
  var H = root.HEAT || (typeof require !== "undefined" ? require("../heat.js") : null);
  var Q = H.QUELLEN;

  var nf0 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });
  var nf1 = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function r100(v) { return nf0.format(Math.round(v / 100) * 100); }
  function r10(v) { return nf0.format(Math.round(v / 10) * 10); }
  function eur(v) { return r10(v) + "\u00a0€"; }
  function kw(v) { return nf1.format(v) + "\u00a0kW"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  function datumText(d) { return +d.slice(8, 10) + ". " + MONATE[+d.slice(5, 7) - 1] + " " + d.slice(0, 4); }
  var FARBE = { g: "grün", y: "gelb", r: "rot" };

  function lampe(f) {
    return '<span class="lamps" role="img" aria-label="' + (FARBE[f] || "grau") + '"><i class="lamp g' + (f === "g" ? " on" : "") +
      '"></i><i class="lamp y' + (f === "y" ? " on" : "") + '"></i><i class="lamp r' + (f === "r" ? " on" : "") + '"></i></span>';
  }

  /* Alle Zahlen des Berichts an einer Stelle, damit Seite und Test dieselben Werte sehen */
  function daten(p, a, datum) {
    a = Object.assign({ datum: datum }, a);
    var pp = Object.assign({}, p, { vorlauf: a.vorlauf > 0 ? a.vorlauf : p.vorlauf });
    var r = H.rechne(pp);
    var res = H.ampel(pp, r, a);
    var emp = H.empfehlung(pp, r);
    var j15 = H.jahre15(pp, r, a, res);
    var r35 = a.vorlauf > Q.vorlauf.v[0] ? H.rechne(Object.assign({}, pp, { vorlauf: Q.vorlauf.v[0] })) : null;
    return { p: pp, a: a, r: r, res: res, emp: emp, j15: j15, r35: r35, oel: p.traeger === "oel" };
  }

  /* Fragen an den Installateur, ausgewählt nach dem Ergebnis der Ampel */
  function fragen(d) {
    var r = d.r, a = d.a, res = d.res, emp = d.emp, f = [];
    var tn = nf1.format(r.tnorm) + "\u00a0°C", vl = nf0.format(r.vorlauf) + "\u00a0°C";
    var l = res.leistung;
    if (l && l.f !== "g" && l.verh > l.gruen[1])
      f.push("Wie habt ihr die Heizleistung von " + kw(a.kw) + " berechnet? Kann ich die raumweise Heizlastberechnung sehen? Nach meinem bisherigen Verbrauch braucht das Haus rund " + kw(r.heizlast) + ". Würde ein Gerät mit " + kw(emp.von) + " bis " + kw(emp.bis) + " reichen?");
    if (l && l.f !== "g" && l.verh < l.gruen[0])
      f.push("Nach meinem Verbrauch braucht das Haus am kältesten Tag rund " + kw(r.heizlast) + ". Wie viel Wärme soll der Heizstab übernehmen, und was kostet das im Jahr?");
    f.push(a.geraet ? "Wie viel Heizleistung liefert das Gerät (" + esc(a.geraet) + ") bei " + tn + " draußen und " + vl + " Vorlauf? Bitte mit dem Datenblatt." :
      "Welches Gerät ist geplant, und wie viel Heizleistung liefert es bei " + tn + " draußen und " + vl + " Vorlauf? Bitte mit dem Datenblatt.");
    var mild = emp.mild[emp.mild.length - 1];
    f.push("Bei " + nf0.format(mild.t) + "\u00a0°C draußen braucht mein Haus nur rund " + kw(mild.kw) + ". Wie weit kann das Gerät seine Leistung herunterregeln, und wie oft schaltet es dann an und aus?");
    if (res.vorlauf && res.vorlauf.f !== "g")
      f.push("Welche Heizkörper müssten getauscht werden, damit " + Q.vorlauf.v[0] + "\u00a0°C oder wenig mehr am kältesten Tag reichen?" +
        (d.r35 ? " Nach klarheizen spart das im mittleren Jahr rund " + r100(r.strom - d.r35.strom) + "\u00a0kWh Strom." : ""));
    if (res.preis && (res.preis.f === "y" || res.preis.f === "r"))
      f.push("Könnt ihr den Preis aufschlüsseln: Gerät, Speicher, Montage, Elektrik, Heizkörper, Entsorgung des alten Kessels?");
    var fo = res.foerderung;
    if (fo && fo.f === "r")
      f.push("Das Angebot rechnet mit " + eur(a.foerderung) + " Zuschuss. Nach den Regeln der KfW stehen mir mit meinen Angaben " + eur(fo.zuschuss) + " zu. Wie kommt ihr auf euren Betrag?");
    else if (fo && fo.f === "y")
      f.push("Das Angebot rechnet mit " + eur(a.foerderung) + " Zuschuss, nach meinen Angaben wären es " + eur(fo.zuschuss) + ". Habt ihr einen Bonus nicht eingerechnet?");
    else if (fo && fo.f === null)
      f.push("Mit welchem Zuschuss der KfW rechnet ihr? Nach meinen Angaben wären es " + eur(fo.zuschuss) + ".");
    f.push("Steht das Gerät auf der Liste förderfähiger Wärmepumpen des BAFA, und ist der hydraulische Abgleich im Preis enthalten?");
    return f;
  }

  function berichtHTML(p, a, opt) {
    opt = opt || {};
    var d = daten(p, a, opt.datum), r = d.r, res = d.res, emp = d.emp, j = d.j15, alt = d.oel ? "Öl" : "Gas";
    if (!r.ok) return '<p class="pb-warn">Bei diesem Verbrauch bleibt nach dem Warmwasser keine Raumwärme übrig. Stimmt die Einheit?</p>';
    var h = [];

    // Kopf
    h.push('<header class="pb-head">');
    h.push('<h1>Angebots-Check für deine Wärmepumpe</h1>');
    h.push('<p class="pb-meta">' + (opt.muster ? "Musterbericht von klarheizen Pro für ein Beispielhaus" : "klarheizen Pro") + ", Stand " + datumText(d.a.datum) + ".</p>");
    h.push('</header>');

    // Kurz: das Leistungsband als Signatur
    var l = res.leistung, maxBand = Math.ceil(Math.max(emp.bis, a.kw || 0, r.heizlast) * 1.2 / 2) * 2;
    function pos(v) { return Math.min(100, v / maxBand * 100).toFixed(1) + "%"; }
    h.push('<section class="pb-sec pb-kurz" aria-labelledby="pb-kurz-h">');
    h.push('<h2 id="pb-kurz-h">Welche Heizleistung passt</h2>');
    h.push('<p class="pb-big"><span class="num">' + nf1.format(emp.von) + "</span> bis <span class=\"num\">" + nf1.format(emp.bis) + '</span> <span class="pb-unit">kW</span></p>');
    h.push("<p>bei " + nf1.format(r.tnorm) + "\u00a0°C Normaußentemperatur und " + nf0.format(r.vorlauf) + "\u00a0°C Vorlauf" +
      (r.vorlaufEigen ? " laut Angebot" : "") + ". Dein Haus braucht dann rund " + kw(r.heizlast) + ".</p>");
    h.push('<figure class="pb-band" aria-label="Leistungsband: passend ' + nf1.format(emp.von) + " bis " + nf1.format(emp.bis) + " kW" +
      (a.kw > 0 ? ", Angebot " + nf1.format(a.kw) + " kW" : "") + '">');
    h.push('<div class="pb-band-track"><span class="pb-band-fit" style="left:' + pos(emp.von) + ";width:calc(" + pos(emp.bis) + " - " + pos(emp.von) + ')"></span>' +
      '<span class="pb-band-need" style="left:' + pos(r.heizlast) + '"></span>' +
      (a.kw > 0 ? '<span class="pb-band-offer" style="left:' + pos(a.kw) + '"></span>' : "") + "</div>" +
      '<div class="pb-band-scale" aria-hidden="true"><span>0</span><span>' + nf0.format(maxBand / 2) + '</span><span>' + nf0.format(maxBand) + "\u00a0kW</span></div>");
    h.push('<figcaption><span class="pb-key pb-key-fit">passend</span><span class="pb-key pb-key-need">dein Haus, ' + kw(r.heizlast) + "</span>" +
      (a.kw > 0 ? '<span class="pb-key pb-key-offer">Angebot, ' + kw(a.kw) + "</span>" : "") + "</figcaption></figure>");
    h.push('<p class="pb-note">Die Spanne ist die grüne Zone der Ampel. Sie kommt aus der Prüfung des Rechenwegs an Messdaten: Bei der Hälfte der geprüften Haus-Jahre lag die berechnete Leistung höchstens ' +
      nf1.format(Q.ampelLeistung.v.haelfte * 100) + " % neben der Messung." + (r.tnormEigen ? "" : " Nach oben ist Platz für bis zu " + Q.ampelLeistung.v.dinK +
      " Grad kältere Normwerte, mit denen Fachbetriebe nach DIN rechnen.") + " Liefert das Gerät am kältesten Tag nur " + kw(emp.von) +
      ", muss der Heizstab im mittleren Jahr rund " + r10(emp.heizstabVon) + "\u00a0kWh Wärme dazugeben.</p>");
    h.push("<p>An milden Tagen braucht dein Haus viel weniger: " + emp.mild.map(function (m) { return "bei " + nf0.format(m.t) + "\u00a0°C rund " + kw(m.kw); }).join(", ") +
      ". Ein Gerät, das so weit herunterregeln kann, schaltet seltener an und aus.</p>");
    h.push("</section>");

    // Ampel
    h.push('<section class="pb-sec" aria-labelledby="pb-ampel-h"><h2 id="pb-ampel-h">Ampel zum Angebot</h2>');
    h.push('<ul class="ampel-rows pb-ampel">');
    function row(name, f, txt) { h.push('<li class="ampel-row"><div><span class="ampel-name">' + name + '</span><p class="ampel-why">' + txt + "</p></div>" + lampe(f) + "</li>"); }
    if (l) {
      var lt = "Angebot " + kw(a.kw) + ", dein Haus rund " + kw(r.heizlast) + ", also " + nf0.format(l.verh * 100) + " %. Grün wäre " +
        nf0.format(l.gruen[0] * 100) + " bis " + nf0.format(l.gruen[1] * 100) + " %.";
      if (l.verh > l.gruen[1]) lt += " Eine größere Wärmepumpe kostet meist mehr und schaltet an milden Tagen öfter an und aus.";
      if (l.verh < l.gruen[0]) lt += " Der Heizstab müsste im mittleren Jahr bis zu rund " + r10(l.heizstab) + "\u00a0kWh liefern, das kostet bis zu " + eur(l.heizstabKosten) + " mehr Strom.";
      row("Heizleistung", l.f, lt);
    } else row("Heizleistung", null, "Im Angebot fehlt die Heizleistung bei Normaußentemperatur.");
    var pr = res.preis;
    if (pr && pr.f === "x") row("Preis", null, "Für Erdwärme fehlen offene Vergleichsdaten.");
    else if (pr) row("Preis", pr.f, nf0.format(Math.round(pr.proKw)) + "\u00a0€ je kW. Üblich in dieser Leistungsklasse sind bis " + nf0.format(pr.band) +
      "\u00a0€ je kW, der Median aller ausgewerteten Angebote liegt bei " + nf0.format(Q.preisVZ.v.median) + "\u00a0€ je kW.");
    else row("Preis", null, "Im Angebot fehlen Preis oder Heizleistung.");
    var fo = res.foerderung;
    if (fo) {
      var ft = "Mit deinen Angaben stehen dir " + nf0.format(fo.quote) + " % zu, also " + eur(fo.zuschuss) + ". Förderfähig sind bis " + nf0.format(fo.hoechst) + "\u00a0€.";
      if (fo.f === "r") ft += " Das Angebot rechnet mit mehr.";
      if (fo.f === "y") ft += " Das Angebot rechnet mit weniger.";
      if (fo.f === null) ft += " Das Angebot nennt keinen Zuschuss.";
      row("Förderung", fo.f, ft);
    } else row("Förderung", null, "Im Angebot fehlt der Gesamtpreis.");
    var v = res.vorlauf;
    if (v) row("Vorlauf&shy;temperatur", v.f, nf0.format(a.vorlauf) + "\u00a0°C am kältesten Tag. " + (v.f === "g" ? "Ein niedriger Vorlauf hält die Jahresarbeitszahl hoch." :
      "Je höher der Vorlauf, desto mehr Strom." + (d.r35 ? " Mit " + Q.vorlauf.v[0] + "\u00a0°C bräuchte die Wärmepumpe im mittleren Jahr rund " + r100(r.strom - d.r35.strom) + "\u00a0kWh weniger." : "")));
    else row("Vorlauf&shy;temperatur", null, "Im Angebot fehlt die Vorlauftemperatur.");
    h.push("</ul>");
    if (a.geraet) h.push('<p class="pb-note">Gerät laut Angebot: ' + esc(a.geraet) + ". Seine Leistung bei Normaußentemperatur steht im Datenblatt, nicht immer im Angebot.</p>");
    h.push("</section>");

    // Dein Haus
    h.push('<section class="pb-sec" aria-labelledby="pb-haus-h"><h2 id="pb-haus-h">Dein Haus in Zahlen</h2><div class="pb-table"><table>');
    function tr(k, val) { h.push("<tr><th scope=\"row\">" + k + '</th><td class="num">' + val + "</td></tr>"); }
    tr(d.oel ? "Ölverbrauch im Jahr" : "Gasverbrauch im Jahr", d.oel ? nf0.format(d.p.menge) + "\u00a0Liter" : nf0.format(d.p.menge) + "\u00a0kWh");
    tr("Wärme im mittleren Jahr", r100(r.waerme) + "\u00a0kWh");
    tr("davon Warmwasser", d.p.ww ? r100(r.ww) + "\u00a0kWh" : "nicht über die Heizung");
    tr("Heizlast am kältesten Tag", kw(r.heizlast));
    tr("Normaußentemperatur", nf1.format(r.tnorm) + "\u00a0°C" + (r.tnormEigen ? " (deine Angabe)" : " (" + esc(r.region.split(",")[0]) + ")"));
    tr("Jahresarbeitszahl der Wärmepumpe", nf1.format(r.jaz));
    tr("Strom der Wärmepumpe im Jahr", r100(r.strom) + "\u00a0kWh");
    tr(alt + " im mittleren Jahr", r.kostenAlt === null ? "Ölpreis fehlt" : eur(r.kostenAlt));
    tr("Wärmepumpe im mittleren Jahr", eur(r.kostenWP));
    h.push("</table></div>");
    h.push('<p class="pb-note">Annahmen: Jahresnutzungsgrad des Kessels ' + nf1.format(r.eta * 100) + " %, " + (d.p.wp === "sole" ? "Erdwärme" : "Luft-Wasser-Wärmepumpe") +
      ", Strom " + nf1.format(r.preisStrom) + "\u00a0ct/kWh, " + (d.oel ? (d.p.preisOel > 0 ? "Öl " + nf0.format(d.p.preisOel) + "\u00a0€ je 100 Liter" : "ohne Ölpreis") :
      "Gas " + nf1.format(d.p.preisGas > 0 ? d.p.preisGas : Q.preisGas.v) + "\u00a0ct/kWh") +
      (r.wetter && r.wetter.faktor ? ", Wetter der Abrechnung herausgerechnet" : ", Verbrauch als mittleres Jahr") + ".</p>");
    h.push("</section>");

    // 15 Jahre
    h.push('<section class="pb-sec" aria-labelledby="pb-15-h"><h2 id="pb-15-h">' + Q.jahre.v + " Jahre Wärmepumpe gegen " + alt + "</h2>");
    if (j) {
      h.push("<p>Die Tabelle zählt zusammen, was du bis zum jeweiligen Jahr ausgibst. Bei der Wärmepumpe ist Jahr 0 der Preis laut Angebot minus " +
        eur(j.zuschuss) + " Zuschuss" + (res.foerderung && res.foerderung.f === null ? " nach deinen Angaben" : "") + ". Bei der " + alt + "heizung zählen nur die laufenden Kosten.</p>");
      h.push('<div class="pb-table"><table><thead><tr><th scope="col">Nach Jahren</th><th scope="col" class="num">Wärmepumpe</th><th scope="col" class="num">' + alt + '</th><th scope="col" class="num">Günstiger</th></tr></thead><tbody>');
      [0, 5, 10, 15].forEach(function (n) {
        var diff = j.alt[n] - j.wp[n];
        h.push("<tr" + (n === j.jahre ? ' class="hl"' : "") + '><th scope="row">' + n + '</th><td class="num">' + eur(j.wp[n]) + '</td><td class="num">' + eur(j.alt[n]) +
          '</td><td class="num">' + (diff >= 0 ? "Wärmepumpe um " : alt + " um ") + eur(Math.abs(diff)) + "</td></tr>");
      });
      h.push("</tbody></table></div>");
      h.push("<p>" + (j.ab ? "Ab dem " + j.ab + ". Jahr liegt die Wärmepumpe in der Summe vorn." :
        "In " + j.jahre + " Jahren holt die Wärmepumpe den Kaufpreis bei diesen Preisen nicht herein.") +
        " Gleichstand nach " + j.jahre + " Jahren gäbe es bei einem " + alt + "preis von " + (d.oel ? nf0.format(j.preisGleich) : nf1.format(j.preisGleich)) + "\u00a0" + j.einheit + ".</p>");
      h.push('<p class="pb-note">Das ist eine Beispielrechnung mit den Preisen von heute, sie gelten für alle ' + j.jahre + ' Jahre, auch der CO₂-Preis, der in den heutigen Öl- und Gaspreisen steckt. Nicht eingerechnet: Wartung, Schornsteinfeger, Reparaturen und ein Ersatz des alten Kessels, dafür fehlen offene Durchschnittswerte. ' +
        "Wer statt der alten Heizung eine neue Öl- oder Gasheizung einbaut, muss nach dem Gebäudemodernisierungsgesetz ab 2029 einen steigenden Anteil klimaneutraler Brennstoffe nutzen (Stand 27.11.2026, Quelle: Gleiss Lutz, Überblick über das neue Gebäudemodernisierungsgesetz). Auch das ist hier nicht eingerechnet.</p>");
    } else h.push("<p>Für den Vergleich fehlen " + (r.kostenAlt === null ? "der Ölpreis" : "der Preis laut Angebot") + ".</p>");
    h.push("</section>");

    // Fragen
    h.push('<section class="pb-sec" aria-labelledby="pb-fragen-h"><h2 id="pb-fragen-h">Fragen an deinen Installateur</h2><ol class="pb-fragen">');
    fragen(d).forEach(function (t) { h.push("<li>" + t + "</li>"); });
    h.push("</ol></section>");

    // Grenzen und Quellen
    var st = H.kfwStufe(d.a.datum);
    h.push('<section class="pb-sec pb-grenzen" aria-labelledby="pb-grenzen-h"><h2 id="pb-grenzen-h">Was dieser Bericht nicht kann</h2>');
    h.push("<p>Der Bericht ersetzt keine Heizlastberechnung durch einen Fachbetrieb. Er ist die Gegenrechnung zum Angebot, mit der du ins Gespräch gehst. Alle Zahlen kommen aus dem offenen Rechenweg von klarheizen, die Annahmen stehen jeweils dabei. Der Weg vom Verbrauch zur Heizlast ist an Mehrfamilienhäusern mit Gaskessel geprüft, für Einfamilienhäuser fehlen offene Messdaten.</p>");
    h.push("<p>Förderung: KfW-Programm 458, Merkblatt Stand 09/2026. Für einen Antrag am " + datumText(d.a.datum) + " gelten " + st.klima + " % Klimageschwindigkeitsbonus und bis " +
      nf0.format(st.hoechst) + "\u00a0€ förderfähige Kosten. " + (d.a.datum < "2027-02-01" ? "Ab 1. Februar 2027 sinken beide jedes halbe Jahr." : "Beide sinken jedes halbe Jahr weiter.") + " Ein Wertschöpfungsbonus ist angekündigt, aber noch nicht beschlossen, und deshalb nicht eingerechnet. Voraussetzungen wie BAFA-Liste und hydraulischen Abgleich prüft der Bericht nicht.</p>");
    h.push("<p>Planst du auch eine PV-Anlage oder einen Stromspeicher, rechnet das die Schwesterseite <a href=\"https://speicherklar.de\">speicherklar.de</a> nach denselben Regeln.</p>");
    h.push('<details class="pb-quellen-box"><summary>Quellen und Annahmen (' + Object.keys(Q).length + ')</summary><ol class="pb-quellen">');
    Object.keys(Q).forEach(function (k) { h.push("<li>" + esc(Q[k].q) + "</li>"); });
    h.push("</ol></details></section>");
    return h.join("\n");
  }

  var api = { berichtHTML: berichtHTML, daten: daten, fragen: fragen };
  if (typeof module !== "undefined") module.exports = api; else root.KH_BERICHT = api;
})(typeof window !== "undefined" ? window : globalThis);
