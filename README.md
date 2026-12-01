# Tiroler Kaminfachmann – Website

Neue Website für **Bezirks-Rauchfangkehrermeister Matthias Kerschbaumer** (www.kaminfachmann.com).
Statische, schnelle Website auf Basis von [Astro](https://astro.build) – ohne Tracking, ohne externe Schriften.

## Seiten

| Pfad | Inhalt |
| --- | --- |
| `/` | Startseite (Hero, Leistungen, Kamin, Vertrauen, Kontakt-CTA) |
| `/kamin-rauchfang/` | Kaminreinigung, Überprüfung & Wartung, Sanierung, Einzelfeuerstätten, offene Kamine, Zentralheizung, Beratung & Verkauf |
| `/brandschutz/` | Brandschutzlösungen, Überprüfung, vorbeugender Brandschutz, Beratung, Zubehör |
| `/feuerloescher/` | Prüfung & Wartung, Fülldienst, Verkauf, Entsorgung, Handhabung |
| `/team/` | Matthias Kerschbaumer & Team |
| `/kontakt/` | Kontaktdaten, Formular, Karte (2-Klick) |
| `/impressum/`, `/datenschutz/`, `404` | Rechtliches |

Alte Jimdo-URLs (z. B. `/brandschutz-matthias-kerschbaumer/`) werden auf die neuen Seiten umgeleitet (`astro.config.mjs`).

## Entwicklung

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # statische Ausgabe in dist/
npm run preview
```

## Struktur

```
src/
  data/site.ts          # Firmendaten, Navigation, Team – zentral pflegen
  styles/global.css     # Designsystem (Farben, Typo, Buttons, Animationen)
  layouts/Base.astro    # <head>, SEO, Open Graph, LocalBusiness-Schema
  components/           # Header, Footer, PageHero, ServiceList, CtaBand, ContactForm, MapEmbed, …
  pages/                # eine Datei pro Seite
  scripts/motion.ts     # Scroll-Reveal & Parallax (respektiert „reduzierte Bewegung“)
  assets/images/        # Bildwelten (werden beim Build in AVIF/WebP optimiert)
public/api/kontakt.php  # Mailversand für das Kontaktformular
```

## Kontaktformular

Das Formular sendet per `fetch` (ohne JS als normaler POST) an:

- **Standard:** `public/api/kontakt.php` → funktioniert auf jedem Hosting mit PHP und `mail()`.
  Empfänger/Absender oben in der Datei anpassen (`SENDER` sollte eine Adresse der eigenen Domain sein).
- **Alternativ:** Umgebungsvariable `PUBLIC_FORM_ENDPOINT` setzen (z. B. Formspree oder Web3Forms) und neu bauen.

Schlägt der Versand fehl, bietet das Formular automatisch eine vorausgefüllte E-Mail und die Telefonnummer an.
Spam-Schutz per Honeypot, Datenschutz-Zustimmung ist Pflicht.

## Bilder

Alle Bilder sind **eigene, prozedural erzeugte Bildwelten** (`npm run images`, siehe `scripts/generate-images.mjs`) –
keine fremden Stockfotos, keine Lizenzfragen. Für noch mehr Authentizität eigene Fotos (Team bei der Arbeit,
Portraits) einfach unter gleichem Dateinamen in `src/assets/images/` ablegen – Zuschnitt und Optimierung passieren automatisch.

## Datenschutz

- Schriften (Fraunces, Manrope) werden lokal ausgeliefert – keine Verbindung zu Google Fonts.
- Keine Cookies, kein Tracking.
- Google Maps wird erst nach Klick auf „Karte laden“ eingebunden.
