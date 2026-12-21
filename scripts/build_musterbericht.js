// Musterbericht von klarheizen Pro bauen: node scripts/build_musterbericht.js [JJJJ-MM-TT]
// Schreibt pro/musterbericht/index.html. Der Bericht steht fertig im HTML, damit er auch ohne JavaScript lesbar ist.
// Beispielhaus und Beispielangebot stehen in BEISPIEL (pro/beispiel.json); Datum = Stand der Förderregeln.
const fs = require("fs");
const path = require("path");
const B = require("../pro/bericht.js");
const BEISPIEL = require("../pro/beispiel.json");

const root = path.join(__dirname, "..");
const datum = process.argv[2] || BEISPIEL.datum;
const nav = require("child_process").execFileSync("python3", ["-c",
  "import sys; sys.path.insert(0, 'scripts'); from nav_html import nav_header; print(nav_header(current='pro', current_attr='true'), end='')"], { cwd: root }).toString();

const body = B.berichtHTML(BEISPIEL.haus, BEISPIEL.angebot, { datum, muster: true });
const v = "2026-12-21";
const toc = [...body.matchAll(/<h2 id="([^"]+)">([^<]+)<\/h2>/g)].map((m) => `<li><a href="#${m[1]}">${m[2]}</a></li>`).join("");
const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#15212B">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/img/favicon-96.png" sizes="96x96" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="stylesheet" href="/style.css?v=${v}"><link rel="stylesheet" href="/pro/bericht.css?v=${v}">
<title>Musterbericht klarheizen Pro: Angebots-Check für die Wärmepumpe | klarheizen</title>
<meta name="description" content="So sieht der Bericht von klarheizen Pro aus: passende Heizleistung, Ampel zum Angebot, 15 Jahre gegen Öl oder Gas und Fragen an den Installateur. Beispielhaus mit Gasheizung.">
<link rel="canonical" href="https://klarheizen.de/pro/musterbericht/">
<meta property="og:type" content="article"><meta property="og:locale" content="de_DE"><meta property="og:site_name" content="klarheizen">
<meta property="og:title" content="Musterbericht klarheizen Pro"><meta property="og:url" content="https://klarheizen.de/pro/musterbericht/">
<meta name="robots" content="index,follow">
</head>
<body>
${nav}<main class="pb container">
<div class="pb-grid">
<article class="pb-doc">
${body}
</article>
<aside class="pb-side" aria-label="In diesem Bericht"><p class="pb-side-h">In diesem Bericht</p><ol>${toc}</ol><button class="pb-print" type="button" hidden>Als PDF speichern</button></aside>
</div>
<aside class="pb-ask" aria-labelledby="pb-ask-h">
<h2 id="pb-ask-h">Rechne dein eigenes Haus</h2>
<p>Die Ampel zu deinem Angebot ist im Rechner kostenlos.</p>
<a class="btn" href="/#rechner">Zum Rechner</a>
</aside>
</main>
<footer class="footer"><div class="container">
  <p class="footer-mark">klarheizen</p>
  <ul class="footer-links"><li><a href="/">Rechner</a></li><li><a href="/ratgeber/">Ratgeber</a></li><li><a href="/impressum.html">Impressum</a></li><li><a href="/datenschutz.html">Datenschutz</a></li><li><a href="https://www.instagram.com/klarheizen/">Instagram</a></li><li><a href="https://www.facebook.com/klarheizen">Facebook</a></li><li><a href="https://speicherklar.de">speicherklar.de</a></li></ul>
  <p class="footer-line">Unabhängig: kein Geld von Herstellern oder Installateuren, keine Werbung. Wetterdaten: PVGIS © Europäische Union, ERA5 (Copernicus) über Open-Meteo.</p>
</div></footer>
<script>(function(){addEventListener('beforeprint',function(){document.querySelectorAll('details').forEach(function(d){d.open=true})});var b=document.querySelector('.pb-print');if(!b)return;b.hidden=false;b.addEventListener('click',function(){window.print()});})();</script>
</body>
</html>
`;
fs.writeFileSync(path.join(root, "pro/musterbericht/index.html"), html);
console.log("pro/musterbericht/index.html geschrieben, Stand " + datum);
