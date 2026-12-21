#!/usr/bin/env python3
"""Baut die Ratgeber-Seiten von klarheizen.de aus scripts/ratgeber_artikel.py.

Schreibt ratgeber/<slug>/index.html, ratgeber/index.html und sitemap.xml.
Aufruf aus dem Repo-Wurzelordner: python3 scripts/build_ratgeber.py

Jede Zahl in den Artikeln kommt aus heat.js (siehe test/ratgeber.test.js, der die
Zahlen gegen eine frische Rechnung prüft) oder aus einer im Artikel genannten Quelle.
"""
import html
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from ratgeber_artikel import ARTIKEL, KATEGORIEN, UEBERSICHT  # noqa: E402
from nav_html import nav_header  # noqa: E402

SITE = "https://klarheizen.de"

HEAD = """<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#15212B">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/img/favicon-96.png" sizes="96x96" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="stylesheet" href="/style.css?v=2026-12-15"><link rel="stylesheet" href="/ratgeber/ratgeber.css?v=2026-12-15">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{ogtype}"><meta property="og:locale" content="de_DE"><meta property="og:site_name" content="klarheizen">
<meta property="og:title" content="{ogtitle}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}">
<meta name="robots" content="index,follow">
<script type="application/ld+json">{ld}</script>
</head>
<body>
{nav}"""

FOOT = """<footer class="footer"><div class="container">
  <p class="footer-mark">klarheizen</p>
  <ul class="footer-links"><li><a href="/">Rechner</a></li><li><a href="/ratgeber/">Ratgeber</a></li><li><a href="/impressum.html">Impressum</a></li><li><a href="/datenschutz.html">Datenschutz</a></li><li><a href="https://www.instagram.com/klarheizen/">Instagram</a></li><li><a href="https://www.facebook.com/klarheizen">Facebook</a></li><li><a href="https://speicherklar.de">speicherklar.de</a></li></ul>
  <p class="footer-line">Unabhängig: kein Geld von Herstellern oder Installateuren, keine Werbung. Wetterdaten: PVGIS © Europäische Union.</p>
</div></footer>
</body>
</html>
"""

ASK = """<aside class="rg-ask" aria-labelledby="ask-h">
  <h2 id="ask-h">{h}</h2>
  <p>{p}</p>
  <a class="btn" href="/#rechner">Rechner öffnen</a>
</aside>
"""

MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"]


def datum_lang(iso):
    j, m, t = iso.split("-")
    return f"{int(t)}. {MONATE[int(m) - 1]} {j}"


def ld_json(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


def crumbs(items):
    lis = []
    for i, (name, href) in enumerate(items):
        if href:
            lis.append(f'<li><a href="{href}">{html.escape(name)}</a></li>')
        else:
            lis.append(f'<li aria-current="page">{html.escape(name)}</li>')
    return '<nav class="rg-crumbs container" aria-label="Brotkrümel"><ol>' + "".join(lis) + "</ol></nav>\n"


def artikel_seite(a):
    url = f"{SITE}/ratgeber/{a['slug']}/"
    ld = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Article",
                "headline": a["h1"],
                "description": a["desc"],
                "datePublished": a["datum"],
                "dateModified": a.get("geaendert", a["datum"]),
                "inLanguage": "de-DE",
                "mainEntityOfPage": url,
                "author": {"@type": "Organization", "name": "klarheizen", "url": SITE + "/"},
                "publisher": {"@type": "Organization", "name": "klarheizen", "url": SITE + "/",
                              "logo": {"@type": "ImageObject", "url": SITE + "/img/logo-512.png"}},
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "klarheizen", "item": SITE + "/"},
                    {"@type": "ListItem", "position": 2, "name": "Ratgeber", "item": SITE + "/ratgeber/"},
                    {"@type": "ListItem", "position": 3, "name": a["kurz"], "item": url},
                ],
            },
            {
                "@type": "FAQPage",
                "mainEntity": [
                    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": strip_tags(ans)}}
                    for q, ans in a["faq"]
                ],
            },
        ],
    }
    out = [HEAD.format(title=html.escape(a["title"]), desc=html.escape(a["desc"]), url=url, ogtype="article",
                       ogtitle=html.escape(a["h1"]), ld=ld_json(ld),
                       nav=nav_header(current="ratgeber", current_attr="true"))]
    out.append("<main>\n")
    out.append(crumbs([("klarheizen", "/"), ("Ratgeber", "/ratgeber/"), (a["kurz"], None)]))
    out.append('<article class="rg container"><div class="rg-grid">\n')
    out.append(seitenleiste(a))
    out.append('<div class="rg-body">\n')
    out.append(f'<h1>{a["h1"]}</h1>\n')
    out.append(f'<p class="rg-meta">Stand {datum_lang(a.get("geaendert", a["datum"]))}. {a["meta"]}</p>\n')
    out.append(f'<p class="rg-lead">{a["lead"]}</p>\n')
    out.append('<p class="rg-jump"><a class="link-strong" href="/#rechner">Selbst nachrechnen</a></p>\n')
    out.append(a["body"].strip() + "\n")
    out.append('<h2 id="fragen">Häufige Fragen</h2>\n<div class="rg-faq">\n')
    for q, ans in a["faq"]:
        out.append(f"<details><summary>{html.escape(q)}</summary><p>{ans}</p></details>\n")
    out.append("</div>\n")
    out.append(ASK.format(h=a["ask"][0], p=a["ask"][1]))
    andere = [b for b in ARTIKEL if b["slug"] != a["slug"]]
    out.append('<nav class="rg-more" aria-labelledby="more-h"><h2 id="more-h">Weiterlesen</h2><ul>')
    for b in andere:
        out.append(f'<li><a href="/ratgeber/{b["slug"]}/">{html.escape(b["kurz"])}</a></li>')
    out.append("</ul></nav>\n")
    out.append('<section class="rg-sources" aria-labelledby="q-h"><h2 id="q-h">Quellen</h2><ol>')
    for q in a["quellen"]:
        out.append(f"<li>{q}</li>")
    out.append("</ol></section>\n")
    out.append("</div>\n")
    out.append("</div></article>\n</main>\n")
    out.append(FOOT)
    return "".join(out)


def seitenleiste(a):
    import re
    toc = [(i, k or t) for i, k, t in re.findall(r'<h2 id="([^"]+)"(?: data-toc="([^"]+)")?>(.*?)</h2>', a["body"])]
    toc.append(("fragen", "Häufige Fragen"))
    lis = "".join(f'<li><a href="#{i}">{strip_tags(t)}</a></li>' for i, t in toc)
    return ('<aside class="rg-side" aria-label="Auf dieser Seite">'
            f'<p class="rg-side-h">Auf dieser Seite</p><ol>{lis}</ol>'
            '</aside>\n')


def strip_tags(s):
    import re
    return html.unescape(re.sub(r"<[^>]+>", "", s))


def neueste_zuerst():
    """Artikel nach Erscheinungsdatum, der neueste zuerst; am selben Tag der später eingetragene zuerst."""
    return [a for _, a in sorted(enumerate(ARTIKEL), key=lambda x: (x[1]["datum"], x[0]), reverse=True)]


def karte(a, kat_name, neu=False, gross=True):
    label = '<p class="rg-new">Neuester Artikel</p>' if neu else ""
    cls = "rg-card" if gross else "rg-row"
    return (f'<li class="{cls}" data-kat="{a["kat"]}">{label}'
            f'<p class="rg-fig"><span class="rg-fig-n">{a["zahl"]}</span> <span class="rg-fig-t">{a["zahl_text"]}</span></p>'
            f'<h3><a href="/ratgeber/{a["slug"]}/">{a["h1"]}</a></h3>'
            f'<p class="rg-teaser">{a["teaser"]}</p>'
            f'<p class="rg-card-foot"><span class="rg-tag">{kat_name}</span> <span aria-hidden="true">Artikel lesen →</span></p></li>\n')


def uebersicht():
    url = f"{SITE}/ratgeber/"
    liste = neueste_zuerst()
    namen = {k: n for k, n, _, _ in KATEGORIEN}
    anzahl = {k: sum(1 for a in ARTIKEL if a["kat"] == k) for k in namen}
    ld = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "name": UEBERSICHT["h1"],
        "description": UEBERSICHT["desc"],
        "url": url,
        "inLanguage": "de-DE",
        "hasPart": [{"@type": "Article", "headline": a["h1"], "url": f"{SITE}/ratgeber/{a['slug']}/",
                     "datePublished": a["datum"]} for a in liste],
    }
    out = [HEAD.format(title=html.escape(UEBERSICHT["title"]), desc=html.escape(UEBERSICHT["desc"]), url=url,
                       ogtype="website", ogtitle=html.escape(UEBERSICHT["h1"]), ld=ld_json(ld),
                       nav=nav_header(current="ratgeber"))]
    out.append("<main>\n")
    out.append(crumbs([("klarheizen", "/"), ("Ratgeber", None)]))
    out.append('<section class="rg container" aria-labelledby="top">\n')
    out.append(f'<h1 id="top">{UEBERSICHT["h1"]}</h1>\n<p class="rg-lead">{UEBERSICHT["lead"]}</p>\n</section>\n')

    # Wo fange ich an?
    out.append('<section class="rg rg-start container" aria-labelledby="start-h">\n<h2 id="start-h">Wo fange ich an?</h2>\n<ol class="rg-entry">\n')
    for i, (k, n, frage, text) in enumerate(KATEGORIEN, 1):
        wort = "Artikel"
        out.append(f'<li><a href="#alle" data-filter="{k}"><span class="rg-entry-n" aria-hidden="true">{i}</span>'
                   f'<span class="rg-entry-q">{frage}</span><span class="rg-entry-t">{text}</span>'
                   f'<span class="rg-entry-c">{anzahl[k]} {wort}</span></a></li>\n')
    out.append("</ol>\n</section>\n")

    # Alle Artikel, neueste zuerst
    out.append('<section class="rg rg-all container" id="alle" aria-labelledby="alle-h">\n<h2 id="alle-h">Alle Artikel, neueste zuerst</h2>\n')
    out.append('<div class="rg-filter" role="group" aria-label="Nach Thema filtern" hidden>')
    out.append(f'<button type="button" data-filter="alle" aria-pressed="true">Alle <span>{len(ARTIKEL)}</span></button>')
    for k, n, _, _ in KATEGORIEN:
        out.append(f'<button type="button" data-filter="{k}" aria-pressed="false">{n} <span>{anzahl[k]}</span></button>')
    out.append("</div>\n")
    out.append('<ul class="rg-cards">\n')
    for i, a in enumerate(liste[:3]):
        out.append(karte(a, namen[a["kat"]], neu=(i == 0)))
    out.append("</ul>\n")
    if len(liste) > 3:
        out.append('<h2 class="rg-more-h" id="weitere-h">Weitere Ratgeber</h2>\n<ul class="rg-rows" aria-labelledby="weitere-h">\n')
        for a in liste[3:]:
            out.append(karte(a, namen[a["kat"]], gross=False))
        out.append("</ul>\n")
    out.append('<p class="rg-empty" hidden>Zu diesem Thema gibt es noch keinen Artikel.</p>\n')
    out.append(ASK.format(h="Rechne dein eigenes Haus durch", p="Der Rechner braucht deinen Öl- oder Gasverbrauch und deine Postleitzahl. Kostenlos, ohne Anmeldung, die Eingaben bleiben in deinem Browser."))
    out.append("</section>\n</main>\n")
    out.append(FILTER_JS)
    out.append(FOOT)
    return "".join(out)


# Filter auf der Übersicht. Ohne JavaScript bleibt die Filterzeile versteckt und alle Artikel sind sichtbar.
FILTER_JS = """<script>
(function () {
  var bar = document.querySelector(".rg-filter"); if (!bar) return;
  bar.hidden = false;
  var items = document.querySelectorAll(".rg-all [data-kat]"), more = document.querySelector(".rg-more-h"), leer = document.querySelector(".rg-empty");
  function setze(k) {
    var n = 0, rest = 0;
    bar.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.filter === k ? "true" : "false"); });
    items.forEach(function (li) { var an = k === "alle" || li.dataset.kat === k; li.hidden = !an; if (an) { n++; if (li.classList.contains("rg-row")) rest++; } });
    if (more) more.hidden = rest === 0;
    leer.hidden = n > 0;
  }
  bar.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setze(b.dataset.filter); });
  document.querySelectorAll(".rg-entry a[data-filter]").forEach(function (a) { a.addEventListener("click", function () { setze(a.dataset.filter); }); });
})();
</script>
"""


def sitemap():
    urls = [(SITE + "/", None), (SITE + "/ratgeber/", max(a.get("geaendert", a["datum"]) for a in ARTIKEL))]
    urls += [(f"{SITE}/ratgeber/{a['slug']}/", a.get("geaendert", a["datum"])) for a in ARTIKEL]
    # Musterbericht von klarheizen Pro (gebaut von scripts/build_musterbericht.js)
    import json
    urls.append((SITE + "/pro/musterbericht/", json.loads((ROOT / "pro" / "beispiel.json").read_text(encoding="utf-8"))["datum"]))
    lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, mod in urls:
        lines.append(f"  <url><loc>{loc}</loc>" + (f"<lastmod>{mod}</lastmod>" if mod else "") + "</url>")
    lines.append("</urlset>")
    return "\n".join(lines) + "\n"


def main():
    for a in ARTIKEL:
        d = ROOT / "ratgeber" / a["slug"]
        d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(artikel_seite(a), encoding="utf-8")
    (ROOT / "ratgeber" / "index.html").write_text(uebersicht(), encoding="utf-8")
    (ROOT / "sitemap.xml").write_text(sitemap(), encoding="utf-8")
    print(f"{len(ARTIKEL)} Artikel, Übersicht und sitemap.xml geschrieben.")


if __name__ == "__main__":
    main()
