/** `null`, wenn die Rechnung nicht über den Zehner geht oder ein Sprung genügt. */
export function sprungweg(a, b, zeichen) {
    const plus = zeichen === "+";
    const einerA = a % 10;
    const einerB = b % 10;
    const ueber = plus ? einerA + einerB > 10 : einerB > einerA;
    if (!ueber)
        return null;
    // Bis zum vollen Zehner; liegt man schon darauf (40 − 27), gibt es keinen Halt.
    const bisZehner = plus ? 10 - einerA : einerA;
    const einer = bisZehner === 0 ? [einerB] : [bisZehner, einerB - bisZehner];
    const spruenge = [b - einerB, ...einer].filter((weite) => weite > 0);
    return spruenge.length > 1 ? { start: a, zeichen, spruenge } : null;
}
/** Nur für die reinen Plus- und Minusaufgaben, deren Rechnung dasteht. */
export function sprungwegFuer(aufgabe) {
    if (!aufgabe.typ.startsWith("plusminus/"))
        return null;
    const teile = /^(\d+) ([+−]) (\d+) =$/.exec(aufgabe.rechnung ?? "");
    if (!teile)
        return null;
    return sprungweg(Number(teile[1]), Number(teile[3]), teile[2]);
}
