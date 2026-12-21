import test from "node:test";
import assert from "node:assert/strict";
import { DENKFEHLER, DENKFEHLER_MAX, bucheDenkfehler, elternBefunde, frageDerEule, erkenneDenkfehler, eulenSatz, moeglicheDenkfehler } from "../js/denkfehler.js";
import { plusminus } from "../js/tasks/zahlen.js";
import { mulberry32 } from "../js/random.js";
import "./setup.js";
import { haltZusammen } from "../js/antwort.js";
import { pruefeFortschritt } from "../js/state.js";
import { verschmelze } from "../js/sync.js";

const aufgabe = (a, z, b) => ({ typ: "plusminus/mit-uebergang", rechnung: `${a} ${z} ${b} =` });

/* Unabhängig vom Modul: so, wie ein Kind den jeweiligen Fehler macht. */
function kindRechnet(a, z, b) {
  const plus = z === "+";
  const richtig = plus ? a + b : a - b;
  const [za, ea, zb, eb] = [Math.floor(a / 10), a % 10, Math.floor(b / 10), b % 10];
  const falsch = [["um-eins", richtig - 1], ["um-eins", richtig + 1]];
  if (plus && ea + eb >= 10) falsch.push(["zehner-vergessen", (za + zb) * 10 + ((ea + eb) % 10)]);
  if (!plus && ea < eb) {
    falsch.push(["zehner-vergessen", (za - zb) * 10 + (10 + ea - eb)]);
    falsch.push(["einer-vertauscht", (za - zb) * 10 + (eb - ea)]);
  }
  if (plus) falsch.push(["minus-statt-plus", Math.abs(a - b)]);
  if (!plus) falsch.push(["plus-statt-minus", a + b]);
  return { richtig, falsch };
}

test("über den ganzen Zahlenraum: nur bei genau einer passenden Art, sonst still", () => {
  const gesehen = new Set();
  for (let a = 0; a <= 100; a++) {
    for (let b = 0; b <= 100; b++) {
      for (const z of ["+", "−"]) {
        if (z === "+" ? a + b > 100 : a < b) continue;
        const { richtig, falsch } = kindRechnet(a, z, b);
        for (let zahl = 0; zahl <= 200; zahl++) {
          const arten = new Set(falsch.filter(([, w]) => w === zahl).map(([art]) => art));
          const erwartet = zahl !== richtig && arten.size === 1 ? [...arten][0] : null;
          const erkannt = erkenneDenkfehler(aufgabe(a, z, b), String(zahl));
          if (erkannt !== erwartet) assert.fail(`${a} ${z} ${b} → ${zahl}: ${erkannt} statt ${erwartet}`);
          if (erkannt) gesehen.add(erkannt);
        }
      }
    }
  }
  assert.deepEqual([...gesehen].sort(), [...DENKFEHLER].sort());
});

test("jede Rechnung in den Sätzen stimmt und gehört zur Aufgabe", () => {
  for (let a = 0; a <= 100; a++) {
    for (let b = 0; b <= 100; b++) {
      for (const z of ["+", "−"]) {
        if (z === "+" ? a + b > 100 : a < b) continue;
        for (const art of moeglicheDenkfehler(aufgabe(a, z, b))) {
          const satz = eulenSatz(aufgabe(a, z, b), art);
          for (const [, x, y, ergebnis] of satz.matchAll(/(\d+) \+ (\d+) = (\d+)/g)) {
            assert.equal(Number(x) + Number(y), Number(ergebnis), satz);
          }
          if (art === "einer-vertauscht") {
            assert.ok(satz.includes(`du vielleicht ${b % 10} − ${a % 10} gerechnet`), satz);
            assert.ok(satz.includes(`aber ${a % 10} − ${b % 10}.`), satz);
          }
          if (art === "zehner-vergessen" && z === "−") {
            assert.ok(satz.includes(`Für ${a % 10} − ${b % 10} brauchst`), satz);
          }
          if (art.endsWith("-statt-minus") || art.endsWith("-statt-plus")) {
            assert.ok(satz.includes(`${a} ${z} ${b}.`), satz);
          }
          assert.ok(/Kann es sein|Hast du vielleicht/.test(satz) && !/falsch/i.test(satz), satz);
        }
      }
    }
  }
});

test("Beispiele aus der Idee", () => {
  assert.equal(erkenneDenkfehler(aufgabe(43, "−", 15), "32"), "einer-vertauscht");
  // Zwei Erklärungen möglich (vertauscht oder Zehner vergessen): still.
  assert.equal(erkenneDenkfehler(aufgabe(43, "−", 18), "35"), null);
  // 8 − 5 oder Zehner vergessen: auch das ist zweideutig.
  assert.equal(erkenneDenkfehler(aufgabe(5, "+", 8), "3"), null);
});

test("andere Aufgaben und Antworten bleiben unberührt", () => {
  assert.equal(erkenneDenkfehler({ typ: "analogie/x", rechnung: "43 − 15 =" }, "32"), null);
  assert.equal(erkenneDenkfehler({ typ: "plusminus/platzhalter", rechnung: "43 − ? = 15" }, "29"), null);
  assert.equal(erkenneDenkfehler(aufgabe(43, "−", 15), "Das geht nicht"), null);
  assert.equal(erkenneDenkfehler(aufgabe(43, "−", 15), ""), null);
});

test("echte Aufgaben aus dem Generator werden gelesen", () => {
  const rng = mulberry32(5);
  const gelesen = new Set();
  for (let i = 0; i < 600; i++) {
    const a = plusminus(rng, ((i % 3) + 1));
    if (moeglicheDenkfehler(a).length > 0) gelesen.add(a.typ);
  }
  assert.deepEqual(
    [...gelesen].sort(),
    ["bis20", "mit-uebergang", "ohne-uebergang", "zehner", "zehner-dazu"].map((t) => `plusminus/${t}`)
  );
});

test("Bilanz: dreimal reicht für die Eltern, richtige Antworten räumen wieder ab", () => {
  const bilanz = {};
  const a = aufgabe(43, "−", 15);
  const falsch = () => bucheDenkfehler(bilanz, a, "32", false);
  const richtig = (x = a, l = "28") => bucheDenkfehler(bilanz, x, l, true);
  falsch();
  falsch();
  assert.deepEqual(elternBefunde(bilanz), []);
  richtig();
  richtig();
  falsch();
  assert.deepEqual(elternBefunde(bilanz), ["einer-vertauscht"]);
  richtig(aufgabe(48, "−", 15), "33"); // ohne Übergang: kein Abbau
  // Zwei Erklärungen für 35: Dort hätte sich nichts zeigen können, also auch kein Abbau.
  richtig(aufgabe(43, "−", 18), "25");
  assert.equal(bilanz["einer-vertauscht"], 7);
  richtig();
  assert.deepEqual(elternBefunde(bilanz), []);
  for (let i = 0; i < 20; i++) falsch();
  assert.equal(bilanz["einer-vertauscht"], DENKFEHLER_MAX);
});

test("keine Frage im Rechenmeister und bei der Hilfsaufgabe", () => {
  const a = aufgabe(43, "−", 15);
  assert.match(frageDerEule(a, "32", { meister: false, vorstufe: false }), /5 − 3/);
  assert.equal(frageDerEule(a, "32", { meister: true, vorstufe: false }), null);
  assert.equal(frageDerEule(a, "32", { meister: false, vorstufe: true }), null);
});

test("Spielstand: nur bekannte Arten mit sinnvoller Zahl überleben das Laden und den Abgleich", () => {
  const geprueft = pruefeFortschritt({
    denkfehler: { "um-eins": 4, "einer-vertauscht": -2, "<img>": 9, "plus-statt-minus": "7x" },
  });
  assert.deepEqual(geprueft.denkfehler, { "um-eins": 4 });
  const alt = pruefeFortschritt({ letzterTag: "2026-01-01" });
  const neu = { ...geprueft, letzterTag: "2026-12-21" };
  assert.deepEqual(verschmelze(alt, neu).denkfehler, { "um-eins": 4 });
});

test("Rechnungen werden nicht am Zeilenende getrennt", () => {
  assert.equal(
    haltZusammen("Dann: 65 − 5 = 60, 60 − 1 = 59."),
    "Dann: 65\u00a0−\u00a05\u00a0=\u00a060, 60\u00a0−\u00a01\u00a0=\u00a059."
  );
});
