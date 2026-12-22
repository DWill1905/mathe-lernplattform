import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/** Gerade so viel DOM, wie `el()` und `svgBild()` brauchen. */
function knoten(tag) {
  return {
    tag, kinder: [], className: "", text: "",
    setAttribute() {},
    appendChild(k) { this.kinder.push(k); return k; },
    remove() {},
    set innerHTML(v) { this.text = ""; },
  };
}
const body = knoten("body");
body.classList = { add() {}, remove() {} };
globalThis.document = {
  body,
  createElement: knoten,
  createTextNode: (t) => ({ kinder: [], text: t }),
  querySelector: () => null,
};
const { haengeUrkundeAn, urkundenText } = await import("../js/views/urkunde.js");
const alles = (k) => k.text + k.kinder.map(alles).join(" ");
const klassen = (k) => [k.className ?? "", ...k.kinder.flatMap(klassen)];
const daten = { name: "Mia", richtig: 18, gesamt: 20, sekunden: 192, datum: new Date(2026, 11, 22) };

test("Urkunde nennt Name, Ergebnis, Zeit und Datum", () => {
  haengeUrkundeAn(daten);
  const text = alles(body.kinder.at(-1));
  for (const teil of ["Urkunde", "Mia", "18 von 20 Aufgaben", "3:12", "22. Dezember 2026", "Unterschrift"]) {
    assert.ok(text.includes(teil), teil);
  }
});

test("Ein schwaches Ergebnis wird nicht ausgestellt", () => {
  for (let richtig = 1; richtig <= 20; richtig++) {
    const { satz, mitZeit } = urkundenText(richtig, 20);
    assert.equal(satz.includes("von 20"), richtig > 10 && richtig < 20, satz);
    assert.equal(satz.includes("mitgemacht"), richtig <= 10, satz);
    assert.equal(mitZeit, richtig > 10);
  }
  assert.match(urkundenText(1, 20).satz, /1 Aufgabe richtig/);
  assert.match(urkundenText(20, 20).satz, /alle 20 Aufgaben richtig/);
});

test("Ohne Namen bleibt eine Schreiblinie", () => {
  haengeUrkundeAn({ ...daten, name: "  " });
  assert.ok(klassen(body.kinder.at(-1)).includes("urkunde-name urkunde-leer"));
});

test("Die Urkunde spricht nicht mit dem Netz und entsteht nie über null Richtige", () => {
  const quelle = readFileSync("src/views/urkunde.ts", "utf8");
  assert.doesNotMatch(quelle, /fetch|XMLHttpRequest|sendBeacon|sync\.js|https?:/);
  assert.match(readFileSync("src/views/uebung.ts", "utf8"), /sitzung\.meister && ergebnis\.richtig > 0/);
});
