import test from "node:test";
import assert from "node:assert/strict";
import { sprungText, sprungweg, sprungwegFuer } from "../js/sprungweg.js";
import { sprungbild } from "../js/figures.js";
import { plusminus } from "../js/tasks/zahlen.js";
import { mulberry32 } from "../js/random.js";

/** Alle Zahlen in der Reihenfolge, in der sie im Bild stehen. */
const texte = (svg) => [...svg.matchAll(/<text x="([\d.]+)"[^>]*>([^<]+)<\/text>/g)].map((t) => [Number(t[1]), t[2]]);

test("Sprungbild stimmt für jede Aufgabe mit Zehnerübergang bis 100", () => {
  let geprueft = 0;
  for (const zeichen of ["+", "−"]) {
    for (let a = 0; a <= 100; a++) {
      for (let b = 0; b <= 100; b++) {
        const ergebnis = zeichen === "+" ? a + b : a - b;
        if (ergebnis < 0 || ergebnis > 100) continue;
        const weg = sprungweg(a, b, zeichen);
        // Aus den Zahlen selbst: Wechselt der Zehner anders als bei den Zehnern allein?
        const richtung = zeichen === "+" ? 1 : -1;
        const zehnerAllein = a + richtung * (b - (b % 10));
        const kreuzt =
          zeichen === "+" ? (a % 10) + (b % 10) > 10 : Math.floor(ergebnis / 10) < Math.floor(zehnerAllein / 10);
        if (!weg) {
          // Ohne Bild nur, wenn kein Übergang oder ein Sprung genügt.
          assert.ok(!kreuzt || (b < 10 && a % 10 === 0), `${a} ${zeichen} ${b} ohne Bild`);
          continue;
        }
        assert.ok(kreuzt, `${a} ${zeichen} ${b} hat keinen Übergang`);
        geprueft++;
        assert.ok(weg.spruenge.length >= 2 && weg.spruenge.length <= 3);
        assert.ok(weg.spruenge.every((w) => w > 0));
        assert.equal(weg.spruenge.reduce((s, w) => s + w, 0), b);
        // Aus dem BILD zurücklesen: Bogen für Bogen nachrechnen.
        const alle = texte(sprungbild(a, zeichen, weg.spruenge));
        const boegen = alle.filter(([, t]) => /^[+−]/.test(t));
        const zahlen = alle.filter(([, t]) => !/^[+−]/.test(t));
        assert.equal(zahlen.length, boegen.length + 1);
        assert.equal(Number(zahlen[0][1]), a);
        boegen.forEach(([x, t], i) => {
          assert.equal(t[0], zeichen);
          assert.equal(Number(zahlen[i][1]) + richtung * Number(t.slice(1)), Number(zahlen[i + 1][1]));
          assert.ok((zahlen[i + 1][0] - zahlen[i][0]) * richtung > 0, "Richtung");
          assert.ok(x > Math.min(zahlen[i][0], zahlen[i + 1][0]) && x < Math.max(zahlen[i][0], zahlen[i + 1][0]));
        });
        assert.equal(Number(zahlen.at(-1)[1]), ergebnis);
        // Vor dem letzten Sprung steht man auf einem vollen Zehner.
        const halt = Number(zahlen.at(-2)[1]);
        assert.equal(halt % 10, 0, `${a} ${zeichen} ${b}`);
      }
    }
  }
  assert.ok(geprueft > 1500);
});

test("Die drei Beispiele", () => {
  assert.deepEqual(sprungweg(43, 15, "−").spruenge, [10, 3, 2]);
  assert.deepEqual(sprungweg(27, 15, "+").spruenge, [10, 3, 2]);
  assert.deepEqual(sprungweg(85, 26, "−").spruenge, [20, 5, 1]);
  assert.deepEqual(sprungweg(40, 27, "−").spruenge, [20, 7]);
});

test("Erzeugte Übergangsaufgaben bekommen alle ein Bild mit ihrer Lösung", () => {
  const rng = mulberry32(5);
  let gesehen = 0;
  for (let i = 0; i < 2000; i++) {
    const aufgabe = plusminus(rng, 3);
    if (aufgabe.typ !== "plusminus/mit-uebergang") continue;
    const weg = sprungwegFuer(aufgabe);
    assert.ok(weg, aufgabe.rechnung);
    assert.equal(texte(sprungbild(weg.start, weg.zeichen, weg.spruenge)).at(-1)[1], aufgabe.loesung);
    gesehen++;
  }
  assert.ok(gesehen > 100);
});

test("Bis 20: Bild genau dann, wenn der Satz an der Zehnerzahl anhält, mit denselben Schritten", () => {
  const rng = mulberry32(11);
  let mit = 0;
  for (let i = 0; i < 20000; i++) {
    const aufgabe = plusminus(rng, 1);
    if (aufgabe.typ !== "plusminus/bis20") continue;
    const weg = sprungwegFuer(aufgabe);
    assert.equal(!!weg, aufgabe.erklaerung.startsWith("Erst bis"), aufgabe.rechnung);
    if (!weg) continue;
    mit++;
    const schritte = aufgabe.erklaerung.match(/\d+ [+−] \d+ = \d+/g);
    assert.equal(sprungText(weg), schritte.join(", dann "), aufgabe.rechnung);
  }
  assert.ok(mit > 1000);
});

test("Die Bildbeschreibung nennt jeden Zwischenhalt", () => {
  assert.equal(sprungText(sprungweg(20, 13, "−")), "20 − 10 = 10, dann 10 − 3 = 7");
});
