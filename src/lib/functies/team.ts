/* ---------- teamklassement ---------- */
export type Wie = 'mens' | 'team';
export type Ronde = 'week' | 'maand';
export const NAMEN: Record<Wie, string[]> = { mens: ['Noor', 'Daan', 'Eva', 'Sem'], team: ['Zaal', 'Terras', 'Bar', 'Afhalen'] };
export const START: Record<Ronde, number[]> = { week: [0, 0, 0, 0], maand: [14, 15, 9, 12] };
/** Volgorde waarin er beoordelingen binnenkomen (nummer in NAMEN). */
export const VERLOOP = [0, 1, 1, 2, 0, 3, 1, 0, 2, 0, 0];
export const klassement = (wie: Wie) =>
  NAMEN[wie].map((t, i) => `<li data-i="${i}"><span class="plek">${i + 1}</span><div><p><b>${t}</b><span class="mk">eigen kaart</span></p><i><em style="width:0"></em></i></div><strong>0</strong></li>`).join('');

/* ---------- rapporten: v = nieuwe reviews per periode, g = gemiddelde, b = beantwoord in % ---------- */
export type HoeVaak = 'week' | 'twee' | 'maand';
export const RAPPORTEN: Record<HoeVaak, { vol: string[]; op: string[]; v: number[]; g: string[]; b: number[] }> = {
  week: { vol: ['week 48', 'week 49', 'week 50'], op: ['ma 30 nov', 'ma 7 dec', 'ma 14 dec'], v: [7, 8, 11, 9], g: ['4,5', '4,6', '4,6'], b: [100, 100, 89] },
  twee: { vol: ['week 43 en 44', 'week 45 en 46', 'week 47 en 48'], op: ['ma 2 nov', 'ma 16 nov', 'ma 30 nov'], v: [12, 13, 17, 15], g: ['4,5', '4,5', '4,6'], b: [92, 100, 100] },
  maand: { vol: ['oktober', 'november', 'december'], op: ['1 nov', '1 dec', '1 jan'], v: [21, 24, 31, 27], g: ['4,5', '4,6', '4,6'], b: [96, 100, 93] },
};
const THEMAS = [
  { goed: ['Eten', 'Bediening'], beter: ['Wachttijd', 'Geluid'], tip: 'Gasten wachten vooral op zaterdag lang op hun hoofdgerecht.' },
  { goed: ['Bediening', 'Eten'], beter: ['Wachttijd', 'Tocht'], tip: 'Wie bij de deur zit, noemt vaak de tocht.' },
  { goed: ['Eten', 'Sfeer'], beter: ['Geluid', 'Afrekenen'], tip: 'De muziek staat voor veel gasten te hard na negen uur.' },
];
export function rapport(hoe: HoeVaak, x: number): string {
  const d = RAPPORTEN[hoe], t = THEMAS[x], n = d.v[x + 1], verschil = n - d.v[x];
  const deel = (f: number) => Math.max(1, Math.round(n * f));
  const lijst = (l: string[], f: number[], cls: string) =>
    `<ul class="${cls}">${l.map((w, i) => `<li><span>${w}</span><i><em style="width:${(deel(f[i]) / n) * 100}%"></em></i><b>${deel(f[i])}x</b></li>`).join('')}</ul>`;
  const toen = verschil === 0 ? 'evenveel als ervoor' : `${Math.abs(verschil)} ${verschil > 0 ? 'meer' : 'minder'} dan ervoor`;
  return `<h4>Je rapport over ${d.vol[x]}</h4><div class="cijfers"><div><span>Nieuwe reviews</span><b>${n}</b><span>${toen}</span></div><div><span>Gemiddelde</span><b>${d.g[x]}</b><span>van de 5</span></div><div><span>Beantwoord</span><b>${d.b[x]}%</b><span>van je reviews</span></div></div><div class="themas"><div><h5>Hier zijn gasten blij mee</h5>${lijst(t.goed, [0.6, 0.4], 'goed')}</div><div><h5>Dit kan beter</h5>${lijst(t.beter, [0.28, 0.14], 'beter')}</div></div><p class="tip"><b>Valt op:</b> ${t.tip}</p>`;
}
