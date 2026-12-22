/**
 * Erklärbilder als SVG-Zeichenketten. Bewusst ohne DOM-Zugriff, damit die
 * Funktionen direkt testbar sind.
 *
 * Farben werden ausschließlich über CSS-Klassen (`fig-*` in `style.css`)
 * gesetzt – sonst bricht der Dunkelmodus.
 */

function huelle(breite: number, hoehe: number, inhalt: string): string {
  return `<svg viewBox="0 0 ${breite} ${hoehe}" class="fig" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inhalt}</svg>`;
}

/* ------------------------------------------------------------------ Uhr */

/** Analoge Uhr mit Stunden- und Minutenzeiger. */
export function uhr(stunde: number, minute: number): string {
  const m = ((minute % 60) + 60) % 60;
  const h = ((stunde % 12) + 12) % 12;
  const mitte = 100;
  const radius = 88;

  let teile = `<circle cx="100" cy="100" r="${radius}" class="fig-flaeche"/>`;
  teile += `<circle cx="100" cy="100" r="${radius}" class="fig-linie" fill="none" stroke-width="4"/>`;

  for (let i = 0; i < 60; i++) {
    const winkel = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const voll = i % 5 === 0;
    const innen = radius - (voll ? 12 : 6);
    const x1 = mitte + Math.cos(winkel) * innen;
    const y1 = mitte + Math.sin(winkel) * innen;
    const x2 = mitte + Math.cos(winkel) * (radius - 2);
    const y2 = mitte + Math.sin(winkel) * (radius - 2);
    teile += `<line x1="${r(x1)}" y1="${r(y1)}" x2="${r(x2)}" y2="${r(y2)}" class="fig-linie" stroke-width="${voll ? 3 : 1.5}"/>`;
  }

  for (let i = 1; i <= 12; i++) {
    const winkel = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const x = mitte + Math.cos(winkel) * (radius - 26);
    const y = mitte + Math.sin(winkel) * (radius - 26);
    teile += `<text x="${r(x)}" y="${r(y + 6)}" class="fig-text" text-anchor="middle" font-size="18">${i}</text>`;
  }

  const minutenWinkel = (m / 60) * Math.PI * 2 - Math.PI / 2;
  const stundenWinkel = ((h + m / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  teile += zeiger(mitte, stundenWinkel, 46, 7, "fig-zeiger-stunde");
  teile += zeiger(mitte, minutenWinkel, 70, 5, "fig-zeiger-minute");
  teile += `<circle cx="100" cy="100" r="6" class="fig-zeiger-punkt"/>`;

  return huelle(200, 200, teile);
}

function zeiger(mitte: number, winkel: number, laenge: number, breite: number, klasse: string): string {
  const x = mitte + Math.cos(winkel) * laenge;
  const y = mitte + Math.sin(winkel) * laenge;
  return `<line x1="${mitte}" y1="${mitte}" x2="${r(x)}" y2="${r(y)}" class="${klasse}" stroke-width="${breite}" stroke-linecap="round"/>`;
}

/* ---------------------------------------------------------------- Geld */

/** Reihe aus Münzen und Scheinen. Werte in Cent. */
export function geldbild(werte: readonly number[]): string {
  const proReihe = 5;
  const reihen = Math.ceil(werte.length / proReihe);
  // Nur die tatsächlich belegten Spalten zählen – sonst schrumpfen wenige
  // Münzen auf ein Fünftel der Bildbreite zusammen.
  const breite = Math.max(1, Math.min(werte.length, proReihe)) * 76;
  const hoehe = reihen * 76;
  let teile = "";
  werte.forEach((wert, i) => {
    const spalte = i % proReihe;
    const reihe = Math.floor(i / proReihe);
    const x = spalte * 76 + 38;
    const y = reihe * 76 + 38;
    teile += wert >= 500 ? schein(x, y, wert) : muenze(x, y, wert);
  });
  return huelle(breite, hoehe, teile);
}

/**
 * Eine Münze. `radius` ist einstellbar, weil dieselbe Münze einmal groß im
 * Erklärbild liegt und einmal klein im Kopf der Geldtabelle steht; Schrift und
 * Strichstärke wachsen mit, sonst wird die Beschriftung unleserlich.
 */
function muenze(x: number, y: number, cent: number, radius = 31): string {
  const klasse = cent >= 100 ? "fig-muenze-euro" : cent >= 10 ? "fig-muenze-gold" : "fig-muenze-kupfer";
  const beschriftung = cent >= 100 ? `${cent / 100} €` : `${cent} ct`;
  const schrift = Math.round(radius * 0.55);
  return (
    `<circle cx="${x}" cy="${y}" r="${radius}" class="${klasse}"/>` +
    `<circle cx="${x}" cy="${y}" r="${radius}" class="fig-linie" fill="none" stroke-width="${r(radius * 0.08)}"/>` +
    `<text x="${x}" y="${y + schrift / 2.7}" class="fig-muenze-text" text-anchor="middle" font-size="${schrift}">${beschriftung}</text>`
  );
}

function schein(x: number, y: number, cent: number, radius = 31): string {
  const halbBreite = r(radius * 1.1);
  const halbHoehe = r(radius * 0.68);
  const schrift = Math.round(radius * 0.55);
  return (
    `<rect x="${x - halbBreite}" y="${y - halbHoehe}" width="${halbBreite * 2}" height="${halbHoehe * 2}" rx="5" class="fig-schein"/>` +
    `<rect x="${x - halbBreite}" y="${y - halbHoehe}" width="${halbBreite * 2}" height="${halbHoehe * 2}" rx="5" class="fig-linie" fill="none" stroke-width="${r(radius * 0.08)}"/>` +
    `<text x="${x}" y="${y + schrift / 2.7}" class="fig-muenze-text" text-anchor="middle" font-size="${schrift}">${cent / 100} €</text>`
  );
}

/* ---------------------------------------------------------- Geldtabelle */

/** Breite der Betragsspalte, Breite einer Sortenspalte, Höhen der zwei Zeilen. */
const GELD_BETRAG_BREITE = 96;
const GELD_SPALTE_BREITE = 60;
const GELD_KOPF_HOEHE = 58;
const GELD_ZEILE_HOEHE = 48;

/**
 * Eine Zeile der Geldtabelle aus dem Heft: links der Betrag, dann je eine
 * Spalte für eine Münzen- oder Scheinsorte. Eingetragen wird, WIE VIELE Stücke
 * jeder Sorte man braucht.
 *
 * Genau EIN Feld ist markiert und trägt ein Fragezeichen – dieselbe Regel wie
 * bei der Rechentabelle: So bleibt die Aufgabe mit der Zahlentastatur
 * bedienbar, statt sechs Felder auf einmal zu verlangen. Felder, die schon
 * ausgefüllt sind, zeigen ihre Zahl; die übrigen bleiben leer.
 *
 * Jede Zelle gibt ein Textelement aus, auch ein leeres – nur dadurch lässt
 * sich die Tabelle im Test aus dem BILD zurücklesen statt aus den
 * Zwischenwerten des Generators.
 */
export function geldtabelle(
  betragText: string,
  sorten: readonly number[],
  gezeigt: readonly (number | null)[],
  markiert: number
): string {
  const breite = GELD_BETRAG_BREITE + sorten.length * GELD_SPALTE_BREITE;
  const hoehe = GELD_KOPF_HOEHE + GELD_ZEILE_HOEHE;

  const rahmen = (x: number, y: number, b: number, h: number, klasse: string): string =>
    `<rect x="${x}" y="${y}" width="${b}" height="${h}" class="${klasse}"/>` +
    `<rect x="${x}" y="${y}" width="${b}" height="${h}" class="fig-linie" fill="none" stroke-width="2"/>`;

  // Kopf: links das Wort „Betrag", rechts je Spalte die Münze oder der Schein.
  let teile = rahmen(0, 0, GELD_BETRAG_BREITE, GELD_KOPF_HOEHE, "fig-tabelle-kopf");
  teile += `<text x="${GELD_BETRAG_BREITE / 2}" y="${GELD_KOPF_HOEHE / 2 + 6}" class="fig-text" text-anchor="middle" font-size="18">Betrag</text>`;
  sorten.forEach((wert, i) => {
    const x = GELD_BETRAG_BREITE + i * GELD_SPALTE_BREITE;
    teile += rahmen(x, 0, GELD_SPALTE_BREITE, GELD_KOPF_HOEHE, "fig-tabelle-kopf");
    const mitte = x + GELD_SPALTE_BREITE / 2;
    teile += wert >= 500 ? schein(mitte, GELD_KOPF_HOEHE / 2, wert, 22) : muenze(mitte, GELD_KOPF_HOEHE / 2, wert, 22);
  });

  // Zeile: der Betrag und die Felder.
  teile += rahmen(0, GELD_KOPF_HOEHE, GELD_BETRAG_BREITE, GELD_ZEILE_HOEHE, "fig-tabelle-kopf");
  teile += `<text x="${GELD_BETRAG_BREITE / 2}" y="${GELD_KOPF_HOEHE + GELD_ZEILE_HOEHE / 2 + 7}" class="fig-text" text-anchor="middle" font-size="20">${betragText}</text>`;
  sorten.forEach((_, i) => {
    const x = GELD_BETRAG_BREITE + i * GELD_SPALTE_BREITE;
    const istMarkiert = i === markiert;
    teile += rahmen(
      x,
      GELD_KOPF_HOEHE,
      GELD_SPALTE_BREITE,
      GELD_ZEILE_HOEHE,
      istMarkiert ? "fig-stein-luecke" : "fig-tabelle-feld"
    );
    const wert = gezeigt[i];
    const text = istMarkiert ? "?" : wert === null || wert === undefined ? "" : String(wert);
    teile += `<text x="${x + GELD_SPALTE_BREITE / 2}" y="${GELD_KOPF_HOEHE + GELD_ZEILE_HOEHE / 2 + 7}" class="${istMarkiert ? "fig-text-marke" : "fig-text"}" text-anchor="middle" font-size="20">${text}</text>`;
  });

  return huelle(breite, hoehe, teile);
}

/* ------------------------------------------------------------- Formen */

export type FormName =
  | "Quadrat"
  | "Rechteck"
  | "Dreieck"
  | "Kreis"
  | "Fünfeck"
  | "Sechseck"
  | "Raute"
  | "Trapez";

const FORM_ECKEN: Record<FormName, number> = {
  Quadrat: 4,
  Rechteck: 4,
  Dreieck: 3,
  Kreis: 0,
  Fünfeck: 5,
  Sechseck: 6,
  Raute: 4,
  Trapez: 4,
};

export function eckenZahl(form: FormName): number {
  return FORM_ECKEN[form];
}

export const ALLE_FORMEN: readonly FormName[] = Object.keys(FORM_ECKEN) as FormName[];

/**
 * Formen, die im Deutschen weiblich sind. Die Raute ist die einzige in dieser
 * Liste – und genau solche Einzelfälle rutschen durch: In der Aufgabe stand
 * „Ein Raute hat 4 Ecken". Dasselbe Muster wie beim Wesfall der Vornamen
 * (`wesfall()` in `tasks/helpers.ts`), wo „Jonass" herauskam.
 */
const WEIBLICHE_FORMEN: ReadonlySet<string> = new Set<FormName>(["Raute"]);

/** Formname mit richtigem unbestimmten Artikel: „Ein Dreieck", „Eine Raute". */
export function mitArtikel(name: FormName, gross = true): string {
  const artikel = WEIBLICHE_FORMEN.has(name) ? "eine" : "ein";
  return `${gross ? artikel[0]!.toUpperCase() + artikel.slice(1) : artikel} ${name}`;
}

/**
 * Wie die Form AUSSIEHT – ohne ihren Namen zu nennen.
 *
 * „Welche Form ist das?" stand über einem Bild, dessen Beschreibung „Ein
 * Trapez" lautete: die Lösung, wörtlich. Wer die Seite mit einem Screenreader
 * bedient, bekam die Antwort geschenkt.
 *
 * Die Merkmale verraten sie nicht – aus ihnen den Namen zu machen IST die
 * Aufgabe. Jede Beschreibung passt zu dem, was `formInhalt()` wirklich
 * zeichnet: Das Rechteck ist breiter als hoch, das Trapez oben schmaler als
 * unten, die Raute steht auf einer Ecke.
 */
const FORM_MERKMALE: Record<FormName, string> = {
  Kreis: "Diese Form ist ganz rund und hat keine einzige Ecke.",
  Dreieck: "Diese Form hat drei Ecken und drei gerade Seiten.",
  Quadrat: "Diese Form hat vier Ecken und vier gleich lange Seiten.",
  Rechteck: "Diese Form hat vier Ecken, zwei lange und zwei kurze Seiten.",
  Raute: "Diese Form hat vier gleich lange Seiten und steht auf einer Ecke.",
  Trapez: "Diese Form hat vier Ecken und ist oben schmaler als unten.",
  Fünfeck: "Diese Form hat fünf Ecken und fünf gerade Seiten.",
  Sechseck: "Diese Form hat sechs Ecken und sechs gerade Seiten.",
};

/**
 * Die Form als Beschreibung ihrer Merkmale, nicht als Name.
 *
 * Bewusst GANZE SÄTZE: Als Fragmente hinter „Eine Form mit …" stand dort
 * „mit vier gleich lange Seiten" und „mit ganz rund" – der Dativ hinter „mit"
 * stolpert über jede Aufzählung. Dieselbe Art Falle wie beim Wesfall der
 * Vornamen und beim Artikel der Raute.
 */
export function formMerkmale(name: FormName): string {
  return FORM_MERKMALE[name];
}

/**
 * Alles, was gezeichnet werden kann – inklusive der Ellipse. Die steht
 * bewusst NICHT in `ALLE_FORMEN`: „Ellipse“ ist kein Wort für die 2. Klasse
 * und stünde sonst sofort in „Welche Form ist das?“. Gebraucht wird sie nur
 * als Fast-Treffer unter den Kreisen.
 */
export type Zeichenform = FormName | "Ellipse";

/** Zeichnet eine ebene Figur mittig in ein 200×200-Feld. */
export function form(name: FormName): string {
  return huelle(200, 200, formInhalt(name));
}

/** Größe und Lage einer Figur – für „Welche Form passt nicht?“. */
export interface Formlage {
  /** Anteil der vollen Zeichnung, z. B. 0.7. */
  groesse?: number;
  /**
   * Drehung in Grad. Höchstens ±20 verwenden: Ein um 45° gedrehtes Quadrat
   * ist von einer Raute nicht mehr zu unterscheiden, und dann hätte die
   * Aufgabe zwei richtige Antworten.
   */
  drehung?: number;
}

/**
 * Dieselbe Figur in anderer Größe und Lage. Im Heft liegen die Formen einer
 * Gruppe gedreht und verschieden groß nebeneinander – sie trotzdem
 * wiederzuerkennen ist Teil der Übung.
 */
export function formVariante(name: Zeichenform, lage: Formlage = {}): string {
  const groesse = lage.groesse ?? 1;
  const drehung = lage.drehung ?? 0;
  const gedreht = `rotate(${r(drehung)}) scale(${r(groesse)})`;
  return huelle(
    200,
    200,
    `<g transform="translate(100 100) ${gedreht} translate(-100 -100)">${formInhalt(name)}</g>`
  );
}

/**
 * Nur die Zeichnung einer Figur, ohne SVG-Hülle. So lässt sich dieselbe Form
 * auch in eine Musterreihe einsetzen, ohne sie ein zweites Mal zu beschreiben.
 */
function formInhalt(name: Zeichenform): string {
  switch (name) {
    case "Ellipse":
      return (
        `<ellipse cx="100" cy="100" rx="88" ry="54" class="fig-flaeche-bunt"/>` +
        `<ellipse cx="100" cy="100" rx="88" ry="54" class="fig-linie" fill="none" stroke-width="4"/>`
      );
    case "Kreis":
      return `<circle cx="100" cy="100" r="74" class="fig-flaeche-bunt"/><circle cx="100" cy="100" r="74" class="fig-linie" fill="none" stroke-width="4"/>`;
    case "Quadrat":
      // Bewusst so groß wie die übrigen Figuren: In der Musterreihe stehen
      // sie nebeneinander, und ein Quadrat von 60 Einheiten sah neben dem
      // Sechseck mit 156 wie ein Punkt aus.
      return rechteckForm(30, 30, 170, 170);
    case "Rechteck":
      return rechteckForm(24, 62, 176, 138);
    case "Dreieck":
      return polygon([
        [100, 26],
        [178, 168],
        [22, 168],
      ]);
    case "Raute":
      return polygon([
        [100, 22],
        [172, 100],
        [100, 178],
        [28, 100],
      ]);
    case "Trapez":
      return polygon([
        [58, 56],
        [142, 56],
        [180, 150],
        [20, 150],
      ]);
    case "Fünfeck":
      return polygon(regelmaessig(5, 78));
    case "Sechseck":
      return polygon(regelmaessig(6, 78));
  }
}

function rechteckForm(x1: number, y1: number, x2: number, y2: number): string {
  const w = x2 - x1;
  const h = y2 - y1;
  return (
    `<rect x="${x1}" y="${y1}" width="${w}" height="${h}" rx="4" class="fig-flaeche-bunt"/>` +
    `<rect x="${x1}" y="${y1}" width="${w}" height="${h}" rx="4" class="fig-linie" fill="none" stroke-width="4"/>`
  );
}

function polygon(punkte: readonly (readonly [number, number])[]): string {
  const p = punkte.map(([x, y]) => `${r(x)},${r(y)}`).join(" ");
  return (
    `<polygon points="${p}" class="fig-flaeche-bunt"/>` +
    `<polygon points="${p}" class="fig-linie" fill="none" stroke-width="4" stroke-linejoin="round"/>`
  );
}

function regelmaessig(ecken: number, radius: number): [number, number][] {
  const punkte: [number, number][] = [];
  for (let i = 0; i < ecken; i++) {
    const winkel = (i / ecken) * Math.PI * 2 - Math.PI / 2;
    punkte.push([100 + Math.cos(winkel) * radius, 100 + Math.sin(winkel) * radius]);
  }
  return punkte;
}

/**
 * Figur mit eingezeichneter Linie – Frage: Ist das eine Spiegelachse?
 *
 * Die falsche Linie verläuft schräg und bewusst NICHT durch den Mittelpunkt:
 * Eine senkrechte Linie daneben lag bei schmalen Figuren (Quadrat: x 70–130)
 * komplett neben der Form, und jede Gerade DURCH den Mittelpunkt wäre beim
 * Kreis eine echte Spiegelachse. Sie schneidet alle vier verwendeten Formen.
 */
export function spiegelachse(name: FormName, richtig: boolean): string {
  const basis = form(name).replace("</svg>", "");
  const linie = richtig
    ? `<line x1="100" y1="8" x2="100" y2="192" class="fig-achse"/>`
    : `<line x1="40" y1="20" x2="180" y2="150" class="fig-achse"/>`;
  return `${basis}${linie}</svg>`;
}

/* -------------------------------------------------------- Zahlenstrahl */

/** Zahlenstrahl von 0 bis `max` mit einem markierten Wert (oder Fragezeichen). */
export function zahlenstrahl(max: number, markiert: number | null, schritt = 10): string {
  const breite = 520;
  const links = 30;
  const rechts = breite - 30;
  const y = 70;
  let teile = `<line x1="${links}" y1="${y}" x2="${rechts}" y2="${y}" class="fig-linie" stroke-width="3"/>`;
  teile += `<polygon points="${rechts},${y} ${rechts - 12},${y - 6} ${rechts - 12},${y + 6}" class="fig-voll"/>`;
  for (let wert = 0; wert <= max; wert += schritt) {
    const x = links + ((rechts - links - 16) * wert) / max;
    teile += `<line x1="${r(x)}" y1="${y - 10}" x2="${r(x)}" y2="${y + 10}" class="fig-linie" stroke-width="2.5"/>`;
    /*
     * Beschriftet werden nur Anfang, Mitte und Ende – und nie die markierte
     * Stelle. Bis 1.42.16 stand unter JEDEM Strich seine Zahl, auch unter dem
     * Fragezeichen: Die Antwort war im Bild abzulesen. Und mit allen Nachbarn
     * beschriftet (30, ?, 50) gäbe es nichts mehr abzuzählen.
     */
    if (wert !== markiert && (wert === 0 || wert === max || wert * 2 === max)) {
      teile += `<text x="${r(x)}" y="${y + 32}" class="fig-text" text-anchor="middle" font-size="17">${wert}</text>`;
    }
  }
  if (markiert !== null) {
    const x = links + ((rechts - links - 16) * markiert) / max;
    teile += `<circle cx="${r(x)}" cy="${y}" r="10" class="fig-marke"/>`;
    teile += `<text x="${r(x)}" y="${y - 22}" class="fig-text-marke" text-anchor="middle" font-size="22">?</text>`;
  }
  return huelle(breite, 110, teile);
}

/* --------------------------------------------------------- Punktefeld */

/** Punktefeld für Malaufgaben: `reihen` Reihen zu je `spalten` Punkten. */
export function punktefeld(reihen: number, spalten: number): string {
  const abstand = 30;
  const rand = 20;
  const breite = spalten * abstand + rand * 2 - (abstand - 20);
  const hoehe = reihen * abstand + rand * 2 - (abstand - 20);
  let teile = "";
  for (let z = 0; z < reihen; z++) {
    for (let s = 0; s < spalten; s++) {
      teile += `<circle cx="${rand + s * abstand}" cy="${rand + z * abstand}" r="10" class="fig-punkt"/>`;
    }
  }
  return huelle(breite, hoehe, teile);
}

/* ------------------------------------------------------------ Hilfen */

function r(zahl: number): number {
  return Math.round(zahl * 100) / 100;
}

/* ------------------------------------------------------- Zahlenmauern */

/**
 * Zahlenmauer (Rechenmauer). `reihen[0]` ist die UNTERSTE Reihe, jede Reihe
 * darüber hat einen Stein weniger. `null` markiert den gesuchten Stein.
 */
export function zahlenmauer(reihen: readonly (readonly (number | null)[])[]): string {
  const breiteStein = 66;
  const hoeheStein = 46;
  const spalt = 5;
  const unten = reihen[0]?.length ?? 0;
  const breite = unten * (breiteStein + spalt) - spalt;
  const hoehe = reihen.length * (hoeheStein + spalt) - spalt;

  let teile = "";
  reihen.forEach((reihe, ebene) => {
    const y = (reihen.length - 1 - ebene) * (hoeheStein + spalt);
    const versatz = (ebene * (breiteStein + spalt)) / 2;
    reihe.forEach((wert, spalte) => {
      const x = versatz + spalte * (breiteStein + spalt);
      const gesucht = wert === null;
      teile +=
        `<rect x="${r(x)}" y="${y}" width="${breiteStein}" height="${hoeheStein}" rx="7" ` +
        `class="${gesucht ? "fig-stein-luecke" : "fig-stein"}"/>` +
        `<rect x="${r(x)}" y="${y}" width="${breiteStein}" height="${hoeheStein}" rx="7" ` +
        `class="fig-linie" fill="none" stroke-width="2.5"/>` +
        `<text x="${r(x + breiteStein / 2)}" y="${y + hoeheStein / 2 + 8}" ` +
        `class="${gesucht ? "fig-text-marke" : "fig-text"}" text-anchor="middle" font-size="22">` +
        `${gesucht ? "?" : wert}</text>`;
    });
  });
  return huelle(breite, hoehe, teile);
}

/* -------------------------------------------------------- Rechenräder */

export interface RadFeld {
  /** Zahl im äußeren Ring. */
  aussen: number;
  /** Ergänzung im inneren Ring; `null` markiert das gesuchte Feld. */
  innen: number | null;
}

/** Rechenrad: außen + innen ergibt immer die Zahl in der Mitte. */
export function rechenrad(mitte: number, felder: readonly RadFeld[]): string {
  const m = 130;
  const rMitte = 40;
  const rInnen = 76;
  const rAussen = 116;
  const schritt = (Math.PI * 2) / felder.length;
  const start = -Math.PI / 2 - schritt / 2;

  let teile = "";
  felder.forEach((feld, i) => {
    const w1 = start + i * schritt;
    const w2 = w1 + schritt;
    const gesucht = feld.innen === null;
    teile += `<path d="${sektor(m, m, rInnen, rAussen, w1, w2)}" class="fig-rad-aussen"/>`;
    teile += `<path d="${sektor(m, m, rMitte, rInnen, w1, w2)}" class="${gesucht ? "fig-stein-luecke" : "fig-rad-innen"}"/>`;
    teile += beschriftung(m, (rInnen + rAussen) / 2, (w1 + w2) / 2, String(feld.aussen), "fig-text");
    teile += beschriftung(
      m,
      (rMitte + rInnen) / 2,
      (w1 + w2) / 2,
      gesucht ? "?" : String(feld.innen),
      gesucht ? "fig-text-marke" : "fig-text"
    );
  });

  for (const radius of [rMitte, rInnen, rAussen]) {
    teile += `<circle cx="${m}" cy="${m}" r="${radius}" class="fig-linie" fill="none" stroke-width="2.5"/>`;
  }
  for (let i = 0; i < felder.length; i++) {
    const winkel = start + i * schritt;
    const [x1, y1] = punkt(m, m, rMitte, winkel);
    const [x2, y2] = punkt(m, m, rAussen, winkel);
    teile += `<line x1="${r(x1)}" y1="${r(y1)}" x2="${r(x2)}" y2="${r(y2)}" class="fig-linie" stroke-width="2.5"/>`;
  }
  teile += `<circle cx="${m}" cy="${m}" r="${rMitte}" class="fig-rad-mitte"/>`;
  teile += `<circle cx="${m}" cy="${m}" r="${rMitte}" class="fig-linie" fill="none" stroke-width="2.5"/>`;
  teile += `<text x="${m}" y="${m + 10}" class="fig-rad-text" text-anchor="middle" font-size="30">${mitte}</text>`;
  return huelle(2 * m, 2 * m, teile);
}

/** Punkt auf einem Kreis um (cx, cy). */
function punkt(cx: number, cy: number, radius: number, winkel: number): [number, number] {
  return [cx + Math.cos(winkel) * radius, cy + Math.sin(winkel) * radius];
}

function beschriftung(m: number, radius: number, winkel: number, text: string, klasse: string): string {
  const [x, y] = punkt(m, m, radius, winkel);
  return `<text x="${r(x)}" y="${r(y + 7)}" class="${klasse}" text-anchor="middle" font-size="20">${text}</text>`;
}

/** Ringausschnitt zwischen zwei Radien und zwei Winkeln. */
function sektor(cx: number, cy: number, rI: number, rA: number, w1: number, w2: number): string {
  const [ax1, ay1] = punkt(cx, cy, rA, w1);
  const [ax2, ay2] = punkt(cx, cy, rA, w2);
  const [ix2, iy2] = punkt(cx, cy, rI, w2);
  const [ix1, iy1] = punkt(cx, cy, rI, w1);
  const gross = w2 - w1 > Math.PI ? 1 : 0;
  return (
    `M${r(ax1)},${r(ay1)} A${rA},${rA} 0 ${gross} 1 ${r(ax2)},${r(ay2)} ` +
    `L${r(ix2)},${r(iy2)} A${rI},${rI} 0 ${gross} 0 ${r(ix1)},${r(iy1)} Z`
  );
}

/* ------------------------------------------------------- Rechentabellen */

/**
 * Additions- oder Subtraktionstabelle mit einem markierten Feld. Die übrigen
 * Felder bleiben leer – gefragt ist immer genau eine Zelle.
 */
export function rechentabelle(
  zeichen: "+" | "−",
  zeilen: readonly number[],
  spalten: readonly number[],
  markiert: readonly [number, number]
): string {
  const zelleBreite = 58;
  const zelleHoehe = 42;
  const breite = (spalten.length + 1) * zelleBreite;
  const hoehe = (zeilen.length + 1) * zelleHoehe;

  const zelle = (x: number, y: number, klasse: string, text: string, textKlasse: string): string =>
    `<rect x="${x}" y="${y}" width="${zelleBreite}" height="${zelleHoehe}" class="${klasse}"/>` +
    `<rect x="${x}" y="${y}" width="${zelleBreite}" height="${zelleHoehe}" class="fig-linie" fill="none" stroke-width="2"/>` +
    (text
      ? `<text x="${x + zelleBreite / 2}" y="${y + zelleHoehe / 2 + 7}" class="${textKlasse}" text-anchor="middle" font-size="20">${text}</text>`
      : "");

  let teile = zelle(0, 0, "fig-tabelle-kopf", zeichen, "fig-text");
  spalten.forEach((wert, s) => {
    teile += zelle((s + 1) * zelleBreite, 0, "fig-tabelle-kopf", String(wert), "fig-text");
  });
  zeilen.forEach((wert, z) => {
    teile += zelle(0, (z + 1) * zelleHoehe, "fig-tabelle-kopf", String(wert), "fig-text");
    spalten.forEach((_, s) => {
      const istMarkiert = markiert[0] === z && markiert[1] === s;
      teile += zelle(
        (s + 1) * zelleBreite,
        (z + 1) * zelleHoehe,
        istMarkiert ? "fig-stein-luecke" : "fig-tabelle-feld",
        istMarkiert ? "?" : "",
        "fig-text-marke"
      );
    });
  });
  return huelle(breite, hoehe, teile);
}

/* -------------------------------------------------------- Rechenkästen */

/**
 * Rechenkasten: vier Zahlen in einem 2×2-Feld, daneben das Fähnchen mit der
 * Summe. `null` markiert das gesuchte Feld – es darf immer nur eines fehlen.
 */
export function rechenkasten(werte: readonly (number | null)[], summe: number | null): string {
  const zelle = 72;
  const hoehe = 54;
  const oben = 26;
  const gitterBreite = zelle * 2;
  const fahneBreite = 62;
  const breite = gitterBreite + fahneBreite + 6;

  let teile = "";
  werte.slice(0, 4).forEach((wert, i) => {
    const x = (i % 2) * zelle;
    const y = oben + Math.floor(i / 2) * hoehe;
    const gesucht = wert === null;
    teile +=
      `<rect x="${x}" y="${y}" width="${zelle}" height="${hoehe}" class="${gesucht ? "fig-stein-luecke" : "fig-kasten"}"/>` +
      `<rect x="${x}" y="${y}" width="${zelle}" height="${hoehe}" class="fig-linie" fill="none" stroke-width="2.5"/>` +
      `<text x="${x + zelle / 2}" y="${y + hoehe / 2 + 8}" class="${gesucht ? "fig-text-marke" : "fig-text"}" text-anchor="middle" font-size="23">${gesucht ? "?" : wert}</text>`;
  });

  const fahneX = gitterBreite + 6;
  const gesuchteSumme = summe === null;
  teile +=
    `<path d="M${fahneX},0 L${fahneX + fahneBreite},0 L${fahneX + fahneBreite},40 L${fahneX},40 Z" class="${gesuchteSumme ? "fig-stein-luecke" : "fig-fahne"}"/>` +
    `<path d="M${fahneX},0 L${fahneX + fahneBreite},0 L${fahneX + fahneBreite},40 L${fahneX},40 Z" class="fig-linie" fill="none" stroke-width="2.5"/>` +
    `<text x="${fahneX + fahneBreite / 2}" y="${27}" class="${gesuchteSumme ? "fig-text-marke" : "fig-text"}" text-anchor="middle" font-size="22">${gesuchteSumme ? "?" : summe}</text>`;

  return huelle(breite, oben + hoehe * 2, teile);
}

/* ------------------------------------------------------- Rechendreiecke */

/**
 * Rechendreieck: drei Zahlen INNEN, drei Kästchen AUSSEN an den Seiten. Jedes
 * Außenkästchen ist die Summe der beiden Innenzahlen, die an seiner Seite
 * liegen.
 *
 * Die Reihenfolge ist überall dieselbe: innen [oben, links, rechts], außen
 * [links (oben+links), rechts (oben+rechts), unten (links+rechts)].
 *
 * `null` heißt „steht nicht da“ – wie im Heft dürfen mehrere Felder leer sein.
 * Das GESUCHTE Feld ist ein anderes: Nur es trägt ein Fragezeichen und ist
 * hervorgehoben. Ohne diese Unterscheidung stünden bei mehreren leeren Feldern
 * mehrere Fragezeichen da, und das Kind wüsste nicht, welches gemeint ist.
 */
export function rechendreieck(
  innen: readonly (number | null)[],
  aussen: readonly (number | null)[],
  gesucht: { bereich: "innen" | "aussen"; feld: number }
): string {
  const A = [165, 40] as const; // Spitze
  const B = [50, 235] as const; // unten links
  const C = [280, 235] as const; // unten rechts
  const mitte = [165, 170] as const;

  // Die drei Innenfelder liegen zwischen Mitte und je einer Ecke …
  const innenOrte = [
    [165, 112],
    [118, 198],
    [212, 198],
  ] as const;
  // … die Außenkästchen jeweils vor „ihrer“ Seite.
  const aussenOrte = [
    [52, 108],
    [278, 108],
    [165, 285],
  ] as const;

  const dreieck =
    `<path d="M${A[0]},${A[1]} L${C[0]},${C[1]} L${B[0]},${B[1]} Z" class="fig-flaeche"/>` +
    `<path d="M${A[0]},${A[1]} L${C[0]},${C[1]} L${B[0]},${B[1]} Z" class="fig-linie" fill="none" stroke-width="2.5"/>`;

  // Das Ypsilon von der Mitte zu den Seitenmitten teilt die drei Bereiche.
  const seitenMitten = [
    [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2],
    [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2],
    [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2],
  ] as const;
  const teilung = seitenMitten
    .map(([x, y]) => `<line x1="${mitte[0]}" y1="${mitte[1]}" x2="${x}" y2="${y}" class="fig-linie" stroke-width="2"/>`)
    .join("");

  /*
   * Beschriftung eines Feldes: Zahl, Fragezeichen oder gar nichts. Das
   * Textelement wird IMMER ausgegeben, auch leer – so hat jedes der sechs
   * Felder seinen festen Platz in der Zeichenkette und die Figur lässt sich
   * eindeutig auslesen (der Test rechnet das Dreieck aus dem Bild nach).
   */
  const inhalt = (wert: number | null, istGesucht: boolean): string =>
    istGesucht ? "?" : wert === null ? "" : String(wert);

  const kreise = innen
    .slice(0, 3)
    .map((wert, i) => {
      const [x, y] = innenOrte[i]!;
      const istGesucht = gesucht.bereich === "innen" && gesucht.feld === i;
      const text = inhalt(wert, istGesucht);
      return (
        `<circle cx="${x}" cy="${y}" r="25" class="${istGesucht ? "fig-stein-luecke" : "fig-rad-innen"}"/>` +
        `<circle cx="${x}" cy="${y}" r="25" class="fig-linie" fill="none" stroke-width="2.5"/>` +
        `<text x="${x}" y="${y + 8}" class="${istGesucht ? "fig-text-marke" : "fig-text"}" text-anchor="middle" font-size="23">${text}</text>`
      );
    })
    .join("");

  const kaesten = aussen
    .slice(0, 3)
    .map((wert, i) => {
      const [x, y] = aussenOrte[i]!;
      const istGesucht = gesucht.bereich === "aussen" && gesucht.feld === i;
      const text = inhalt(wert, istGesucht);
      const [bx, by] = [x - 27, y - 19];
      return (
        `<rect x="${bx}" y="${by}" width="54" height="38" rx="6" class="${istGesucht ? "fig-stein-luecke" : "fig-fahne"}"/>` +
        `<rect x="${bx}" y="${by}" width="54" height="38" rx="6" class="fig-linie" fill="none" stroke-width="2.5"/>` +
        `<text x="${x}" y="${y + 8}" class="${istGesucht ? "fig-text-marke" : "fig-text"}" text-anchor="middle" font-size="22">${text}</text>`
      );
    })
    .join("");

  return huelle(330, 320, dreieck + teilung + kaesten + kreise);
}

/* --------------------------------------------------------- Zahlenfolgen */

/**
 * Zahlenfolge mit beschrifteten Pfeilen zwischen den Kästchen, wie im Heft.
 * `werte` enthält genau ein `null` – das gesuchte Feld.
 */
export function pfeilfolge(werte: readonly (number | null)[], schritte: readonly string[]): string {
  const kasten = 58;
  const hoehe = 46;
  const luecke = 34;
  const obenRaum = 42;
  const breite = werte.length * kasten + (werte.length - 1) * luecke;

  let teile = "";
  werte.forEach((wert, i) => {
    const x = i * (kasten + luecke);
    const gesucht = wert === null;
    teile +=
      `<rect x="${x}" y="${obenRaum}" width="${kasten}" height="${hoehe}" rx="5" class="${gesucht ? "fig-stein-luecke" : "fig-kasten"}"/>` +
      `<rect x="${x}" y="${obenRaum}" width="${kasten}" height="${hoehe}" rx="5" class="fig-linie" fill="none" stroke-width="2.5"/>` +
      `<text x="${x + kasten / 2}" y="${obenRaum + hoehe / 2 + 8}" class="${gesucht ? "fig-text-marke" : "fig-text"}" text-anchor="middle" font-size="22">${gesucht ? "?" : wert}</text>`;
  });

  schritte.forEach((schritt, i) => {
    const von = i * (kasten + luecke) + kasten;
    const bis = (i + 1) * (kasten + luecke);
    const mitte = (von + bis) / 2;
    teile +=
      `<path d="M${von + 2},${obenRaum + 6} Q${mitte},${obenRaum - 26} ${bis - 8},${obenRaum + 6}" class="fig-pfeil" fill="none"/>` +
      `<polygon points="${bis - 2},${obenRaum + 9} ${bis - 12},${obenRaum + 1} ${bis - 11},${obenRaum + 12}" class="fig-pfeil-spitze"/>` +
      `<text x="${mitte}" y="${obenRaum - 16}" class="fig-pfeil-text" text-anchor="middle" font-size="19">${schritt}</text>`;
  });

  return huelle(breite, obenRaum + hoehe + 4, teile);
}

/* ----------------------------------------------------------- Puzzleteile */

/** Breite und Höhe des Puzzlerechtecks. */
const PUZZLE_BREITE = 180;
const PUZZLE_HOEHE = 120;

/**
 * Zerschneidet ein Rechteck mit einer Treppenlinie in zwei Teile. `hoehen`
 * gibt die Höhe der Schnittlinie je Abschnitt an; `oben` wählt das Teil.
 */
export function puzzleteil(hoehen: readonly number[], oben: boolean): string {
  const abschnitte = hoehen.length;
  const schritt = PUZZLE_BREITE / abschnitte;
  const schnitt: [number, number][] = [];
  hoehen.forEach((h, i) => {
    schnitt.push([i * schritt, h]);
    schnitt.push([(i + 1) * schritt, h]);
  });

  const punkte = oben
    ? [[0, 0] as [number, number], [PUZZLE_BREITE, 0] as [number, number], ...[...schnitt].reverse()]
    : [...schnitt, [PUZZLE_BREITE, PUZZLE_HOEHE] as [number, number], [0, PUZZLE_HOEHE] as [number, number]];

  const p = punkte.map(([x, y]) => `${r(x)},${r(y)}`).join(" ");
  return huelle(
    PUZZLE_BREITE,
    PUZZLE_HOEHE,
    `<polygon points="${p}" class="fig-puzzle"/><polygon points="${p}" class="fig-linie" fill="none" stroke-width="3" stroke-linejoin="round"/>`
  );
}

/** Zufällige, gut unterscheidbare Schnittlinie für ein Puzzleteil. */
export function puzzleHoehen(zieher: () => number, abschnitte = 4): number[] {
  const stufen = [36, 52, 68, 84];
  const hoehen: number[] = [];
  for (let i = 0; i < abschnitte; i++) {
    let wert = stufen[Math.floor(zieher() * stufen.length)] ?? 60;
    // Zwei gleiche Stufen hintereinander verschmelzen zu einer geraden Kante.
    while (hoehen.length > 0 && wert === hoehen[hoehen.length - 1]) {
      wert = stufen[Math.floor(zieher() * stufen.length)] ?? 60;
    }
    hoehen.push(wert);
  }
  return hoehen;
}

/* ------------------------------------------------------ Hunderterfeld */

/**
 * Hunderterfeld wie im Übungsheft: zehn Reihen zu zehn Zahlen, 1 bis 100.
 *
 * Im Heft ist das Feld fast LEER – nur eine Handvoll Zahlen steht darin, und
 * genau deshalb ist es eine Orientierungsübung. `sichtbar` sagt darum, welche
 * Zahlen gedruckt werden; alle anderen Kästchen bleiben leer. `gesucht` trägt
 * das Fragezeichen.
 *
 * `bunt` sind angemalte Felder, wie sie das Heft nach einer Regel anmalen
 * lässt (2, 12, 22 …). Sie tragen bewusst KEIN Fragezeichen: Gefragt ist bei
 * dieser Aufgabe das Feld, das noch NICHT bunt ist.
 */
export function hunderterfeld(
  sichtbar: readonly number[],
  gesucht: number | null = null,
  bunt: readonly number[] = []
): string {
  const breiteZelle = 46;
  const hoeheZelle = 34;
  const gedruckt = new Set<number>(sichtbar);
  const angemalt = new Set<number>(bunt);

  let teile = "";
  for (let zahl = 1; zahl <= 100; zahl++) {
    const x = ((zahl - 1) % 10) * breiteZelle;
    const y = Math.floor((zahl - 1) / 10) * hoeheZelle;
    const istGesucht = zahl === gesucht;
    const grund = istGesucht ? "fig-feld-gesucht" : angemalt.has(zahl) ? "fig-feld-bunt" : "fig-feld";
    teile +=
      `<rect x="${x}" y="${y}" width="${breiteZelle}" height="${hoeheZelle}" class="${grund}"/>` +
      `<rect x="${x}" y="${y}" width="${breiteZelle}" height="${hoeheZelle}" class="fig-linie" fill="none" stroke-width="1.5"/>`;
    if (istGesucht) {
      teile +=
        `<text x="${x + breiteZelle / 2}" y="${y + hoeheZelle / 2 + 8}" class="fig-text-marke" ` +
        `text-anchor="middle" font-size="22">?</text>`;
    } else if (gedruckt.has(zahl)) {
      teile +=
        `<text x="${x + breiteZelle / 2}" y="${y + hoeheZelle / 2 + 6}" class="fig-text" ` +
        `text-anchor="middle" font-size="17">${zahl}</text>`;
    }
  }
  return gerahmt(breiteZelle * 10, hoeheZelle * 10, teile);
}

/**
 * Legt einen schmalen Rand um ein Bild. Ohne ihn schneidet der Bildrand die
 * äußeren Rahmenlinien zur Hälfte weg – das Hunderterfeld sah unten und links
 * aus, als fehlte ihm der Rahmen.
 */
function gerahmt(breite: number, hoehe: number, inhalt: string): string {
  const rand = 2;
  return huelle(breite + rand * 2, hoehe + rand * 2, `<g transform="translate(${rand} ${rand})">${inhalt}</g>`);
}

/** Ein Feld eines Hunderterfeld-Ausschnitts. `wert === null` ist das gesuchte. */
export interface Ausschnittfeld {
  zeile: number;
  spalte: number;
  wert: number | null;
}

/**
 * Ausschnitt aus dem Hunderterfeld – im Heft als Streifen, Kreuz, Block oder
 * Treppe. Nur die angegebenen Felder werden gezeichnet, der Rest bleibt leer;
 * Zeile und Spalte sind die Lage im ganzen Feld und werden hier auf den
 * Ausschnitt heruntergerechnet.
 */
export function hunderterfeldStueck(felder: readonly Ausschnittfeld[]): string {
  const breiteZelle = 68;
  const hoeheZelle = 52;
  const zeilen = felder.map((f) => f.zeile);
  const spalten = felder.map((f) => f.spalte);
  const obenLinks = { zeile: Math.min(...zeilen), spalte: Math.min(...spalten) };
  const breite = (Math.max(...spalten) - obenLinks.spalte + 1) * breiteZelle;
  const hoehe = (Math.max(...zeilen) - obenLinks.zeile + 1) * hoeheZelle;

  let teile = "";
  for (const feld of felder) {
    const x = (feld.spalte - obenLinks.spalte) * breiteZelle;
    const y = (feld.zeile - obenLinks.zeile) * hoeheZelle;
    const gesucht = feld.wert === null;
    teile +=
      `<rect x="${x}" y="${y}" width="${breiteZelle}" height="${hoeheZelle}" rx="6" ` +
      `class="${gesucht ? "fig-feld-gesucht" : "fig-feld"}"/>` +
      `<rect x="${x}" y="${y}" width="${breiteZelle}" height="${hoeheZelle}" rx="6" ` +
      `class="fig-linie" fill="none" stroke-width="2.5"/>` +
      `<text x="${x + breiteZelle / 2}" y="${y + hoeheZelle / 2 + 9}" ` +
      `class="${gesucht ? "fig-text-marke" : "fig-text"}" text-anchor="middle" font-size="26">` +
      `${gesucht ? "?" : feld.wert}</text>`;
  }
  return gerahmt(breite, hoehe, teile);
}

/* -------------------------------------------------------- Rechenstrich */

/**
 * Rechenstrich wie im Heft: ein kurzer AUSSCHNITT des Zahlenstrahls mit
 * Strichen im Abstand 1, beschrifteten Enden und – auf der leichteren Stufe –
 * beschrifteter Mitte. Am gesuchten Strich hängt ein Kästchen mit „?“.
 *
 * Bewusst nicht `zahlenstrahl()`: Der geht über den ganzen Zahlenraum und hat
 * nur Zehnerstriche. Dort ließe sich zwischen zwei Zehnern nichts ablesen –
 * genau das ist hier die Aufgabe.
 */
export function rechenstrich(
  von: number,
  bis: number,
  markiert: number,
  mitteBeschriftet: boolean
): string {
  const breite = 520;
  const links = 40;
  const rechts = breite - 40;
  const y = 62;
  const mitte = (von + bis) / 2;
  const stelle = (wert: number): number => links + ((rechts - links) * (wert - von)) / (bis - von);

  let teile = `<line x1="${links}" y1="${y}" x2="${rechts}" y2="${y}" class="fig-linie" stroke-width="3"/>`;
  for (let wert = von; wert <= bis; wert++) {
    const beschriftet = wert === von || wert === bis || (mitteBeschriftet && wert === mitte);
    const hoch = beschriftet ? 16 : 8;
    teile +=
      `<line x1="${r(stelle(wert))}" y1="${y - hoch}" x2="${r(stelle(wert))}" y2="${y + hoch}" ` +
      `class="fig-linie" stroke-width="${beschriftet ? 3.5 : 2}"/>`;
    if (beschriftet) {
      teile +=
        `<text x="${r(stelle(wert))}" y="${y - 24}" class="fig-text" text-anchor="middle" ` +
        `font-size="22">${wert}</text>`;
    }
  }

  // Das Kästchen hängt an einer Führungslinie unter dem gesuchten Strich –
  // so wie im Heft, wo das Kind die Zahl hineinschreibt.
  const x = stelle(markiert);
  const kastenB = 62;
  const kastenH = 44;
  const kastenY = y + 34;
  teile +=
    `<line x1="${r(x)}" y1="${y + 8}" x2="${r(x)}" y2="${kastenY}" class="fig-linie" stroke-width="2"/>` +
    `<rect x="${r(x - kastenB / 2)}" y="${kastenY}" width="${kastenB}" height="${kastenH}" rx="6" class="fig-feld-gesucht"/>` +
    `<rect x="${r(x - kastenB / 2)}" y="${kastenY}" width="${kastenB}" height="${kastenH}" rx="6" ` +
    `class="fig-linie" fill="none" stroke-width="2.5"/>` +
    `<text x="${r(x)}" y="${kastenY + 32}" class="fig-text-marke" text-anchor="middle" font-size="26">?</text>`;
  return huelle(breite, kastenY + kastenH + 6, teile);
}

/* --------------------------------------------------------- Musterreihe */

/**
 * Musterreihe aus Formen, wie auf der Musterseite des Hefts. `null` ist die
 * Lücke – sie steht am Ende (nach rechts fortsetzen) oder am Anfang (nach
 * links fortsetzen), nie in der Mitte: dort wäre sie oft schon aus dem
 * direkten Nachbarn ablesbar.
 *
 * `plaetze` macht das Bild breiter als die Reihe lang ist. Stehen mehrere
 * verschieden lange Reihen als Bildkarten nebeneinander, skaliert der Browser
 * sonst jede einzeln – die kürzeste bekäme die größten Formen, und ein Kind
 * wählte nach Größe statt nach Muster.
 */
export function formenreihe(namen: readonly (FormName | null)[], plaetze = namen.length): string {
  const kaestchen = 84;
  const spalt = 10;
  const faktor = (kaestchen * 0.94) / 200;
  const rand = (kaestchen - 200 * faktor) / 2;
  // Die Formen werden mitskaliert, ihre Striche also dünner. Die Lücke bekommt
  // dieselbe Strichstärke – sonst drängt sich das leere Kästchen optisch vor
  // die Formen, um die es eigentlich geht.
  const strich = r(4 * faktor);

  let teile = "";
  namen.forEach((name, i) => {
    const x = i * (kaestchen + spalt);
    if (name === null) {
      teile +=
        `<rect x="${x}" y="0" width="${kaestchen}" height="${kaestchen}" rx="10" class="fig-feld-gesucht"/>` +
        `<rect x="${x}" y="0" width="${kaestchen}" height="${kaestchen}" rx="10" class="fig-linie" ` +
        `fill="none" stroke-width="${strich}" stroke-dasharray="8 6"/>` +
        `<text x="${x + kaestchen / 2}" y="${kaestchen / 2 + 14}" class="fig-text-marke" ` +
        `text-anchor="middle" font-size="40">?</text>`;
    } else {
      teile += `<g transform="translate(${r(x + rand)} ${r(rand)}) scale(${r(faktor)})">${formInhalt(name)}</g>`;
    }
  });
  return gerahmt(Math.max(plaetze, namen.length) * (kaestchen + spalt) - spalt, kaestchen, teile);
}

/* ----------------------------------------------------------- Sprungbild */

/**
 * Rechenstrich mit Sprüngen. Die Abstände sind NICHT maßstäblich (wie im Heft):
 * Ein Sprung um 1 wäre sonst nicht zu sehen. Plus läuft nach rechts, Minus
 * nach links. 300 Einheiten breit, damit die Schrift auf dem Telefon etwa in
 * Originalgröße steht.
 */
export function sprungbild(start: number, zeichen: "+" | "−", spruenge: readonly number[]): string {
  const rand = 26;
  const y = 66;
  const schritt = (300 - 2 * rand) / spruenge.length;
  const stelle = (i: number): number => (zeichen === "+" ? rand + i * schritt : 300 - rand - i * schritt);

  const zahl = (x: number, wert: number, klasse: string): string =>
    `<text x="${r(x)}" y="${y + 28}" class="${klasse}" text-anchor="middle" font-size="22">${wert}</text>`;
  const punkt = (x: number): string =>
    `<line x1="${r(x)}" y1="${y - 7}" x2="${r(x)}" y2="${y + 7}" class="fig-linie" stroke-width="3"/>`;

  let stand = start;
  let teile = `<line x1="8" y1="${y}" x2="292" y2="${y}" class="fig-linie" stroke-width="2.5"/>`;
  teile += punkt(stelle(0)) + zahl(stelle(0), start, "fig-text");

  spruenge.forEach((weite, i) => {
    const von = stelle(i);
    const nach = stelle(i + 1);
    const mitte = (von + nach) / 2;
    stand += zeichen === "+" ? weite : -weite;
    teile +=
      `<path d="M ${r(von)} ${y - 8} Q ${r(mitte)} ${y - 48} ${r(nach)} ${y - 8}" class="fig-linie" ` +
      `fill="none" stroke-width="2.5"/>`;
    // Pfeilspitze am Ende des Bogens, in Sprungrichtung geneigt.
    const zurueck = nach > von ? -1 : 1;
    teile +=
      `<path d="M ${r(nach + zurueck * 11)} ${y - 10} L ${r(nach)} ${y - 8} L ${r(nach + zurueck * 3)} ${y - 19}" ` +
      `class="fig-linie" fill="none" stroke-width="2.5"/>`;
    teile +=
      `<text x="${r(mitte)}" y="${y - 36}" class="fig-text" text-anchor="middle" ` +
      `font-size="19">${zeichen}${weite}</text>`;
    teile += punkt(nach);
    teile += zahl(nach, stand, i === spruenge.length - 1 ? "fig-text-marke" : "fig-text");
  });

  return huelle(300, 102, teile);
}
