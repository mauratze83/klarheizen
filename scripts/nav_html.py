"""Kopfzeile mit Navigation für alle Seiten von klarheizen.de.

Eine Quelle für index.html, impressum.html, datenschutz.html und die Ratgeber-Seiten
(scripts/build_ratgeber.py). Auf dem Handy klappt das Menü über einen Knopf auf.
"""

LINKS = [
    ("rechner", "#rechner", "Rechner"),
    ("ratgeber", "/ratgeber/", "Ratgeber"),
    ("rechenweg", "#rechenweg", "Rechenweg"),
    ("pro", "#pro", "klarheizen Pro"),
]
INSTAGRAM = "https://www.instagram.com/klarheizen/"

SCRIPT = (
    "<script>(function(){var h=document.querySelector('header.nav');if(!h)return;"
    "var b=h.querySelector('.menu-btn'),n=h.querySelector('nav');h.classList.add('js');\n"
    "function set(o){h.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Menü schließen':'Menü öffnen');}\n"
    "b.addEventListener('click',function(){set(!h.classList.contains('open'))});\n"
    "n.addEventListener('click',function(e){if(e.target.closest('a'))set(false)});\n"
    "document.addEventListener('keydown',function(e){if(e.key==='Escape'&&h.classList.contains('open')){set(false);b.focus()}});\n"
    "document.addEventListener('click',function(e){if(h.classList.contains('open')&&!h.contains(e.target))set(false)});\n"
    "matchMedia('(min-width:45.0625rem)').addEventListener('change',function(m){if(m.matches)set(false)});})();</script>\n"
)

BURGER = ('<button class="menu-btn" type="button" aria-expanded="false" aria-controls="hauptmenu" aria-label="Menü öffnen">'
          '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path class="l1" d="M3 6h16"/><path class="l2" d="M3 11h16"/><path class="l3" d="M3 16h16"/></svg></button>')


def nav_header(home=False, current=None, current_attr="page"):
    """home: Startseite (Sprungmarken ohne Seitenwechsel). current: Schlüssel aus LINKS."""
    brand_href = "./" if home else "/"
    links = []
    for key, href, label in LINKS:
        if href.startswith("#") and not home:
            href = "/" + href
        cur = f' aria-current="{current_attr}"' if key == current else ""
        links.append(f'<a href="{href}"{cur}>{label}</a>')
    links.append(f'<a href="{INSTAGRAM}" target="_blank" rel="noopener">Instagram</a>')
    return (
        f'<header class="nav"><div class="container">'
        f'<a class="brand" href="{brand_href}" aria-label="klarheizen, Startseite"><img src="/favicon.svg" alt="" width="32" height="32">klarheizen</a>'
        f'{BURGER}<nav id="hauptmenu" aria-label="Hauptmenü">{"".join(links)}</nav>'
        f'</div></header>\n' + SCRIPT
    )
