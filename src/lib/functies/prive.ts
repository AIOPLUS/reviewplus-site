import { logo, PLATFORM, STER, type Platform } from './html';

export const NAMEN = ['Bas', 'Ruben', 'Iris', 'Youssef', 'Sanne'];
export const KLACHT: Record<number, string> = {
  1: 'Mijn reservering stond er niet in.',
  2: 'We zaten in de tocht bij de deur. Dat was jammer van de avond.',
  3: 'Lekker eten, maar de muziek stond erg hard.',
};
export const VOORSTEL = 'Wat jammer dat jullie in de tocht zaten, Ruben. Dat hoort niet bij een fijne avond. Bel of mail ons gerust, dan horen we graag je verhaal.';

const reeks = (l: number, h: number) =>
  l === h ? `${l} ${l === 1 ? 'ster' : 'sterren'}`
    : h - l === 1 ? `${l} en ${h} sterren`
      : `${l}, ${Array.from({ length: h - l - 1 }, (_, i) => l + 1 + i).join(', ')} en ${h} sterren`;
/** Welke sterren privé blijven en welke doorgaan, bij een grens van 3 of 4. */
export const grenzen = (grens: number) => ({ prive: reeks(1, grens - 1), open: reeks(grens, 5) });

export const logos = (mee: Platform[]) => `<div class="logos">${mee.map((p) => `<span>${logo(p)}${PLATFORM[p]}</span>`).join('')}</div>`;
export const LEEG_PRIVE = '<p class="uitleg">De gast vertelt wat er misging. Jij lost het op, van mens tot mens.</p>';
export const leegOpen = (mee: Platform[]) => `<p class="uitleg">De gast krijgt knoppen naar jouw platformen.</p>${logos(mee)}`;
export const sterKnoppen = (grens: number) =>
  [1, 2, 3, 4, 5].map((i) => `<button type="button"${i < grens ? ' class="laag"' : ''} aria-label="Geef ${i} ${i === 1 ? 'ster' : 'sterren'}">${STER}<span>${i}</span></button>`).join('');
