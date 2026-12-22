import { ICOON, sterren } from './html';

export type Zaak = 'haarlem' | 'leiden' | 'utrecht';
export type Rol = 'lezen' | 'antwoord' | 'beheer';
export interface ZaakReview { z: Zaak; n: string; s: number; r: string }
export const ZAKEN: { z: Zaak; n: string; s: number; c: number; m: string }[] = [
  { z: 'haarlem', n: 'Haarlem', s: 4.6, c: 128, m: 'Noor' },
  { z: 'leiden', n: 'Leiden', s: 4.3, c: 74, m: 'Daan' },
  { z: 'utrecht', n: 'Utrecht', s: 4.5, c: 110, m: 'Eva' },
];
export const NIEUW: ZaakReview[] = [
  { z: 'haarlem', n: 'Sanne', s: 5, r: 'Heerlijk geluncht in de zon.' },
  { z: 'leiden', n: 'Omar', s: 5, r: 'Snelle bediening, lekkere koffie.' },
  { z: 'utrecht', n: 'Tim', s: 4, r: 'Goede kaart en fijne sfeer.' },
  { z: 'leiden', n: 'Lisa', s: 3, r: 'Eten prima, maar het was wat koud binnen.' },
  { z: 'haarlem', n: 'Jesse', s: 5, r: 'De risotto is een aanrader.' },
];
const MAG: Record<Rol, string> = { lezen: 'meekijken', antwoord: 'reviews lezen en beantwoorden', beheer: 'alles beheren voor deze vestiging' };

export interface Kijk { als: string; zicht: 'samen' | 'los'; reviews: ZaakReview[]; managers: Zaak[]; rol: Rol }
export function zaken({ als, zicht, reviews, managers, rol }: Kijk): string {
  const tel = (z: { z: Zaak; c: number }) => z.c + reviews.filter((r) => r.z === z.z).length;
  const cijfer = (x: number) => x.toFixed(1).replace('.', ',');
  const regel = (r: ZaakReview, met = false) =>
    `<div class="vr"><span>${sterren(r.s)}</span><span><b>${r.n}</b>${met ? ` in ${ZAKEN.find((z) => z.z === r.z)!.n}` : ''}</span><q>${r.r}</q></div>`;
  const nieuwste = [...reviews].reverse();
  const geen = '<p class="sub">Nog geen nieuwe review</p>';

  if (als === 'jij' && zicht === 'samen') {
    const totaal = ZAKEN.reduce((s, z) => s + tel(z), 0);
    const gemiddeld = ZAKEN.reduce((s, z) => s + z.s * tel(z), 0) / totaal;
    return `<div class="zaak samen"><div class="score"><b>${cijfer(gemiddeld)}</b><span>${totaal} reviews, drie vestigingen samen</span></div><ul class="balk">${ZAKEN.map((z) => `<li><span>${z.n}</span><i><em style="width:${(tel(z) / 140) * 100}%"></em></i><b>${tel(z)}</b></li>`).join('')}</ul><h4>Nieuw binnen</h4><div class="vrs">${nieuwste.slice(0, 5).map((r) => regel(r, true)).join('') || '<p class="sub">Nieuwe reviews van alle vestigingen komen hier.</p>'}</div></div>`;
  }
  return ZAKEN.map((z) => {
    if (als !== 'jij' && z.m !== als) return `<div class="zaak dichtslot">${ICOON.slot}<span>${als} ziet ${z.n} niet</span></div>`;
    const eigen = nieuwste.filter((r) => r.z === z.z);
    const inhoud = als === 'jij'
      ? (eigen[0] ? regel(eigen[0]) : geen)
      : `<div class="vrs">${eigen.map((r) => regel(r)).join('') || geen}</div><p class="kan">${z.m} mag ${MAG[rol]}.</p>`;
    return `<div class="zaak${als === 'jij' ? '' : ' groot_'}" data-z="${z.z}"><h4>${z.n}<span class="sub">${managers.includes(z.z) ? `Manager: ${z.m}` : 'Jij beheert deze zelf'}</span></h4><div class="score"><b>${cijfer(z.s)}</b><span>${tel(z)} reviews</span></div>${inhoud}</div>`;
  }).join('');
}
