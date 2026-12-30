/* Verkauf und Freischaltung von klarheizen Pro. Solange api leer ist, ist nichts bestellbar.
   test: true heißt Stripe-Testmodus: Kaufen kann nur, wer /pro/?test=1 geöffnet hat (nirgends verlinken, ?test=0 nimmt es zurück).
   Preise und Laufzeit stehen auch in worker/wrangler.toml, test/kauf.test.mjs vergleicht beide. */
(function (root) {
  var c = {
    api: "",              // Adresse des Workers, z. B. "https://klarheizen-pro.<name>.workers.dev"
    test: true,
    price: 89,            // € einmalig
    introPrice: 0,        // Einführungspreis in €, 0 = keiner
    introUntil: "",       // letzter Tag des Einführungspreises, JJJJ-MM-TT
    accessDays: 90,       // Laufzeit ab der ersten Freischaltung
    maxDevices: 3
  };
  if (typeof module !== "undefined") module.exports = c; else root.KH_PRO = c;
})(typeof window !== "undefined" ? window : globalThis);
