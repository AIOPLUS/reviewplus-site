/**
 * Maten van de horecascène "Het doorgeefluik" (Doorgeefluik.astro).
 * Eenheden: het tekenvlak van 2400 × 1500 waarop alle onderdelen op hun plek liggen.
 */
export type Vak = readonly [x: number, y: number, breed: number, hoog: number];

/** Plek van elke tekening uit src/assets/img/doorgeefluik. */
export const VAK = {
  keuken: [210, 296, 1440, 670],
  chef: [570.17, 440, 612.5, 549.17],
  chefArm: [1124.33, 716.67, 290.83, 124.17],
  belKnop: [1265.75, 822.75, 96.25, 51.25],
  luik: [67, 186, 1727, 947],
  ober: [1775.69, 108.44, 523.13, 1280.81],
  oberArm: [1623.81, 374.22, 235.41, 213.47],
  dienblad: [1528.5, 77, 386.88, 324.38],
} as const satisfies Record<string, Vak>;

/** De ober met zijn arm en het dienblad samen. */
export const OBER: Vak = [1528.5, 77, 770.32, 1312.25];
/** Het luik en de ober samen, naast elkaar op een breed scherm. */
export const TONEEL: Vak = [67, 77, 2231.82, 1312.25];

/** Linkerbovenhoek en schaal van de oorspronkelijke tekeningen, waarin de ogen en de snor zijn gemeten. */
export const CHEF = { x: 561, y: 435, schaal: 0.5625 };
export const OBERTEKENING = { x: 1558, y: 100, schaal: 0.84375 };
/** Het stuk van de chef met de snor, in pixels van de oorspronkelijke tekening. */
export const SNOR = { x: 340, y: 230, breed: 400, hoog: 220 };
export const SNORVAK: Vak = [
  CHEF.x + SNOR.x * CHEF.schaal,
  CHEF.y + SNOR.y * CHEF.schaal,
  SNOR.breed * CHEF.schaal,
  SNOR.hoog * CHEF.schaal,
];

/** Draaipunten: de mouw van de chef, de elleboog van de ober en zijn hand onder het dienblad. */
export const DRAAI = { chefArm: [1146, 795], oberArm: [1832.2, 559.8], dienblad: [1722, 399] } as const;
/** Het midden van de bel. */
export const BEL = [1314, 925] as const;

const procent = (deel: number): string => `${+(deel * 100).toFixed(3)}%`;

/** CSS voor de plek van een onderdeel binnen een groep. */
export const plek = ([x, y, breed, hoog]: Vak, [gx, gy, gb, gh]: Vak): string =>
  `left:${procent((x - gx) / gb)};top:${procent((y - gy) / gh)};width:${procent(breed / gb)};height:${procent(hoog / gh)}`;

/** CSS voor een draaipunt binnen een onderdeel. */
export const draaipunt = ([px, py]: readonly [number, number], [x, y, breed, hoog]: Vak): string =>
  `transform-origin:${procent((px - x) / breed)} ${procent((py - y) / hoog)}`;
