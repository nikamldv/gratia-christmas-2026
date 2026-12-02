# Weihnachten mit GRATIA · 2026/2027

Interaktiver Weihnachtsgruß der Pflegedienst GRATIA GmbH. Die statische Microsite enthält einen perspektivisch animierten Umschlag, einen Three.js-Weihnachtsbaum und ein Neujahrsfinale. Der Ablauf dauert ab dem Öffnen etwa 35 Sekunden. Das Finale bleibt danach sichtbar.

## Lokal starten

Mit Node.js 22.12 oder neuer.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

## Assets

- Das unveränderte [Original-Logo der Pflegedienst GRATIA GmbH](https://pflegedienstgratia.com/images/gratia-logo.png) liegt unter `public/assets/logo/gratia.png`.
- `public/assets/textures/` enthält zwei mit dem integrierten ImageGen-Werkzeug erzeugte JPEGs. Die Baumkulisse kommt ohne WebGL oder bei reduzierter Bewegung zum Einsatz.
- Für „Stille Nacht, heilige Nacht“ eine für die Webveröffentlichung lizenzierte Instrumentalaufnahme mit Klavier, Violine und Orchester als `public/assets/audio/stille-nacht.mp3` ablegen. Alternativ sind `.m4a` und `.ogg` möglich. Build und Entwicklungsstart erkennen die Datei automatisch. Ohne Aufnahme bleiben die per Web Audio erzeugten Öffnungs- und Glockenklänge verfügbar. Der Ton startet mit dem Öffnen, sofern die Besucherin oder der Besucher ihn zuvor nicht ausgeschaltet hat.

<details>
<summary>ImageGen-Prompts</summary>

`public/assets/textures/christmas-room.jpg`

> Create a single ultra-premium photorealistic widescreen still life backdrop for a German luxury Christmas greeting website, 16:9 horizontal. Dramatic overhead slightly oblique macro photograph with dark velvety oxblood burgundy background (#350c19), brighter subtle burgundy halo in middle, corners almost black burgundy. Christmas botanical frame concentrated only at the two FAR SIDES and lower corners: realistic fir branches with dark emerald needles and tiny warm fairy lights, small golden spheres and antique gold stars, red velvety poinsettias lower right and left, two subtly lit short burgundy candles lower left. Upper and central 65% almost entirely empty uncluttered dim burgundy velvet, for live content overlay. Warm golden glints, polished luxury stationery brand holiday campaign, gentle atmospheric depth, expensive natural photographic detail. Absolutely no envelope, no people, no text, no logos, no writing. Reach across edges asymmetrically, particularly bottom edges, and keep the center very clean.

`public/assets/textures/christmas-tree.jpg`

> Photorealistic 16:9 horizontal Christmas editorial still, with a large exquisite full natural emerald fir Christmas tree occupying the RIGHT half. Golden star atop tree, champagne-gold filigree ornaments, hanging glass crystals and small sculpted gold hearts, fine gold ribbon wound loosely around it, many warm white tiny lights. Burgundy and gold wrapped presents and red poinsettias at base, a few restrained luxury candles at the far right. Snow drifting softly in an enchanted pine grove at night. Deep shadowy burgundy and black forest with emerald undertones. LEFT 45 percent left in clean almost black burgundy shadow with faint atmospheric haze for live greeting text. Editorial low-key dramatic illumination, realistic photographs of soft needles, highly detailed, sophisticated. No text or logo.

</details>

## Bereitstellen

1. In `.env.local` unter `VITE_PUBLIC_URL` die endgültige öffentliche URL inklusive Unterverzeichnis hinterlegen, zum Beispiel `https://beispiel.de/weihnachten/`. Der Build erzeugt damit eine absolute Vorschau-Bildadresse für soziale Netzwerke.
2. `npm run build` ausführen und den Inhalt von `dist/` in ein eigenes Verzeichnis auf IONOS hochladen oder auf GitHub Pages als statisches Build-Artefakt veröffentlichen. Die relativen Assetpfade unterstützen Unterverzeichnisse.
3. Die Microsite über HTTPS öffnen. Stimmen die Vorschaubilder eines sozialen Netzwerks noch mit einer älteren Version überein, dessen Cache für die Ziel-URL aktualisieren.

Die Microsite verarbeitet keine personenbezogenen Daten und setzt keine Analysewerkzeuge, Cookies oder externen Schriftanfragen ein. Der Firmenlink wird erst durch Anklicken aufgerufen.

## Browser-Tests

```sh
npx playwright install chromium
npm test
```

Die Suite prüft Layout und Interaktionen mit 375 × 812, 768 × 1024, 1440 × 900 und 1920 × 1080 Pixeln. Weitere Tests decken den zeitgesteuerten Ablauf, reduzierte Bewegung, einen simulierten WebGL-Ausfall und die Wiedergabe einer Testaufnahme ab. Zum Ausführen mit Firefox oder WebKit zuerst die jeweilige Playwright-Engine installieren und `PLAYWRIGHT_ENGINE=firefox` beziehungsweise `PLAYWRIGHT_ENGINE=webkit` setzen. Über `PLAYWRIGHT_BASE_URL` kann die Suite ein bereits bereitgestelltes Paket prüfen. Bei einem Unterverzeichnis muss die URL mit einem Schrägstrich enden.
