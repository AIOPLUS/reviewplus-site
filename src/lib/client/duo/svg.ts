type Eigenschappen = Record<string, string | number>;

/** Maakt een SVG-element aan met eigenschappen, als laatste kind van `ouder`. */
export function svg<K extends keyof SVGElementTagNameMap>(soort: K, props: Eigenschappen, ouder: Element): SVGElementTagNameMap[K] {
  const el = document.createElementNS('http://www.w3.org/2000/svg', soort);
  for (const [naam, waarde] of Object.entries(props)) el.setAttribute(naam, String(waarde));
  ouder.append(el);
  return el;
}

/** Kleurverloop van boven naar beneden met gelijke stappen. */
export function verloop(id: string, kleuren: string[], defs: Element, richting: Eigenschappen = { x1: 0, y1: 0, x2: 0, y2: 1 }): void {
  const el = svg('linearGradient', { id, ...richting }, defs);
  kleuren.forEach((kleur, i) => svg('stop', { offset: i / (kleuren.length - 1), 'stop-color': kleur }, el));
}
