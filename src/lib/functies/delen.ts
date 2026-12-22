import { ICOON, logo, sterren } from './html';

/* ---------- op je website ---------- */
export interface SiteReview { n: string; s: number; d: string; r: string }
export const SITE_REVIEWS: SiteReview[] = [
  { n: 'Sanne', s: 5, d: '12 december', r: 'Heerlijk gegeten en wat een gezellige bediening!' },
  { n: 'Joris', s: 5, d: '10 december', r: 'Beste tiramisu van de stad.' },
  { n: 'Karim', s: 4, d: '8 december', r: 'Fijne plek voor een zakenlunch.' },
  { n: 'Mila', s: 5, d: '5 december', r: 'Met tien vrienden geweest, alles liep soepel.' },
];
export const NIEUWE_REVIEWS: (SiteReview & { dag: string })[] = [
  { dag: 'Maandag', n: 'Fleur', s: 5, d: '14 december', r: 'Mijn verjaardag hier gevierd. Top verzorgd!' },
  { dag: 'Dinsdag', n: 'Tom', s: 3, d: '15 december', r: 'Eten goed, maar we moesten lang wachten.' },
  { dag: 'Woensdag', n: 'Noa', s: 5, d: '16 december', r: 'De risotto is een aanrader.' },
];

const KLEUR = { groen: '#1f5a43', rood: '#a63d2a', blauw: '#0040c1' };
const LETTER = { modern: 'inherit', klassiek: 'Georgia,serif', strak: 'Arial,Helvetica,sans-serif' };
export interface Widget {
  vorm: 'slider' | 'raster' | 'badge';
  kleur: keyof typeof KLEUR;
  letter?: keyof typeof LETTER;
  hoek?: 'rond' | 'recht';
  naam?: boolean;
  datum?: boolean;
  bron?: boolean;
  nieuw?: boolean;
  i?: number;
}

/** CSS-variabelen van het voorbeeld van de website. */
export const siteStijl = ({ kleur, letter = 'modern', hoek = 'rond' }: Widget): Record<string, string> => ({
  '--w': KLEUR[kleur], '--wr': hoek === 'rond' ? '14px' : '2px', '--wl': LETTER[letter],
});

export function site({ vorm, naam = true, datum = true, bron = true, nieuw = false, i = 0 }: Widget, lijst: SiteReview[]): string {
  const kaart = (r: SiteReview, x: number) =>
    `<div class="wk${nieuw && x === 0 ? ' in' : ''}">${sterren(r.s)}<div>${r.r}</div>${naam || datum || bron ? `<div class="wv">${naam ? `<b>${r.n}</b>` : ''}${datum ? `<span>${r.d}</span>` : ''}${bron ? logo('google', 'g') : ''}</div>` : ''}</div>`;
  const widget = {
    slider: () => `<div class="slider"><button type="button" data-stap="-1" aria-label="Vorige review">${ICOON.vorige}</button>${kaart(lijst[i], nieuw ? 0 : 1)}<button type="button" data-stap="1" aria-label="Volgende review">${ICOON.volgende}</button></div>`,
    raster: () => `<div class="raster">${lijst.slice(0, 4).map(kaart).join('')}</div>`,
    badge: () => `<div class="badge${nieuw ? ' in' : ''}">${bron ? logo('google').replace('<svg', '<svg width="30" height="30"') : ''}<strong>4,6</strong><span>van de 5 sterren</span><span>${122 + lijst.length} reviews</span></div>`,
  }[vorm]();
  return `<div class="sitenav"><b>Bistro Bries</b><span>Menu</span><span>Reserveren</span><span>Contact</span></div><div class="sitehero"><b>Eten zoals bij vrienden thuis</b><span>Elke dag vers, aan de haven</span></div><div class="widget"><h4>Dit zeggen onze gasten</h4>${widget}</div>`;
}

/* ---------- op je socials ---------- */
export const POST_REVIEWS = [
  { n: 'Sanne', s: 5, r: 'Heerlijk gegeten en wat een gezellige bediening!' },
  { n: 'Joris', s: 5, r: 'Beste tiramisu van de stad.' },
  { n: 'Mila', s: 5, r: 'Met tien vrienden geweest, alles liep soepel.' },
];
export const beeld = (r: (typeof POST_REVIEWS)[number]) =>
  `${sterren(r.s)}<blockquote>“${r.r}”</blockquote><footer><span>${r.n}, via Google</span><span class="logo">Bistro Bries</span></footer>`;

/* ---------- posts op Google ---------- */
export type Soort = 'nieuws' | 'actie' | 'event';
export type Ritme = 'drie' | 'week' | 'maand';
export interface Post { d: string; k: Soort; t: string }
export const SOORTEN: Soort[] = ['nieuws', 'actie', 'event'];
const SOORT: Record<Soort, { naam: string; knop: string; posts: string[] }> = {
  nieuws: { naam: 'Nieuws', knop: 'Reserveren', posts: ['Nieuw op de kaart: risotto met pompoen en salie. Kom je proeven?', 'Ons terras is verwarmd. Ook in januari zit je er warm bij.', 'Op zondag zijn we vanaf 11 uur open voor de lunch.'] },
  actie: { naam: 'Aanbieding', knop: 'Bekijk aanbieding', posts: ['Drie gangen voor 29 euro, elke dinsdag in januari.', 'Elke woensdag in januari: koffie met appeltaart voor 7 euro.', 'Lunch met zijn tweeën voor 32 euro, tot en met 31 januari.'] },
  event: { naam: 'Evenement', knop: 'Meer informatie', posts: ['Proeverij van het nieuwe menu op vrijdag 15 januari, vanaf 19:30 uur.', 'Live jazz op zaterdag 23 januari, vanaf 20:00 uur.', 'Kookworkshop risotto op zondag 31 januari, vanaf 14:00 uur.'] },
};
const DAGEN: Record<Ritme, string[]> = { drie: ['di 5 jan', 'do 7 jan', 'za 9 jan'], week: ['di 5 jan'], maand: ['di 5 jan'] };

/** Welke posts er komen, met de gekozen onderwerpen om de beurt. */
export function planning(soorten: Soort[], ritme: Ritme): Post[] {
  const geteld: Partial<Record<Soort, number>> = {};
  return DAGEN[ritme].map((d, x) => {
    const k = soorten[x % soorten.length];
    const nr = (geteld[k] = (geteld[k] ?? -1) + 1);
    return { d, k, t: SOORT[k].posts[nr] };
  });
}
/** Binnenkant van een post. De tekst (`.ptekst`) kan de bezoeker aanpassen en gaat er daarom altijd los in, als gewone tekst. */
export const post = (p: Post, tekst = '') =>
  `<span class="foto ${p.k}">${ICOON[p.k]}</span><div><p class="sub">${SOORT[p.k].naam}, ${p.d}</p><p class="ptekst">${tekst}</p><span class="pknop">${SOORT[p.k].knop}</span></div>`;
