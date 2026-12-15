# Börsenspiel

Eine Börsensimulation mit Spielgeld: Du kaufst und verkaufst echte US-Aktien, US-ETFs und Kryptowährungen zu den echten, aktuellen Kursen. Echtes Geld ist nie im Spiel.

Die App läuft im Browser und lässt sich auf dem Mac (Safari → „Zum Dock hinzufügen“) und auf dem iPad (Safari → Teilen → „Zum Home-Bildschirm“) wie eine eigene App installieren.

## Daten

- **Kurse:** [Finnhub](https://finnhub.io) (Echtzeit, US-Börse, kostenloser Schlüssel). Kryptowährungen kommen in US-Dollar von der Börse Coinbase, ebenfalls über Finnhub, und sind rund um die Uhr handelbar. Jeder Kurs zeigt seine Uhrzeit. Wenn kein aktueller Kurs da ist, zeigt die App das an und erfindet keinen Kurs.
- **Kursverläufe/Charts (optional):** [Twelve Data](https://twelvedata.com) (kostenloser Schlüssel). Zeiträume 1 Tag bis „Gesamt“ (seit Börsengang); lange Zeiträume werden auf dem Gerät zwischengespeichert, damit das Tageslimit reicht.

## API-Schlüssel

Die Schlüssel stehen **nicht** im Code und nicht in diesem Repository. Die App fragt beim ersten Start danach und speichert sie nur lokal im Browser des jeweiligen Geräts. Auch der Spielstand-Export enthält keine Schlüssel.

## Mitspielen ohne eigene Schlüssel (Einladung)

Wer eigene Schlüssel hinterlegt hat, findet unter **Einstellungen → Freunde einladen** einen Einladungslink. Wer ihn öffnet, spielt ohne eigene Schlüssel: Die Kurse kommen dann über einen kleinen Spiel-Server (Cloudflare Worker). Er hält die Schlüssel als verschlüsselte Secrets und speichert gleiche Abrufe kurz zwischen, damit sich alle Mitspieler die Gratis-Limits teilen können. Ohne gültigen Einladungscode beantwortet der Server keine Anfragen. Der Code im Link wird aus dem Finnhub-Schlüssel berechnet (HMAC) und verrät den Schlüssel nicht. Über den Server werden Kurse etwa alle 8 Sekunden aktualisiert statt live.

## Spielstand

Der Spielstand wird automatisch auf dem Gerät gespeichert. Unter **Einstellungen → Spielstand** kannst du ihn als Datei sichern und auf einem anderen Gerät importieren, z. B. per AirDrop vom MacBook zum iPad.

## Technik

Reines HTML/CSS/JavaScript ohne Build-Schritt, veröffentlicht über GitHub Pages. Ein Service Worker sorgt dafür, dass die App auch ohne Netz startet. Kurse werden nie zwischengespeichert, sondern immer live geladen. Logik-Tests: `tests/index.html`.

Nur ein Spiel – keine Anlageberatung im Sinne von § 2 Abs. 8 Satz 1 Nr. 10 WpHG. Kurse ohne Gewähr. Die vollständigen rechtlichen Hinweise stehen in der App unter **Einstellungen → Über die App**.

<sub>Verfasser und Inhaber: Paul Männer · © 2026</sub>
