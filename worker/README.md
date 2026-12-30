# Kauf und Freischaltung von klarheizen Pro

Endpunkte, Speicher und Sperren stehen oben in `index.js`, Einstellungen in `wrangler.toml`. Der Workflow „Worker“ testet und veröffentlicht bei jeder Änderung auf `main`.

## Einrichten (Testmodus)

1. **Stripe:** eigenes Konto „klarheizen“ anlegen (Dashboard, Kontoname oben links, „Neues Konto“). Stripe verlangt für unabhängige Websites getrennte Konten. Bezahlseite und Kontoauszug zeigen sonst den Namen der anderen Marke.
   Unter „Öffentliche Details“ `https://klarheizen.de/agb.html` als Adresse der AGB eintragen, sonst lehnt Stripe das Pflicht-Häkchen ab.
2. **GitHub-Secrets** im Repo (Settings, Secrets and variables, Actions):
   - `STRIPE_SECRET_KEY`: Testschlüssel `sk_test_…` des neuen Kontos
   - `CLOUDFLARE_API_TOKEN`: Token mit der Vorlage „Edit Cloudflare Workers“
   - `CLOUDFLARE_ACCOUNT_ID`
   - `LICENSE_SECRET`: lange Zufallszeichenkette, z. B. aus `openssl rand -hex 32`. Danach nie ändern, sonst gelten alle Schlüssel nicht mehr
   - `MAILERLITE_API_KEY`: für die Mails, kann später kommen
3. Workflow „Worker“ starten. Die Adresse aus dem Protokoll (`https://klarheizen-pro.<name>.workers.dev`) in `pro/config.js` bei `api` eintragen.
4. **Stripe-Webhook** auf `<Adresse>/stripe`, Ereignis `checkout.session.completed`. Damit kommt die Kauf-Mail auch, wenn jemand nach dem Bezahlen das Fenster schließt. Ein Signaturschlüssel ist nicht nötig, der Worker fragt jeden Kauf bei Stripe nach.
5. Testkauf: `https://klarheizen.de/pro/?test=1`, Karte `4242 4242 4242 4242`. Wer diese Adresse kennt, kann im Testmodus umsonst freischalten. Mit `LIVE = "1"` gelten Testschlüssel nicht mehr.

## Mails (MailerLite)

Absender-Domain `klarheizen.de` bestätigen, Textfelder `kh_lizenz`, `kh_widerruf_name`, `kh_widerruf_kauf`, `kh_widerruf_mail`, `kh_widerruf_zeit` anlegen, drei Gruppen anlegen und ihre IDs in `wrangler.toml` eintragen. Je Gruppe eine Automatisierung „tritt Gruppe bei“ mit einer Mail, die auch bei erneutem Beitritt startet:

**Kauf** (`ML_GROUP_BUYERS`), Betreff „Dein Schlüssel für klarheizen Pro“

> Danke für deinen Kauf. Dein Lizenzschlüssel: {$kh_lizenz}
>
> Bericht öffnen: https://klarheizen.de/pro/#lizenz={$kh_lizenz}
>
> Der Schlüssel gilt 90 Tage ab der ersten Freischaltung auf bis zu drei Geräten.
>
> Bestätigung zu deinem Kauf: klarheizen Pro, einmaliger Kauf, kein Abo. Verkäufer: Manuel Maurer, Steinrath 8c, 47807 Krefeld, kontakt@klarheizen.de. Als Kleinunternehmer berechne ich keine Umsatzsteuer (§ 19 UStG). Den Betrag nennt die Zahlungsbestätigung von Stripe. Du hast vor dem Kauf ausdrücklich zugestimmt, dass ich klarheizen Pro sofort freischalte, und bestätigt, dass dein Widerrufsrecht damit erlischt. AGB: https://klarheizen.de/agb.html, Widerrufsbelehrung: https://klarheizen.de/widerruf.html

AGB und Widerrufsbelehrung gehören zusätzlich als Text in die Mail, ein Link allein ist kein dauerhafter Datenträger.

**Schlüssel erneut** (`ML_GROUP_RESEND`), Betreff „Dein Schlüssel für klarheizen Pro“: Schlüssel und Link wie oben.

**Widerruf** (`ML_GROUP_WIDERRUF`), Betreff „Dein Widerruf ist eingegangen“

> Dein Widerruf ist am {$kh_widerruf_zeit} eingegangen.
>
> Inhalt: Hiermit widerrufe ich den von mir abgeschlossenen Vertrag über klarheizen Pro. Name: {$kh_widerruf_name}. Kauf: {$kh_widerruf_kauf}. E-Mail: {$kh_widerruf_mail}.
>
> Diese Mail bestätigt nur den Eingang. Ich melde mich.

Die Kopie geht an `KONTAKT`. Alle Widerrufe stehen außerdem in Workers KV unter `wid:`.

## Livegang (nur nach Manuels Okay)

`LIVE = "1"`, `STRIPE_SECRET_KEY` auf `sk_live_…`, Webhook im Livemodus, `test: false` in `pro/config.js`, `noindex` in `scripts/build_kauf.py` entfernen, `/pro/` und „Vertrag widerrufen“ auf allen Seiten verlinken, Datenschutz Abschnitt 5 ohne den Satz „kommt Anfang 2027“, Testkauf mit Erstattung.
