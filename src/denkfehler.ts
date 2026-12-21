/**
 * Erkennt aus einer falschen Zahl den Denkfehler dahinter. Rein, ohne DOM.
 *
 * Die Eule fragt nur dann nach, wenn GENAU EINE Fehlerart zur Zahl passt.
 * Passen zwei (43 − 18 → 35: Einer vertauscht oder Zehner vergessen) oder
 * keine, bleibt sie still – ein falscher Hinweis wäre schlimmer als keiner.
 */
import type { Aufgabe } from "./types.js";

export const DENKFEHLER = [
  "einer-vertauscht",
  "zehner-vergessen",
  "um-eins",
  "plus-statt-minus",
  "minus-statt-plus",
] as const;

export type Denkfehler = (typeof DENKFEHLER)[number];

/*
 * Die Bilanz zählt Punkte, nicht Male: Ein erkannter Fehler bringt 3, eine
 * richtige Antwort nimmt 1. Mit 1 gegen 1 wäre „um eins“ nie im
 * Elternbereich angekommen, weil jede richtige Rechnung es wieder löschte.
 * Ab 7 heißt: dreimal, auch mit bis zu zwei richtigen Antworten dazwischen.
 * Der Deckel sorgt dafür, dass ein überwundener Fehler bald verschwindet.
 */
const PUNKTE_JE_FEHLER = 3;
export const DENKFEHLER_AB = 7;
export const DENKFEHLER_MAX = 15;

/** Die Arten, die oft genug vorkamen, um im Elternbereich zu stehen. */
export function elternBefunde(bilanz: Readonly<Record<string, number>>): Denkfehler[] {
  return DENKFEHLER.filter((art) => (bilanz[art] ?? 0) >= DENKFEHLER_AB);
}

export const ELTERN_SAETZE: Readonly<Record<Denkfehler, string>> = {
  "einer-vertauscht": "Bei den Einern wird beim Minusrechnen oft getauscht (5 − 3 statt 3 − 5).",
  "zehner-vergessen": "Beim Rechnen über den Zehner geht ein Zehner verloren oder bleibt zu viel stehen.",
  "um-eins": "Ergebnisse liegen oft genau um 1 daneben, vermutlich beim Zählen.",
  "plus-statt-minus": "Bei Minusaufgaben wird manchmal plus gerechnet.",
  "minus-statt-plus": "Bei Plusaufgaben wird manchmal minus gerechnet.",
};

interface Rechnung {
  a: number;
  plus: boolean;
  b: number;
}

/** Nur `a + b =` und `a − b =` aus „Plus & Minus“ – alles andere bleibt außen vor. */
function lies(aufgabe: Pick<Aufgabe, "typ" | "rechnung">): Rechnung | null {
  if (!aufgabe.typ.startsWith("plusminus/")) return null;
  const teile = /^(\d+) ([+−]) (\d+) =$/.exec(aufgabe.rechnung ?? "");
  if (!teile) return null;
  return { a: Number(teile[1]), plus: teile[2] === "+", b: Number(teile[3]) };
}

/** Die Zahl, die bei jeder hier möglichen Fehlerart herauskäme. */
function fehlerzahlen({ a, plus, b }: Rechnung): Partial<Record<Denkfehler, number[]>> {
  const richtig = plus ? a + b : a - b;
  const einerA = a % 10;
  const einerB = b % 10;
  const uebergang = plus ? einerA + einerB >= 10 : einerA < einerB;
  const zahlen: Partial<Record<Denkfehler, number[]>> = {
    "um-eins": [richtig - 1, richtig + 1],
  };
  if (uebergang) {
    zahlen["zehner-vergessen"] = [plus ? richtig - 10 : richtig + 10];
    if (!plus) {
      zahlen["einer-vertauscht"] = [(Math.floor(a / 10) - Math.floor(b / 10)) * 10 + (einerB - einerA)];
    }
  }
  if (plus) {
    // Ist die erste Zahl kleiner, zieht ein Kind sie von der zweiten ab.
    zahlen["minus-statt-plus"] = [Math.abs(a - b)];
  } else {
    zahlen["plus-statt-minus"] = [a + b];
  }
  return zahlen;
}

/** Welche Fehlerarten bei dieser Aufgabe überhaupt vorkommen können. */
export function moeglicheDenkfehler(aufgabe: Pick<Aufgabe, "typ" | "rechnung">): Denkfehler[] {
  const rechnung = lies(aufgabe);
  return rechnung ? (Object.keys(fehlerzahlen(rechnung)) as Denkfehler[]) : [];
}

/** Die eine passende Fehlerart zur Antwort, sonst `null`. */
export function erkenneDenkfehler(
  aufgabe: Pick<Aufgabe, "typ" | "rechnung">,
  antwort: string
): Denkfehler | null {
  const rechnung = lies(aufgabe);
  if (!rechnung || !/^\d+$/.test(antwort.trim())) return null;
  const zahl = Number(antwort);
  const richtig = rechnung.plus ? rechnung.a + rechnung.b : rechnung.a - rechnung.b;
  if (zahl === richtig) return null;
  const zahlen = fehlerzahlen(rechnung);
  const passend = moeglicheDenkfehler(aufgabe).filter((art) => zahlen[art]!.includes(zahl));
  return passend.length === 1 ? passend[0]! : null;
}

/**
 * Was die Eule das Kind nach einer falschen Antwort fragt – oder `null`.
 * Im Rechenmeister läuft die Uhr, bei der Hilfsaufgabe wird nicht nachgefragt.
 */
export function frageDerEule(
  aufgabe: Pick<Aufgabe, "typ" | "rechnung">,
  antwort: string,
  lage: { meister: boolean; vorstufe: boolean }
): string | null {
  if (lage.meister || lage.vorstufe) return null;
  const art = erkenneDenkfehler(aufgabe, antwort);
  return art ? eulenSatz(aufgabe, art) : null;
}

/** Die Frage der Eule. Die Aufgabe muss zur erkannten Art passen. */
export function eulenSatz(aufgabe: Pick<Aufgabe, "typ" | "rechnung">, art: Denkfehler): string {
  const { a, plus, b } = lies(aufgabe)!;
  const einerA = a % 10;
  const einerB = b % 10;
  switch (art) {
    case "einer-vertauscht":
      return `Hast du vielleicht ${einerB} − ${einerA} gerechnet? Bei den Einern steht aber ${einerA} − ${einerB}.`;
    case "zehner-vergessen":
      return plus
        ? `Kann es sein, dass dir ein Zehner fehlt? ${einerA} + ${einerB} = ${einerA + einerB}, da steckt noch ein Zehner drin.`
        : `Kann es sein, dass du einen Zehner zu viel hast? Für ${einerA} − ${einerB} brauchst du einen Zehner. Der ist dann weg.`;
    case "um-eins":
      return "Ganz knapp! Kann es sein, dass du dich um 1 verzählt hast?";
    case "plus-statt-minus":
      return `Kann es sein, dass du plus gerechnet hast? Hier steht aber minus: ${a} − ${b}.`;
    case "minus-statt-plus":
      return `Kann es sein, dass du minus gerechnet hast? Hier steht aber plus: ${a} + ${b}.`;
  }
}

/**
 * Schreibt die Denkfehler-Bilanz fort: Ein erkannter Fehler zählt hoch, eine
 * richtige Antwort baut ab – aber nur die Arten, die sich bei dieser Aufgabe
 * auch eindeutig hätten zeigen können.
 */
export function bucheDenkfehler(
  bilanz: Record<string, number>,
  aufgabe: Pick<Aufgabe, "typ" | "rechnung">,
  antwort: string,
  richtig: boolean
): void {
  if (!richtig) {
    const art = erkenneDenkfehler(aufgabe, antwort);
    if (art) bilanz[art] = Math.min(DENKFEHLER_MAX, (bilanz[art] ?? 0) + PUNKTE_JE_FEHLER);
    return;
  }
  const rechnung = lies(aufgabe);
  if (!rechnung) return;
  const zahlen = fehlerzahlen(rechnung);
  for (const art of moeglicheDenkfehler(aufgabe)) {
    if (!zahlen[art]!.some((zahl) => erkenneDenkfehler(aufgabe, String(zahl)) === art)) continue;
    const stand = (bilanz[art] ?? 0) - 1;
    if (stand > 0) bilanz[art] = stand;
    else delete bilanz[art];
  }
}
