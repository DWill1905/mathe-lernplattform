/**
 * Halbschriftlicher Rechenweg mit Zehnerübergang: die Sprünge am Rechenstrich.
 * Rein, ohne DOM.
 *
 * Derselbe Weg wie im Rechenweg-Satz: erst die Zehner, dann bis zum vollen
 * Zehner, dann der Rest.
 */
import type { Aufgabe } from "./types.js";

export interface Sprungweg {
  start: number;
  zeichen: "+" | "−";
  /** Sprungweiten, alle positiv. */
  spruenge: number[];
}

/** `null`, wenn die Rechnung nicht über den Zehner geht oder ein Sprung genügt. */
export function sprungweg(a: number, b: number, zeichen: "+" | "−"): Sprungweg | null {
  const plus = zeichen === "+";
  const einerA = a % 10;
  const einerB = b % 10;
  const ueber = plus ? einerA + einerB > 10 : einerB > einerA;
  if (!ueber) return null;
  // Bis zum vollen Zehner; liegt man schon darauf (40 − 27), gibt es keinen Halt.
  const bisZehner = plus ? 10 - einerA : einerA;
  const einer = bisZehner === 0 ? [einerB] : [bisZehner, einerB - bisZehner];
  const spruenge = [b - einerB, ...einer].filter((weite) => weite > 0);
  return spruenge.length > 1 ? { start: a, zeichen, spruenge } : null;
}

/** Nur für die reinen Plus- und Minusaufgaben, deren Rechnung dasteht. */
export function sprungwegFuer(aufgabe: Aufgabe): Sprungweg | null {
  if (!aufgabe.typ.startsWith("plusminus/")) return null;
  const teile = /^(\d+) ([+−]) (\d+) =$/.exec(aufgabe.rechnung ?? "");
  if (!teile) return null;
  const [a, b, zeichen] = [Number(teile[1]), Number(teile[3]), teile[2] as "+" | "−"];
  return aufgabe.typ === "plusminus/bis20" ? ueberDieZehn(a, b, zeichen) : sprungweg(a, b, zeichen);
}

/**
 * Bis 20 hält der Rechenweg-Satz nur an der nächsten Zehnerzahl an, auch bei
 * zweistelligem zweiten Summanden (2 + 16 = 2 + 8 + 8). Das Bild folgt ihm.
 */
function ueberDieZehn(a: number, b: number, zeichen: "+" | "−"): Sprungweg | null {
  const plus = zeichen === "+";
  const zehner = (plus ? Math.ceil(a / 10) : Math.floor(a / 10)) * 10;
  const bis = Math.abs(zehner - a);
  return bis > 0 && b > bis ? { start: a, zeichen, spruenge: [bis, b - bis] } : null;
}

/** Die Sprünge als Satz – die Beschreibung des Bildes für Screenreader. */
export function sprungText({ start, zeichen, spruenge }: Sprungweg): string {
  let stand = start;
  return spruenge
    .map((weite) => `${stand} ${zeichen} ${weite} = ${(stand += zeichen === "+" ? weite : -weite)}`)
    .join(", dann ");
}
