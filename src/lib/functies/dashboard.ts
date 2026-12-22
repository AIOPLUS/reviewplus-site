import { logo, PLATFORM, stappen, type Platform } from './html';

export const ALLE: Platform[] = ['google', 'tripadvisor', 'facebook', 'trustpilot', 'yelp'];
/** Hier koppel je door in te loggen; bij de andere platformen plak je een link. */
export const metLogin = (p: Platform) => p === 'google' || p === 'facebook';

export const REVIEWS: { n: string; s: number; p: Platform; tijd: string; r: string; nog?: boolean }[] = [
  { n: 'Sanne', s: 5, p: 'google', tijd: 'ma 12:10', r: 'Heerlijk gegeten en wat een gezellige bediening!' },
  { n: 'Ahmed', s: 5, p: 'facebook', tijd: 'di 09:20', r: 'Fijne plek voor een zakenlunch.' },
  { n: 'Lotte', s: 4, p: 'trustpilot', tijd: 'wo 21:03', r: 'Online reserveren ging makkelijk en het eten was top.', nog: true },
  { n: 'Emma', s: 5, p: 'yelp', tijd: 'vr 22:15', r: 'Met tien vrienden geweest, alles liep soepel.' },
  { n: 'Bram', s: 3, p: 'tripadvisor', tijd: 'za 20:50', r: 'Eten goed, maar we moesten lang wachten.', nog: true },
];

const hoe = (p: Platform) =>
  metLogin(p)
    ? [`Klik op Koppelen en log in bij ${PLATFORM[p]}.`, 'Kies de pagina van jouw zaak.', 'Klaar. Je reviews komen binnen en je antwoordt vanuit hier.']
    : [`Open je pagina op ${PLATFORM[p]} en kopieer de link.`, 'Plak de link in Review Plus.', 'Klaar. Nieuwe reviews komen voortaan vanzelf binnen.'];
const wijze = (p: Platform) => (metLogin(p) ? 'Inloggen en je pagina kiezen' : 'Link van je pagina plakken');

/** Lijst met platformen; bij `open` staan de stappen erbij. */
export const platformLijst = (mee: Platform[], open: Platform) =>
  ALLE.map((p) => {
    const aan = mee.includes(p);
    return `<div class="bron${aan ? '' : ' weg'}${p === open ? ' open' : ''}" data-p="${p}"><button type="button" aria-expanded="${p === open}"${aan ? '' : ' disabled'}>${logo(p)}<span><b>${PLATFORM[p]}</b><small>${aan ? wijze(p) : 'Gebruik je niet'}</small></span><em>${aan ? 'Zo werkt het' : ''}</em></button>${p === open ? `<ol class="stappen klein">${stappen(hoe(p))}</ol>` : ''}</div>`;
  }).join('');

export const koppelLijst = (mee: Platform[]) =>
  mee.map((p) => `<div class="bron" data-p="${p}"><button type="button" disabled>${logo(p)}<span><b>${PLATFORM[p]}</b><small>${metLogin(p) ? wijze(p) : '<span class="plak"></span>'}</small></span><em></em></button></div>`).join('');

export const filterKnoppen = (mee: Platform[]) =>
  `<button type="button" data-f="alles">Alles</button>${mee.map((p) => `<button type="button" data-f="${p}" class="fi" aria-label="Alleen ${PLATFORM[p]}">${logo(p)}</button>`).join('')}<button type="button" data-f="nog">Nog beantwoorden</button>`;
