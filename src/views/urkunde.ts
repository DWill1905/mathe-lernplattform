/**
 * Urkunde zum Ausdrucken nach einem Rechenmeister-Lauf.
 *
 * Sie hängt unsichtbar am `<body>` und erscheint nur im Druck (`@media print`
 * in `style.css`). Alles passiert auf dem Gerät – auch der Name wird nirgends
 * hingeschickt.
 */
import { el, svgBild } from "../dom.js";
import { euleSvg } from "../eule.js";
import { zeitText } from "../gamification.js";

export interface UrkundeDaten {
  name: string;
  richtig: number;
  gesamt: number;
  sekunden: number;
  datum: Date;
}

export function raeumeUrkunde(): void {
  document.querySelector(".urkunde")?.remove();
  document.body.classList.remove("hat-urkunde");
}

export function haengeUrkundeAn(daten: UrkundeDaten): void {
  raeumeUrkunde();
  const name = daten.name.trim();
  const datum = daten.datum.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });
  document.body.classList.add("hat-urkunde");
  document.body.appendChild(
    el(
      "div",
      { class: "urkunde" },
      el(
        "div",
        { class: "urkunde-rahmen" },
        el("p", { class: "urkunde-titel", text: "Urkunde" }),
        el("p", { class: "urkunde-art", text: "Rechenmeister" }),
        el("div", { class: "urkunde-eule" }, svgBild(euleSvg("jubelt"), "")),
        name
          ? el("p", { class: "urkunde-name", text: name })
          : el("p", { class: "urkunde-name urkunde-leer" }),
        el("p", { class: "urkunde-satz", text: `hat ${daten.richtig} von ${daten.gesamt} Aufgaben richtig gerechnet.` }),
        el("p", { class: "urkunde-zeit", text: `Zeit: ${zeitText(daten.sekunden)}` }),
        el(
          "div",
          { class: "urkunde-fuss" },
          el("p", { class: "urkunde-zeile", text: datum }),
          el("p", { class: "urkunde-zeile", text: "Unterschrift" })
        )
      )
    )
  );
}
