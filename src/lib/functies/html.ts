/** Kleine HTML-bouwstenen van de productpagina, gebruikt bij het bouwen (Astro) én in de browser. Alleen vaste teksten: nooit invoer van een bezoeker. */

const lijn = (p: string) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="lijn">${p}</svg>`;

/** Pictogrammen in lijnstijl. */
export const ICOON = {
  verzamelen: lijn('<rect x="3" y="6" width="10" height="14" rx="2"/><path d="M16 9a5 5 0 0 1 0 8M19 6a9 9 0 0 1 0 14"/>'),
  verzoeken: lijn('<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>'),
  team: lijn('<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4.5A3.5 3.5 0 0 0 8 10M16 6h3.5a3.5 3.5 0 0 1-3.5 4M12 14v4M8.5 20h7"/>'),
  ai: lijn('<path d="M4 5h16v11H11l-4 4v-4H4z"/><path d="M8.5 10.5h7"/>'),
  dashboard: lijn('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 13h9M8 16h6"/>'),
  widgets: lijn('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8.5h18"/><rect x="7" y="12" width="10" height="4.5" rx="1"/>'),
  rapporten: lijn('<path d="M4 20V4M4 20h16"/><path d="M8.5 16v-4M13 16V8M17.5 16v-6"/>'),
  delen: lijn('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 15.5V8.5M9 11l3-3 3 3"/>'),
  vestigingen: lijn('<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  prive: lijn('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>'),
  nfc: lijn('<path d="M7 9a5 5 0 0 1 0 6M11 6.5a9 9 0 0 1 0 11M15 4a13 13 0 0 1 0 16"/>'),
  vorige: lijn('<path d="M14 6l-6 6 6 6"/>'),
  volgende: lijn('<path d="M10 6l6 6-6 6"/>'),
  slot: lijn('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  nieuws: lijn('<circle cx="12" cy="12.5" r="5"/><path d="M3.5 5v5a2 2 0 0 0 2 2M5.5 5v15M20 5c-1.5 1-2 3-2 5s.5 2.5 2 2.5V20"/>'),
  actie: lijn('<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3v3M12.5 3v3"/>'),
  event: lijn('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/><path d="M9 15l2 2 4-4"/>'),
} as const;
export type IcoonNaam = keyof typeof ICOON;

/** Pictogram in een lichtblauw blokje, links in de kop van een voorbeeldscherm. */
export const blok = (naam: IcoonNaam) => `<span class="blok">${ICOON[naam]}</span>`;

export const PLATFORM = {
  google: 'Google', facebook: 'Facebook', tripadvisor: 'Tripadvisor', trustpilot: 'Trustpilot', yelp: 'Yelp', instagram: 'Instagram',
} as const;
export type Platform = keyof typeof PLATFORM;

/** Logo van een platform; de tekeningen staan één keer in Symbolen.astro. */
export const logo = (id: Platform, cls = '') => `<svg viewBox="0 0 48 48"${cls && ` class="${cls}"`} aria-hidden="true"><use href="#merk-${id}"/></svg>`;

export const STER = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#merk-ster"/></svg>';

/** Rij van vijf kleine sterren, waarvan er n gevuld zijn. */
export const sterren = (n: number) =>
  `<div class="mini" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => (i <= n ? STER.replace('<svg', '<svg class="aan"') : STER)).join('')}</div>`;

/** Regels van een genummerd stappenlijstje. */
export const stappen = (lijst: string[]) => lijst.map((t) => `<li><span>${t}</span></li>`).join('');

/** "Google, Tripadvisor en Facebook" */
export const opsom = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} en ${l[l.length - 1]}`);
