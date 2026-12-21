# Roadmap

Offene Ideen, grob nach Nutzen sortiert. Maßgeblich bleibt das Übungsheft der
2. Klasse (siehe `CLAUDE.md`, Abschnitt „Schwerpunkt“).

## In Arbeit: Die Eule versteht den Denkfehler (Davids Auswahl 21.12.2026)

Zweig `worktree-denkfehler`, NICHT auf `main` (Pages ginge sofort online).
Abnahmekriterien:

- [ ] Plus & Minus, `a ± b`: 43 − 15 mit Antwort 32 → die Eule fragt nach genau
      diesem Fehler; „Richtig ist“ und Rechenweg bleiben stehen.
- [ ] Ein Satz erscheint nur, wenn genau EINE Fehlerart zur Zahl passt, sonst
      sieht die Rückmeldung aus wie bisher. Test über den ganzen Zahlenraum.
- [ ] Jede Rechnung im Satz stimmt (Test über den ganzen Zahlenraum).
- [ ] Ton: Frage, kurz (höchstens drei kurze Sätze), kein „falsch“, kein Vorwurf;
      Wortlaut von David freigegeben.
- [ ] Gestaltung: auf 375 × 667 hell und dunkel lesbar, Eule neben dem Satz,
      „Weiter“ ohne Suchen erreichbar.
- [ ] Elternbereich: ein Satz je Befund, erst ab 3-mal; richtige Antworten
      bauen den Zähler ab.
- [ ] Rechenmeister und Hilfsaufgabe: kein Satz beim Kind.
- [ ] Alles bleibt im Spielstand auf dem Gerät (Abgleich nur wie der Rest des
      Stands); ungeprüfte Werte werden beim Laden verworfen.

## Empfohlene Reihenfolge für die nächste Runde

1. **Urkunde zum Ausdrucken** nach einem Rechenmeister-Lauf, wie im Lernheft.
2. **Halbschriftliche Rechenwege anzeigen**: Bei Plus/Minus mit Zehnerübergang
   die Zwischenschritte als Bild statt nur als Satz.
3. **Mehrere Profile** auf einem Gerät (Geschwister), Umschalter im
   Elternbereich.

## Zurückgestellt

- **Vorlesefunktion** für Aufgabentexte (`speechSynthesis`). Einmal gebaut und
  wieder ausgebaut: Ein Teil der angebotenen Stimmen sind Online-Stimmen, die
  den Aufgabentext an ihren Hersteller schicken – das verträgt sich schlecht
  mit einer App, die sonst ohne Netz auskommt. Wer es erneut angeht, muss auf
  `localService` bestehen und den Knopf ausblenden, wenn es keine solche Stimme
  gibt. Entschieden am 23.08.2026.

## Bewusst nicht geplant

- **Ganze Tabellenzeile am Stück ausfüllen.** Die Rechentabelle fragt weiterhin
  genau ein markiertes Feld ab; so bleibt sie mit der Zahlentastatur bedienbar.
  Entschieden am 21.08.2026.
- **„Erfinde selbst eine Aufgabe“.** Ohne verlässliche Kontrolle der Eingabe
  bringt es im Selbstlernbetrieb zu wenig. Entschieden am 21.08.2026.

## Weitere Ideen

- Zahlenraum bis 1000 als Ausbaustufe für das Ende der 2. Klasse.
- Übungsrunden mit einstellbarer Länge (5 / 10 / 20 Aufgaben).
- Export des Lernstands als JSON, damit ein Gerätewechsel möglich wird.
- Mehr Vielfalt innerhalb der Heft-Themen (weitere Aufgabenvarianten je Stufe).
  Gemessen mit `aufgabenSchluessel` ist der Vorrat dort am dünnsten:
  Einmaleins (92 / 84 / 261), Knobeln Stufe 1 und 2
  (97 / 124), Analogie Stufe 1 (105), Geteilt Stufe 1 (60). Alles unter etwa
  60 macht das
  Aufgabengedächtnis wirkungslos, weil dann bald der ganze Vorrat auf der
  Merkliste steht.
