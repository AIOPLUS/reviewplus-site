/**
 * Knipperen van het duo naast de telefoon (MoreFeatures). De gloed van de emblemen is CSS.
 * De omtrekken zijn pixels in de tekening duo-telefoon.webp (1254 × 1254).
 */
import { LUS, zacht, type Speler } from './klok';
import { svg, verloop } from './svg';

type Oog = [omtrek: string, x: number, y: number, rx: number, ry: number, hoek: number, zijde: 1 | -1];
type Knipper = (dicht: number) => void;

const OGEN_VROUW: Oog[] = [
  ['M361 207 Q372 197 376 183 C396 177 409 203 406 229 Q400 229 396 236 C375 243 363 225 365 208Z', 386, 211, 18.3, 25.1, -13, -1],
  ['M412 199 C414 181 428 167 447 180 L458 172 461 188 467 182 467 190 459 197 Q457 244 422 231 Q410 226 412 199Z', 434, 204.5, 20, 27, 6, 1],
];
const OGEN_MAN: Oog[] = [
  ['M789 130 L794 131 C805 109 838 115 835 153 L832 165 Q827 167 825 172 C803 182 787 155 792 135 L789 133Z', 813.5, 146.5, 20.2, 26.8, -6, -1],
  ['M842 137 Q849 99 878 125 L884 121 885 124 881 128 C891 155 873 180 855 170 Q852 166 846 164 Q840 157 842 137Z', 862, 143.5, 20, 26.7, 4, 1],
];
/** Begin van elke knipper in de lus, in milliseconden. */
const KNIPPERS_MAN = [1530, 6480, 13120, 18740];
const KNIPPERS_VROUW = [3420, 8110, 11950, 16280, 21470];

function maakOgen(figuur: HTMLElement, naam: string, huid: string, ogen: Oog[]): Knipper {
  const laag = figuur.querySelector('svg')!;
  const vrouw = naam === 'heldin';
  const id = (deel: string) => `duo-telefoon-${naam}-${deel}`;
  laag.style.visibility = 'hidden';
  const defs = svg('defs', {}, laag);
  verloop(id('huid'), [huid, '#faac70', huid], defs);
  if (vrouw) {
    // De wimpers vallen over een haarlok: teken die plek haar opnieuw.
    verloop(id('haar'), ['#b7461b', '#8b3516', '#5b2009'], defs, { x1: 0, y1: 0, x2: 0.8, y2: 1 });
    svg('path', { d: 'M348 197 L354 199 354 184 Q365 185 373 183 Q374 203 357 208Z', fill: `url(#${id('haar')})` }, laag);
    svg('path', { d: 'M359 207 Q371 198 378 179', fill: 'none', stroke: '#200d09', 'stroke-width': 2.3 }, laag);
  }
  const teken = ogen.map(([omtrek, x, y, rx, ry, hoek, zijde], i): Knipper => {
    const plaats = `translate(${x} ${y}) rotate(${hoek})`;
    svg('path', { d: omtrek }, svg('clipPath', { id: id(`oog-${i}`) }, defs));
    const vlak = svg('g', { 'clip-path': `url(#${id(`oog-${i}`)})` }, laag);
    const vel = svg('path', { transform: plaats, fill: `url(#${id('huid')})`, 'fill-rule': 'evenodd' }, vlak);
    const rand = svg('g', { transform: plaats }, laag);
    const boven = svg('path', { fill: 'none', stroke: '#180a07', 'stroke-linecap': 'round', 'stroke-width': 3.7 }, rand);
    const wimpers = svg('path', { fill: '#180a07', d: vrouw ? 'M-3 -1 Q4 0 11 -10 Q10 -4 5 0 Q10 1 15 -4 Q11 5 -2 3Z' : 'M-2 -1 Q5 0 10 -6 Q6 3 -2 2Z' }, rand);
    const onder = svg('path', { fill: 'none', stroke: '#3c180e', 'stroke-width': 1.4 }, rand);
    return (dicht) => {
      const r = rx - 1.6 * dicht;
      const lijn = 6 * dicht;
      const hoog = lijn - ry * (1 - dicht) - 4 * dicht;
      const laagste = lijn + ry * (1 - dicht) - 4 * dicht;
      const boog = (s: number, k: number) => {
        const zij = lijn + (k - lijn) * 0.58;
        return `C${[-s * r, zij, -s * r * 0.55, k, 0, k, s * r * 0.55, k, s * r, zij, s * r, lijn].join(' ')}`;
      };
      const bovenlijn = `M${-r} ${lijn}${boog(1, hoog)}`;
      vel.setAttribute('d', `M-46 -40H46V40H-46Z${dicht > 0.99 ? '' : `${bovenlijn}${boog(-1, laagste)}Z`}`);
      boven.setAttribute('d', bovenlijn);
      onder.setAttribute('d', `M${r} ${lijn}${boog(-1, laagste)}`);
      onder.setAttribute('opacity', String(1 - dicht));
      wimpers.setAttribute('transform', `translate(${zijde * (r - 1.5)} ${lijn + 0.38 * (hoog - lijn)}) scale(${zijde} 1)`);
    };
  });
  let zichtbaar = false;
  return (dicht) => {
    const nu = dicht > 0.015;
    if (nu) teken.forEach((fn) => fn(dicht));
    if (nu !== zichtbaar) laag.style.visibility = nu ? 'visible' : 'hidden';
    zichtbaar = nu;
  };
}

function dichtOp(t: number, knippers: number[]): number {
  const begin = knippers.find((k) => t >= k && t < k + 240);
  if (begin === undefined) return 0;
  const dt = t - begin;
  return zacht(dt < 92 ? dt / 92 : dt < 117 ? 1 : (240 - dt) / 123);
}

export function maakTelefoon(duo: HTMLElement): Speler {
  const vrouw = maakOgen(duo.querySelector<HTMLElement>('.heldin')!, 'heldin', '#ffb47b', OGEN_VROUW);
  const man = maakOgen(duo.querySelector<HTMLElement>('.held')!, 'held', '#ffb37c', OGEN_MAN);
  return {
    teken(ms) {
      const t = ms % LUS;
      vrouw(dichtOp(t, KNIPPERS_VROUW));
      man(dichtOp(t, KNIPPERS_MAN));
    },
    stil() {
      vrouw(0);
      man(0);
    },
  };
}
