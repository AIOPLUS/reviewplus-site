import { sterren } from './html';

export type Stijl = 'warm' | 'zakelijk' | 'kort';
/** a = met naam, z = zonder naam, d = punt uit de review, t = uitnodiging */
interface Antwoord { a: string; z: string; d: string; t?: string }
export interface Review extends Record<Stijl, Antwoord> { n: string; s: number; tijd: string; r: string; held?: string; eten?: boolean }

export const REVIEWS: Review[] = [
  {
    n: 'Sanne', s: 5, eten: true, tijd: 'za 20:14', held: 'Zaterdagavond, volle zaak. Geregeld.',
    r: 'Heerlijk gegeten en wat een gezellige bediening! De risotto was echt top.',
    warm: { a: 'Wat fijn om te lezen, Sanne!', z: 'Wat fijn om te lezen!', d: 'Leuk dat de risotto zo goed viel en dat je het gezellig had.', t: 'Tot snel bij Bistro Bries!' },
    zakelijk: { a: 'Bedankt voor je review, Sanne.', z: 'Bedankt voor je review.', d: 'Goed om te horen dat de risotto en de bediening bevielen.', t: 'Graag tot ziens.' },
    kort: { a: 'Dank je, Sanne!', z: 'Dank je!', d: 'Fijn dat de risotto smaakte.', t: 'Tot snel!' },
  },
  {
    n: 'Youssef', s: 4, tijd: 'zo 09:32', held: 'Zondag, jij bent vrij. Ook geregeld.',
    r: 'Top lunch op het terras. Alleen duurde het even voordat we konden afrekenen.',
    warm: { a: 'Wat leuk dat je hebt genoten op het terras, Youssef!', z: 'Wat leuk dat je hebt genoten op het terras!', d: 'Vervelend dat je moest wachten bij het afrekenen, dat snappen we goed.', t: 'Tot de volgende lunch!' },
    zakelijk: { a: 'Bedankt voor je review, Youssef.', z: 'Bedankt voor je review.', d: 'Goed om te horen dat de lunch beviel. Jammer dat het afrekenen lang duurde.', t: 'Graag tot ziens.' },
    kort: { a: 'Dank je, Youssef!', z: 'Dank je!', d: 'Jammer dat je moest wachten bij het afrekenen.', t: 'Tot snel!' },
  },
  {
    n: 'Mark', s: 2, tijd: 'zo 19:47',
    r: 'We hebben bijna een uur op ons hoofdgerecht gewacht. Dat viel tegen.',
    warm: { a: 'Wat vervelend dat je zo lang moest wachten, Mark.', z: 'Wat vervelend dat je zo lang moest wachten.', d: 'We snappen goed dat dat tegenviel. Bel of mail ons gerust, dan horen we graag je verhaal.' },
    zakelijk: { a: 'Bedankt voor je eerlijke review, Mark.', z: 'Bedankt voor je eerlijke review.', d: 'Bijna een uur wachten op je hoofdgerecht is lang. Neem gerust contact met ons op.' },
    kort: { a: 'Vervelend dat je zo lang moest wachten, Mark.', z: 'Vervelend dat je zo lang moest wachten.', d: 'Neem gerust contact met ons op.' },
  },
  {
    n: 'Fleur', s: 5, tijd: 'ma 08:05', held: 'Maandagochtend. Weer eentje geregeld.',
    r: 'Mijn verjaardag hier gevierd. Alles was tot in de puntjes verzorgd!',
    warm: { a: 'Wat een eer dat je hier je verjaardag vierde, Fleur!', z: 'Wat een eer dat je hier je verjaardag vierde!', d: 'Fijn dat alles klopte.', t: 'We zien je graag weer bij Bistro Bries!' },
    zakelijk: { a: 'Bedankt voor je review, Fleur.', z: 'Bedankt voor je review.', d: 'Goed om te horen dat je verjaardag goed verzorgd was.', t: 'Graag tot ziens.' },
    kort: { a: 'Dank je, Fleur!', z: 'Dank je!', d: 'Fijn dat je verjaardag geslaagd was.', t: 'Tot snel!' },
  },
];

export interface Instelling { stijl: Stijl; naam: boolean; terug: boolean; akkoord: boolean; chef: boolean; familie: boolean; team: boolean; eigen: string }
export const BEGIN: Instelling = { stijl: 'warm', naam: true, terug: true, akkoord: true, chef: true, familie: false, team: false, eigen: '' };

const CHEF: Record<Stijl, string> = { warm: 'Chef Marco wordt hier blij van.', zakelijk: 'Ook namens chef Marco bedankt.', kort: 'Ook namens chef Marco.' };
const TOON: Record<Stijl, string> = { warm: 'Schrijf warm en persoonlijk.', zakelijk: 'Schrijf rustig en zakelijk.', kort: 'Houd het kort, hooguit een paar zinnen.' };

/** Het antwoord op een review, volgens de instellingen. */
export function antwoordOp(r: Review, i: Instelling): string {
  const t = r[i.stijl];
  const uitnodiging = i.terug && t.t ? (i.familie ? t.t.replace('bij Bistro Bries', 'bij onze familiezaak') : t.t) : '';
  return [i.naam ? t.a : t.z, t.d, i.chef && r.eten ? CHEF[i.stijl] : '', uitnodiging, i.team ? 'Groet, Team Bries' : ''].filter(Boolean).join(' ');
}

/** De instructie die meeschrijft: [sleutel, zin]. `eigen` is invoer van de bezoeker, dus altijd als gewone tekst tonen. */
export function instructie(i: Instelling): [string, string][] {
  const delen: [string, string][] = [['basis', 'Beantwoord nieuwe Google-reviews namens Bistro Bries.'], ['stijl', TOON[i.stijl]]];
  if (i.naam) delen.push(['naam', 'Noem de voornaam van de gast.']);
  delen.push(['punt', 'Ga in op één punt uit de review.']);
  if (i.terug) delen.push(['terug', 'Nodig tevreden gasten uit om terug te komen.']);
  if (i.familie) delen.push(['familie', 'Bistro Bries is een familiezaak aan de haven.']);
  if (i.chef) delen.push(['chef', 'De chef heet Marco. Noem hem bij een compliment over het eten.']);
  if (i.team) delen.push(['team', 'Onderteken met Team Bries.']);
  if (i.eigen) delen.push(['eigen', i.eigen]);
  delen.push(['belofte', 'Beloof niets wat we niet waar kunnen maken.']);
  return delen;
}

export const regels = (akkoord: boolean) =>
  `<li>${sterren(5)}<b>4 of 5 sterren: vanzelf antwoorden</b></li><li${akkoord ? ' class="akk"' : ''}>${sterren(3)}<b>1 tot 3 sterren: ${akkoord ? 'eerst jouw akkoord' : 'vanzelf antwoorden'}</b></li>`;

/* ---------- zelf meer regie: de bezoeker speelt de gast ---------- */
type Soort = 5 | 4 | 'laag';
const soort = (s: number): Soort => (s < 4 ? 'laag' : (s as 5 | 4));
const GAST: Record<Soort, string> = {
  5: 'Heerlijk gegeten en wat een gezellige bediening! De risotto was echt top.',
  4: 'Heerlijk gegeten! Alleen duurde het even voordat we konden afrekenen.',
  laag: 'We hebben bijna een uur op ons hoofdgerecht gewacht. Dat viel tegen.',
};
const VOORSTEL: Record<Soort, Record<Stijl, string>> = {
  5: {
    warm: 'Wat fijn om te lezen, {n}! Leuk dat de risotto zo goed viel en dat je het gezellig had. Tot snel bij Bistro Bries!',
    zakelijk: 'Bedankt voor je review, {n}. Goed om te horen dat de risotto en de bediening bevielen. Graag tot ziens.',
    kort: 'Dank je, {n}! Fijn dat de risotto smaakte.',
  },
  4: {
    warm: 'Wat fijn dat je zo hebt genoten, {n}! Vervelend dat je moest wachten bij het afrekenen, dat snappen we goed. Tot snel bij Bistro Bries!',
    zakelijk: 'Bedankt voor je review, {n}. Goed om te horen dat het eten beviel. Jammer dat het afrekenen langer duurde dan je had verwacht.',
    kort: 'Dank je, {n}, fijn dat het smaakte! Jammer dat je moest wachten bij het afrekenen.',
  },
  laag: {
    warm: 'Wat vervelend dat je zo lang moest wachten, {n}. We snappen goed dat dat tegenviel. Bel of mail ons gerust, dan horen we graag je verhaal.',
    zakelijk: 'Bedankt voor je eerlijke review, {n}. Bijna een uur wachten op je hoofdgerecht is lang. Neem gerust contact met ons op.',
    kort: 'Vervelend dat je zo lang moest wachten, {n}. Neem gerust contact met ons op.',
  },
};
export const gastTekst = (s: number) => GAST[soort(s)];
export const voorstel = (s: number, stijl: Stijl, naam: string) => VOORSTEL[soort(s)][stijl].replace('{n}', () => naam);
