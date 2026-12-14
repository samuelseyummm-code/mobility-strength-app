# HYBRID MOTION

3-Tage-Trainingsplan als Mobile-First PWA: Beine, Beweglichkeit, Core und Ausdauer. Alle Daten bleiben auf dem Gerät.

## GitHub Pages aktivieren
1. **Settings → Pages**
2. *Deploy from a branch* → Branch `main`, Ordner `/ (root)` → **Save**
3. Nach 1–2 Minuten: `https://<dein-name>.github.io/mobility-strength-app/`

## Installieren
- **iPhone:** Link in Safari öffnen → Teilen → *Zum Home-Bildschirm*
- **Android:** Link in Chrome öffnen → Menü → *App installieren*

Erst installieren, dann eintragen: Browser und installierte App speichern auf dem iPhone getrennt.

## Erinnerungen
Ohne Server gibt es keine echten Push-Nachrichten. Die App erinnert, solange sie geöffnet ist (Android teils auch im Hintergrund). **Zuverlässig ist der Kalender-Export (.ics)** im Tab *Woche*.

## Lebensmittel
`foods.json` enthält Richtwerte je 100 g: `[Name, kcal, Protein, Kohlenhydrate, Fett, Portion in g]`. Weitere Produkte kommen von [Open Food Facts](https://openfoodfacts.org).

## Updates
Nach Änderungen die Version `CACHE` in `sw.js` erhöhen.
