# STATUS – mathe-lernplattform (Zahleneule)

Ergänzt, nicht ersetzt: Plan bleibt `ROADMAP.md`, Historie `CHANGELOG.md`, Projektregeln `CLAUDE.md`.

## Ampel

grün – 1.45.0 fertig auf dem Zweig, Tests grün; live ist weiter 1.44.0.

## Stand

22.12.2026 (`main`: 1.44.0, live auf https://dwill1905.github.io/mathe-lernplattform/)

## Aktuell

1.45.0 liegt fertig auf dem Zweig `worktree-urkunde-rechenweg` (Sprungbild, Urkunde), NICHT auf `main` (`main` geht sofort online). Von Otto abgenommen (22.12.2026). Offen zum Probieren am Gerät: öffnet „Urkunde drucken“ auf dem iPad auch in der App vom Startbildschirm den Druckdialog? Bilder: `.claude/worktrees/urkunde-rechenweg/.tmp/entwurf-sprungbild.png`, `urkunden.png` (nicht im Git).

## Wartet auf David

fertig: 1.45.0 auf dem Zweig, gebraucht: Freigabe zum Veröffentlichen (Merge nach `main`). Empfehlung: freigeben.

## Blockiert

Nichts.

## Abhängigkeiten

- braucht von: Davids Cloudflare-Konto für den optionalen Geräte-Abgleich (`README.md`, Abschnitt „Auf mehreren Geräten“, ab Zeile 176). Die App läuft ohne.
- liefert an: nichts bekannt.

## Nächster Schritt

Nach Davids Freigabe: Zweig per Fast-Forward nach `main`, Pages prüfen. Danach laut `ROADMAP.md`: Mehrere Profile.
