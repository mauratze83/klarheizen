"""Seiten rund um den Kauf von klarheizen Pro bauen: python3 scripts/build_kauf.py

Schreibt pro/index.html, vertrag-widerrufen/index.html, agb.html und widerruf.html (nicht von Hand ändern).
Die Formulare auf /pro/ kommen aus index.html, damit Rechner und Pro dieselben Felder haben.
Preis, Laufzeit und Geräte stehen in pro/config.js und worker/wrangler.toml, test/kauf.test.mjs vergleicht alles.
"""
import re
from pathlib import Path

from nav_html import nav_header

ROOT = Path(__file__).resolve().parent.parent
V = "2026-12-28"
STAND = "28.12.2026"
TAGE, GERAETE = 90, 3
ANBIETER = "Manuel Maurer, Steinrath 8c, 47807 Krefeld"
MAIL = '<a href="mailto:kontakt@klarheizen.de">kontakt@klarheizen.de</a>'


def seite(titel, beschreibung, haupt, css="", skripte=""):
    return f"""<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#15212B">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/img/favicon-96.png" sizes="96x96" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="stylesheet" href="/style.css?v={V}">{css}
<title>{titel} · klarheizen</title>
<meta name="description" content="{beschreibung}">
<meta name="robots" content="noindex">
</head>
<body>
{nav_header()}{haupt}
<footer class="footer"><div class="container">
  <p class="footer-mark">klarheizen</p>
  <ul class="footer-links"><li><a href="/vertrag-widerrufen/"><strong>Vertrag widerrufen</strong></a></li><li><a href="/">Rechner</a></li><li><a href="/impressum.html">Impressum</a></li><li><a href="/datenschutz.html">Datenschutz</a></li><li><a href="/agb.html">AGB</a></li><li><a href="/widerruf.html">Widerrufsbelehrung</a></li></ul>
  <p class="footer-line">Unabhängig: kein Geld von Herstellern oder Installateuren, keine Werbung. Wetterdaten: PVGIS © Europäische Union, ERA5 (Copernicus) über Open-Meteo.</p>
</div></footer>
{skripte}</body>
</html>
"""


def formular(html, fid):
    m = re.search(rf'<form class="[^"]*" id="{fid}" novalidate>.*?</form>', html, re.S)
    assert m, f"Formular {fid} fehlt in index.html"
    return m.group(0)


def pro():
    start = (ROOT / "index.html").read_text(encoding="utf-8")
    f, fa = formular(start, "f"), formular(start, "fa")
    geraet = '''<label class="field"><span>Gerät laut Angebot</span><input id="a-geraet" type="text" maxlength="80" autocomplete="off" aria-describedby="a-geraet-h">
            <small id="a-geraet-h">Hersteller und Modell. Steht dann in den Fragen an den Installateur.</small></label>
          '''
    anker = '<label class="field"><span>Heizleistung laut Angebot in kW'
    assert fa.count(anker) == 1
    fa = fa.replace(anker, geraet + anker)
    css = f'<link rel="stylesheet" href="/pro/bericht.css?v={V}"><link rel="stylesheet" href="/pro/kauf.css?v={V}">'
    skripte = "".join(f'<script src="{s}?v={V}"></script>\n' for s in
                      ("/wetter.js", "/heat.js", "/pro/bericht.js", "/pro/config.js", "/pro/pro.js"))
    haupt = f"""<main class="kf">
  <div class="container">
    <div class="kf-head">
      <h1>Angebots-Check mit klarheizen Pro</h1>
      <p class="lead">Trag deinen Verbrauch und das Angebot ein. Daraus entsteht dein Bericht.</p>
    </div>
    <p class="kf-msg" id="kaufmsg" role="status" hidden></p>
    <div class="kf-grid">
      <div class="kf-form">
        <h2>Dein Haus</h2>
        {f}
        <h2>Das Angebot</h2>
        {fa}
        <p class="field-hint">Deine Eingaben bleiben in diesem Browser und sind beim nächsten Besuch noch da.</p>
      </div>
      <div class="kf-side">
        <section class="kf-box" id="kaufbox" aria-labelledby="kaufbox-h">
          <h2 id="kaufbox-h">klarheizen Pro</h2>
          <p class="plan-price" id="preis">89&nbsp;€ einmalig, kein Abo</p>
          <p class="kf-note" id="preis-n" hidden></p>
          <ul class="plan-list">
            <li>Angebots-Check als Bericht, auch als PDF</li>
            <li>Empfehlung, welche Heizleistung zu deinem Haus passt</li>
            <li>{TAGE} Tage Zugang auf bis zu {GERAETE} Geräten</li>
          </ul>
          <p class="kf-note"><a href="/pro/musterbericht/">Musterbericht ansehen</a></p>
          <p class="kf-note" id="testhinweis" hidden>Testmodus: Hier wird nichts abgebucht. Bezahlt wird mit einer Testkarte von Stripe.</p>
          <button class="btn btn-off" type="button" id="kaufen" disabled>Noch nicht bestellbar</button>
          <p class="kf-note" id="noch-nicht">klarheizen Pro kommt Anfang 2027. Die Ampel zu deinem Angebot ist schon jetzt <a href="/#ampel">kostenlos im Rechner</a>.</p>
          <p class="kf-note" id="kauf-n" hidden>Du bezahlst über Stripe. Der Bericht ist sofort danach freigeschaltet, dein <a href="/widerruf.html">Widerrufsrecht</a> erlischt damit. Es gelten die <a href="/agb.html">AGB</a>. Verkäufer ist Manuel Maurer, als Kleinunternehmer ohne Umsatzsteuer (§ 19 UStG).</p>
          <details class="more" id="schluessel" hidden>
            <summary>Ich habe schon einen Schlüssel</summary>
            <form id="keyform" class="kf-inline" novalidate>
              <label class="field"><span>Lizenzschlüssel</span><input id="key" type="text" autocomplete="off" spellcheck="false" placeholder="KH.cs_…"></label>
              <button class="pb-print" id="keybtn" type="submit">Freischalten</button>
              <p class="kf-msg" id="keymsg" role="status" hidden></p>
            </form>
            <form id="recform" class="kf-inline" novalidate>
              <label class="field"><span>Schlüssel vergessen?</span><input id="recmail" type="email" autocomplete="email" aria-describedby="recmail-h">
                <small id="recmail-h">Gib die E-Mail-Adresse ein, mit der du gekauft hast. Ich schicke dir den Schlüssel noch einmal.</small></label>
              <button class="pb-print" id="recbtn" type="submit">Schlüssel schicken</button>
              <p class="kf-msg" id="recmsg" role="status" hidden></p>
            </form>
          </details>
        </section>
        <section class="kf-box" id="lizenzbox" aria-labelledby="lizenzbox-h" hidden>
          <h2 id="lizenzbox-h">Freigeschaltet</h2>
          <p id="lz-bis"></p>
          <p class="kf-note">Dein Lizenzschlüssel für bis zu {GERAETE} Geräte:</p>
          <p class="kf-key" id="lz-key"></p>
          <button class="pb-print" id="lz-copy" type="button">Schlüssel kopieren</button>
          <a class="btn" href="#berichtteil">Zum Bericht</a>
        </section>
      </div>
    </div>
  </div>
  <section class="pb container" id="berichtteil" aria-label="Dein Bericht" hidden>
    <p class="kf-msg" id="bericht-msg" role="status" hidden></p>
    <button class="pb-print" id="drucken" type="button" hidden>Als PDF speichern</button>
    <article class="pb-doc" id="bericht"></article>
  </section>
</main>"""
    return seite("klarheizen Pro: Angebots-Check für die Wärmepumpe",
                 "Angebots-Check für die Wärmepumpe als Bericht: passende Heizleistung, Ampel zum Angebot, 15 Jahre gegen Öl oder Gas, Fragen an den Installateur.",
                 haupt, css, skripte)


def widerrufen():
    haupt = f"""<main class="legal"><div class="container">
<h1>Vertrag widerrufen</h1>
<p>Hier kannst du den Kauf von klarheizen Pro widerrufen. Du bekommst sofort eine Bestätigung per E-Mail, dass deine Erklärung angekommen ist, mit Datum und Uhrzeit. Wann das Widerrufsrecht gilt und wann es erlischt, steht in der <a href="/widerruf.html">Widerrufsbelehrung</a>.</p>
<form class="form" id="wform" hidden novalidate>
  <label class="field"><span>Dein Name</span><input id="w-name" type="text" autocomplete="name" maxlength="100" required></label>
  <label class="field"><span>Welcher Kauf?</span><input id="w-kauf" type="text" autocomplete="off" maxlength="200" required aria-describedby="w-kauf-h">
    <small id="w-kauf-h">Dein Lizenzschlüssel, oder das Kaufdatum und die E-Mail-Adresse vom Kauf.</small></label>
  <label class="field"><span>E-Mail-Adresse für die Bestätigung</span><input id="w-mail" type="email" autocomplete="email" maxlength="200" required></label>
  <p>Mit dem Klick erklärst du: „Hiermit widerrufe ich den von mir abgeschlossenen Vertrag über klarheizen Pro.“</p>
  <button class="btn" type="submit" id="w-btn">Widerruf bestätigen</button>
</form>
<p class="kf-msg" id="w-msg" role="status" hidden></p>
<p>Du kannst auch eine E-Mail an {MAIL} schicken.</p>
</div></main>"""
    skript = f"""<script src="/pro/config.js?v={V}"></script>
<script>(function(){{var C=window.KH_PRO,$=function(i){{return document.getElementById(i)}},f=$('wform'),m=$('w-msg'),b=$('w-btn');
if(!C.api)return;f.hidden=false;
try{{var l=JSON.parse(localStorage.getItem('kh-pro-lizenz'));if(l&&l.key)$('w-kauf').value=l.key}}catch(e){{}}
function say(t,err){{m.textContent=t;m.className='kf-msg'+(err?' err':'');m.hidden=false}}
f.addEventListener('submit',function(e){{e.preventDefault();b.disabled=true;
var fehler=function(x){{b.disabled=false;say((x&&x.error)||'Das hat gerade nicht geklappt. Schick deinen Widerruf bitte per E-Mail an kontakt@klarheizen.de.',true)}};
fetch(C.api+'/widerruf',{{method:'POST',headers:{{'Content-Type':'application/json'}},body:JSON.stringify({{name:$('w-name').value,bestellung:$('w-kauf').value,email:$('w-mail').value}})}}).then(function(r){{return r.json()}}).then(function(x){{
if(!x.ok)return fehler(x);f.hidden=true;
say('Dein Widerruf ist am '+x.zeit+' eingegangen. '+(x.mailed?'Die Bestätigung kommt per E-Mail.':'Die Bestätigungs-Mail ging gerade nicht raus, ich schicke sie dir von Hand. Speicher dir so lange diese Seite.'))}}).catch(function(){{fehler()}})}});}})();</script>
"""
    return seite("Vertrag widerrufen", "Den Kauf von klarheizen Pro online widerrufen.", haupt,
                 f'<link rel="stylesheet" href="/pro/kauf.css?v={V}">', skript)


def agb():
    return seite("AGB", "Allgemeine Geschäftsbedingungen für klarheizen Pro.", f"""<main class="legal"><div class="container">
<h1>Allgemeine Geschäfts&shy;bedingungen für klarheizen Pro</h1>
<p>Stand: {STAND}</p>
<h2>1. Anbieter und Geltung</h2>
<p>klarheizen Pro verkaufe ich, {ANBIETER}, E-Mail {MAIL}. Diese Bedingungen gelten für jeden Kauf von klarheizen Pro über klarheizen.de.</p>
<h2>2. Was du bekommst</h2>
<p>klarheizen Pro prüft ein Angebot für eine Wärmepumpe und erstellt dazu einen Bericht. Gerechnet wird in deinem Browser. Nach dem Kauf bekommst du einen Lizenzschlüssel. Er schaltet klarheizen Pro in bis zu {GERAETE} Browsern oder Geräten frei und gilt {TAGE} Tage ab der ersten Freischaltung. Es gibt kein Abo und keine automatische Verlängerung. Berichte, die du als PDF gespeichert hast, behältst du. Du brauchst einen aktuellen Browser mit JavaScript und eine Internetverbindung.</p>
<p>Der Bericht ist eine Modellrechnung aus deinen Angaben und den im Bericht genannten Annahmen. Er ersetzt keine Heizlastberechnung und keine Planung durch einen Fachbetrieb. Eine bestimmte Ersparnis sage ich nicht zu.</p>
<h2>3. Vertragsschluss</h2>
<p>Die Darstellung auf der Website ist noch kein verbindliches Angebot. Mit dem Klick auf „Bezahlen“ auf der Bezahlseite gibst du ein verbindliches Angebot zum Kauf ab. Der Vertrag kommt zustande, wenn die Zahlung bestätigt ist und ich dir den Lizenzschlüssel auf der Seite oder per E-Mail bereitstelle. Vertragssprache ist Deutsch. Den Vertragstext speichere ich nicht gesondert. Die wesentlichen Angaben stehen in der Kauf-Mail, diese Bedingungen kannst du unter klarheizen.de/agb.html abrufen und speichern.</p>
<h2>4. Preise und Zahlung</h2>
<p>Es gilt der Preis, der beim Kauf auf der Bezahlseite steht. Als Kleinunternehmer berechne ich nach § 19 UStG keine Umsatzsteuer. Bezahlt wird über den Zahlungsdienst Stripe mit den Zahlungsarten, die die Bezahlseite anbietet. Eine Rechnung schicke ich dir auf Wunsch per E-Mail.</p>
<h2>5. Nutzung des Lizenzschlüssels</h2>
<p>Der Lizenzschlüssel ist für dich bestimmt. Du darfst ihn nicht verkaufen oder öffentlich weitergeben. Wird ein Schlüssel öffentlich geteilt, darf ich ihn sperren. Wird ein Kauf erstattet oder zurückgebucht, gilt der Schlüssel nicht mehr.</p>
<h2>6. Widerrufsrecht</h2>
<p>Als Verbraucher hast du ein gesetzliches Widerrufsrecht. Es erlischt, wenn du vor dem Kauf zustimmst, dass klarheizen Pro sofort freigeschaltet wird, und bestätigst, dass du dein Widerrufsrecht damit verlierst. Einzelheiten stehen in der <a href="/widerruf.html">Widerrufsbelehrung</a>. Widerrufen kannst du auch online über <a href="/vertrag-widerrufen/">Vertrag widerrufen</a>.</p>
<h2>7. Mängel</h2>
<p>Für Mängel gelten die gesetzlichen Rechte für digitale Produkte (§§ 327 ff. BGB). Funktioniert etwas nicht, schreib mir an {MAIL}.</p>
<h2>8. Haftung</h2>
<p>Ich hafte unbeschränkt bei Vorsatz und grober Fahrlässigkeit, bei Verletzung von Leben, Körper oder Gesundheit und nach dem Produkthaftungsgesetz. Bei leichter Fahrlässigkeit hafte ich nur, wenn ich eine wesentliche Vertragspflicht verletze, also eine Pflicht, auf deren Erfüllung du vertrauen darfst, und dann nur für den typischen, vorhersehbaren Schaden. Im Übrigen ist die Haftung für leichte Fahrlässigkeit ausgeschlossen.</p>
<h2>9. Schluss</h2>
<p>Es gilt deutsches Recht. Wohnst du als Verbraucher in einem anderen Land, bleiben die zwingenden Verbraucherschutzvorschriften dieses Landes unberührt. Ich bin nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
</div></main>""")


def widerruf():
    return seite("Widerrufsbelehrung", "Widerrufsbelehrung für klarheizen Pro.", f"""<main class="legal"><div class="container">
<h1>Widerrufs&shy;belehrung</h1>
<p>Für den Kauf von klarheizen Pro. Verkäufer: {ANBIETER}, {MAIL}.</p>
<h2>Widerrufsrecht</h2>
<p>Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen.</p>
<p>Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses.</p>
<p>Um Ihr Widerrufsrecht auszuüben, müssen Sie mir ({ANBIETER}, E-Mail: kontakt@klarheizen.de) mittels einer eindeutigen Erklärung (z. B. ein mit der Post versandter Brief oder eine E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren. Sie können dafür das unten stehende Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist.</p>
<p>Sie können Ihr Widerrufsrecht auch online unter <a href="/vertrag-widerrufen/">klarheizen.de/vertrag-widerrufen</a> ausüben. Wenn Sie diese Online-Funktion nutzen, übermittle ich Ihnen unverzüglich per E-Mail eine Eingangsbestätigung mit dem Inhalt der Widerrufserklärung sowie dem Datum und der Uhrzeit ihres Eingangs.</p>
<p>Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden.</p>
<h2>Folgen des Widerrufs</h2>
<p>Wenn Sie diesen Vertrag widerrufen, habe ich Ihnen alle Zahlungen, die ich von Ihnen erhalten habe, unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei mir eingegangen ist. Für diese Rückzahlung verwende ich dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart; in keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte berechnet.</p>
<h2>Vorzeitiges Erlöschen des Widerrufsrechts</h2>
<p>klarheizen Pro ist ein digitaler Inhalt, der nicht auf einem körperlichen Datenträger geliefert wird. Das Widerrufsrecht erlischt, sobald ich mit der Freischaltung begonnen habe, nachdem Sie vor dem Kauf ausdrücklich zugestimmt haben, dass ich vor Ablauf der Widerrufsfrist damit beginne, Ihre Kenntnis davon bestätigt haben, dass Sie durch Ihre Zustimmung mit Beginn der Vertragserfüllung Ihr Widerrufsrecht verlieren, und ich Ihnen diese Bestätigung per E-Mail zur Verfügung gestellt habe (§ 356 Abs. 5 BGB).</p>
<h2>Muster-Widerrufsformular</h2>
<p>(Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)</p>
<p>An {ANBIETER}, E-Mail: kontakt@klarheizen.de:</p>
<p>Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über die Bereitstellung der folgenden digitalen Inhalte (*): klarheizen Pro</p>
<p>Bestellt am (*) / erhalten am (*)<br>Name des/der Verbraucher(s)<br>Anschrift des/der Verbraucher(s)<br>Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier)<br>Datum</p>
<p>(*) Unzutreffendes streichen.</p>
</div></main>""")


def seiten():
    return {"pro/index.html": pro(), "vertrag-widerrufen/index.html": widerrufen(), "agb.html": agb(), "widerruf.html": widerruf()}


if __name__ == "__main__":
    for pfad, html in seiten().items():
        (ROOT / pfad).parent.mkdir(exist_ok=True)
        (ROOT / pfad).write_text(html, encoding="utf-8")
        print(pfad)
