/**
 * Beweging van de horecascène "Het doorgeefluik": de chef tikt op de bel, de bonnen wapperen na,
 * de ober houdt zijn dienblad in balans en allebei knipperen ze. Rustig: per ronde van
 * vijftien seconden één dubbele en één enkele tik, met minstens zes seconden stilte ertussen.
 */
import { BEL, CHEF, OBERTEKENING, SNOR, SNORVAK, VAK } from '@/lib/doorgeefluik';
import { zacht, type Speler } from './duo/klok';
import { svg } from './duo/svg';

type Punt = [number, number];
type Stap = [tijd: number, waarde: number];

const RONDE = 15;
const TIKKEN = [2, 2.65, 9.2];
const KNIPPERS_CHEF = [1.1, 4.9, 7.6, 12.3];
const KNIPPERS_OBER = [2.3, 6.1, 10.4, 13.6];
/** Een egaal stukje gezicht (40 × 20 pixels in de tekening) en zijn kleur, om te zien of het uitlezen lukt. */
const PROEF = { x: 475, y: 425, kleur: [253, 163, 110] };
/** Zoveel seconden vóór de tik begint de arm te bewegen. */
const AANLOOP = 0.32;

/** Ooglid: de bovenrand van het oog (7 punten) zakt naar de onderrand (7 punten). */
interface Ogen { huid: string; lijn: string; dik: number; ogen: Punt[][] }
const OGEN_CHEF: Ogen = {
  huid: '#fb9a60', lijn: '#160a06', dik: 4.6,
  ogen: [
    [[427, 297], [440, 290], [455, 283], [472, 277], [490, 271], [505, 269], [518, 268], [429, 300], [440, 312], [455, 318.5], [472, 318.5], [492, 318], [514, 300], [517.5, 269]],
    [[548, 262], [558, 256], [574, 251], [590, 248], [603, 246], [616, 244.5], [629, 244], [549, 264], [557, 275], [570, 289], [590, 289], [612, 289], [628, 270], [628.5, 246]],
  ],
};
const OGEN_OBER: Ogen = {
  huid: '#f4955c', lijn: '#1a0d08', dik: 2.6,
  ogen: [
    [[503, 190], [508, 191], [513, 192.5], [518, 194], [523, 196], [528, 198], [533, 200], [503.5, 192], [504, 203], [510, 212.5], [518, 212.8], [525, 213], [531, 207], [533, 201]],
    [[554, 203], [562, 205.5], [570, 209], [578, 212], [586, 215], [592, 217], [598, 219.5], [556, 205], [557, 218], [566, 230.8], [578, 230.8], [588, 230.8], [595, 224], [598, 220]],
  ],
};

/** Waarde op tijdstip `t` langs een reeks stappen, met een zachte overgang. */
function langs(t: number, stappen: Stap[]): number {
  let vorige = stappen[0]!;
  if (t <= vorige[0]) return vorige[1];
  for (const stap of stappen) {
    if (t < stap[0]) return vorige[1] + (stap[1] - vorige[1]) * zacht((t - vorige[0]) / (stap[0] - vorige[0]));
    vorige = stap;
  }
  return vorige[1];
}

const golf = (t: number, periode: number, begin = 0): number => Math.sin((2 * Math.PI * t) / periode + begin);

/** 0 = open, 1 = dicht. */
function dichtOp(t: number, knippers: number[]): number {
  const begin = knippers.find((k) => t >= k && t < k + 0.26);
  return begin === undefined ? 0 : zacht((t - begin) / 0.1) * zacht((begin + 0.26 - t) / 0.12);
}

function maakOgen(vlak: SVGSVGElement, plek: typeof CHEF, { huid, lijn, dik, ogen }: Ogen): (dicht: number) => void {
  const groep = svg('g', { transform: `translate(${plek.x} ${plek.y}) scale(${plek.schaal})`, visibility: 'hidden' }, vlak);
  const boven = (p: Punt[]) => `C${p[1]} ${p[2]} ${p[3]}C${p[4]} ${p[5]} ${p[6]}`;
  const leden = ogen.map((punten) => {
    const top = punten.slice(0, 7);
    const onder = punten.slice(7);
    const vel = svg('path', { fill: huid, stroke: huid, 'stroke-width': dik * 1.25 }, groep);
    const rand = svg('path', { fill: 'none', stroke: lijn, 'stroke-width': dik, 'stroke-linecap': 'round' }, groep);
    return (dicht: number) => {
      const m = top.map(([x, y], i): Punt => [x + (onder[i]![0] - x) * dicht, y + (onder[i]![1] - y) * dicht]);
      vel.setAttribute('d', `M${top[0]}${boven(top)}L${m[6]}C${m[5]} ${m[4]} ${m[3]}C${m[2]} ${m[1]} ${m[0]}Z`);
      rand.setAttribute('d', `M${m[0]}${boven(m)}`);
    };
  });
  let zichtbaar = false;
  return (dicht) => {
    const nu = dicht > 0.02;
    if (nu) leden.forEach((lid) => lid(dicht));
    if (nu !== zichtbaar) groep.setAttribute('visibility', nu ? 'visible' : 'hidden');
    zichtbaar = nu;
  };
}

/**
 * De snor zit vast in de tekening: verschuif alleen die pixels, met een zachte rand eromheen.
 * Geeft een functie terug die de linker- en rechterhelft een aantal pixels laat zakken of stijgen.
 */
function maakSnor(doek: HTMLCanvasElement, chef: HTMLImageElement, luikBreed: number): (links: number, rechts: number) => void {
  const [vx, vy, vb, vh] = SNORVAK;
  const [cx, cy, cb, ch] = VAK.chef;
  // Pixels per eenheid: genoeg voor dit scherm, nooit meer dan de tekening zelf heeft.
  const dicht = Math.min(1.2, (luikBreed / VAK.luik[2]) * Math.min(devicePixelRatio || 1, 3));
  const breed = (doek.width = Math.round(vb * dicht));
  const hoog = (doek.height = Math.round(vh * dicht));
  const ctx = doek.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(chef, (cx - vx) * dicht, (cy - vy) * dicht, cb * dicht, ch * dicht);
  const bron = ctx.getImageData(0, 0, breed, hoog);
  const uit = ctx.getImageData(0, 0, breed, hoog);
  // Sommige browsers geven uit privacy ruis terug in plaats van de tekening: dan geen bewegende snor.
  const vlak = ctx.getImageData(Math.round(((PROEF.x - SNOR.x) / SNOR.breed) * breed), Math.round(((PROEF.y - SNOR.y) / SNOR.hoog) * hoog), Math.max(1, Math.round((40 / SNOR.breed) * breed)), Math.max(1, Math.round((20 / SNOR.hoog) * hoog)));
  const verschil = PROEF.kleur.map((kleur, k) => Math.abs(kleur - vlak.data.reduce((som, w, i) => (i % 4 === k ? som + w : som), 0) / (vlak.data.length / 4)));
  if (verschil.some((v) => v > 24)) throw new Error('De tekening is niet uit te lezen');

  const plaatsen: number[] = [];
  const gewicht: number[] = [];
  const stap = 1 / (dicht * CHEF.schaal); // Pixels van de oorspronkelijke tekening per pixel van het doek.
  for (let j = 1; j < hoog - 1; j++) {
    for (let i = 0; i < breed; i++) {
      const x = SNOR.x + (i + 0.5) * stap;
      const y = SNOR.y + (j + 0.5) * stap;
      const links = x < 555;
      const as = links ? 372 : 340 - (x - 555) * 0.24;
      const zij = zacht((Math.abs(x - 555) - 25) / 125) * zacht(links ? (x - 345) / 30 : (735 - x) / 25);
      const kracht = zij * (1 - zacht((Math.abs(y - as) - (links ? 46 : 52)) / 24));
      if (kracht < 0.004) continue;
      plaatsen.push(j * breed + i);
      gewicht.push(((links ? -1 : 1) * kracht) / stap);
    }
  }

  let vorige = NaN;
  return (links, rechts) => {
    const nu = Math.round(links * 20) * 1000 + Math.round(rechts * 20);
    if (nu === vorige) return;
    vorige = nu;
    const rij = breed * 4;
    const laatste = bron.data.length - rij - 4;
    for (let n = 0; n < plaatsen.length; n++) {
      const p = plaatsen[n]!;
      const g = gewicht[n]!;
      const weg = g < 0 ? -g * links : g * rechts;
      const heel = Math.floor(weg);
      const deel = weg - heel;
      const a = Math.max(0, Math.min(laatste, (p + heel * breed) * 4));
      for (let k = 0; k < 4; k++) uit.data[p * 4 + k] = bron.data[a + k]! * (1 - deel) + bron.data[a + rij + k]! * deel;
    }
    ctx.putImageData(uit, 0, 0);
  };
}

export function maakDoorgeefluik(scene: HTMLElement): Speler {
  const zoek = <T extends Element>(deel: string) => scene.querySelector<T>(`[data-deel="${deel}"]`)!;
  const luik = zoek<HTMLElement>('luik');
  const chefArm = zoek<HTMLElement>('chef-arm');
  const knop = zoek<HTMLElement>('bel-knop');
  const oberArm = zoek<HTMLElement>('ober-arm');
  const dienblad = zoek<HTMLElement>('dienblad');
  const bonnen = [...scene.querySelectorAll<HTMLElement>('.bon')];
  const laagLuik = zoek<SVGSVGElement>('laag-luik');
  const knipperChef = maakOgen(laagLuik, CHEF, OGEN_CHEF);
  const knipperOber = maakOgen(zoek<SVGSVGElement>('laag-ober'), OBERTEKENING, OGEN_OBER);
  const doek = zoek<HTMLCanvasElement>('snor');
  let snor: ReturnType<typeof maakSnor> | null = null;
  try {
    snor = maakSnor(doek, zoek<HTMLImageElement>('chef'), luik.clientWidth);
  } catch { /* De snor staat stil; de rest beweegt gewoon. */ }

  const klank = svg('g', { stroke: '#1818ff', 'stroke-width': 7, 'stroke-linecap': 'round', visibility: 'hidden' }, laagLuik);
  const strepen = [-84, -62, 62, 84].map((graden) => {
    const hoek = ((graden - 90) * Math.PI) / 180;
    return { lijn: svg('line', {}, klank), cos: Math.cos(hoek), sin: Math.sin(hoek) };
  });

  /** Tikken na een klik op de bel, in speeltijd. */
  let extra: number[] = [];
  let nu = -1;
  /** Seconden sinds elke tik in de buurt; negatief: de tik komt nog. */
  const sinds = (t: number): number[] => {
    const begin = Math.floor(t / RONDE) * RONDE;
    const vast = [begin - RONDE, begin, begin + RONDE].flatMap((b) => TIKKEN.map((tik) => t - b - tik));
    return [...vast, ...extra.map((tik) => t - tik)].filter((dt) => dt > -0.8 && dt < 4);
  };

  // Een klik op de bel laat de chef ook tikken, behalve als hij net bezig is.
  zoek('bel').addEventListener('click', () => {
    if (nu < 0 || !scene.classList.contains('speelt')) return;
    if (sinds(nu + AANLOOP).some((dt) => Math.abs(dt) < 0.66)) return;
    extra = [...extra.filter((tik) => nu - tik < 4), nu + AANLOOP];
  });

  function teken(ms: number, mate: number): void {
    const t = (nu = ms / 1000);
    const u = t % RONDE;
    const tikken = sinds(t);
    const som = (fn: (dt: number) => number) => tikken.reduce((s, dt) => s + fn(dt), 0);
    const hoogste = (fn: (dt: number) => number) => tikken.reduce((s, dt) => Math.max(s, fn(dt)), 0);

    const slag = som((dt) => langs(dt, [[-AANLOOP, 0], [-0.1, -4.5], [0, 13.4], [0.06, 13.4], [0.32, 0]]));
    chefArm.style.transform = `rotate(${(slag + mate * 0.5 * golf(t, 3.4)).toFixed(3)}deg)`;
    knop.style.transform = `translateY(${(hoogste((dt) => langs(dt, [[-0.03, 0], [0, 1], [0.06, 1], [0.18, 0]])) * 13.7).toFixed(2)}%)`;

    const klinkt = tikken.find((dt) => dt >= 0 && dt < 0.42);
    if (klinkt !== undefined) {
      const x = klinkt / 0.42;
      const van = 128 + 34 * zacht(x);
      const tot = van + 30 * (1 - x) + 6;
      for (const { lijn, cos, sin } of strepen) {
        lijn.setAttribute('x1', String(BEL[0] + van * cos));
        lijn.setAttribute('y1', String(BEL[1] + van * sin));
        lijn.setAttribute('x2', String(BEL[0] + tot * cos));
        lijn.setAttribute('y2', String(BEL[1] + tot * sin));
      }
      klank.setAttribute('opacity', String(1 - x * x));
    }
    klank.setAttribute('visibility', klinkt === undefined ? 'hidden' : 'visible');

    const lach = hoogste((dt) => langs(dt, [[0, 0], [0.12, 1], [0.7, 1], [1, 0]]));
    const idee = (fase: number) => mate * 1.6 * golf(t, 3.4, fase) + lach * (6 + 3 * Math.sin(t * 24 + fase));
    if (snor) {
      snor(idee(0), idee(0.55));
      doek.style.visibility = 'visible';
    }

    bonnen.forEach((bon, i) => {
      const scheef = som((dt) => {
        const x = dt - i * 0.09;
        return x <= 0 ? 0 : 1.2 * Math.exp(-x / 0.55) * Math.sin(x * 12);
      });
      bon.style.transform = Math.abs(scheef) < 0.012 ? '' : `skewX(${scheef.toFixed(3)}deg)`;
    });

    const arm = mate * (0.75 * golf(t, 5.2) + 0.3 * golf(t, 3.1, 1));
    const schrik = som((dt) => (dt <= 0 ? 0 : 1.2 * Math.exp(-dt / 0.75) * Math.sin(dt * 11)));
    oberArm.style.transform = `rotate(${arm.toFixed(3)}deg)`;
    dienblad.style.transform = `rotate(${(-arm + mate * 1.1 * golf(t, 4.2, 0.8) + schrik).toFixed(3)}deg)`;

    knipperChef(dichtOp(u, KNIPPERS_CHEF));
    knipperOber(dichtOp(u, KNIPPERS_OBER));
  }

  return {
    teken,
    stil() {
      for (const el of [chefArm, knop, oberArm, dienblad, ...bonnen]) el.style.transform = '';
      klank.setAttribute('visibility', 'hidden');
      doek.style.visibility = 'hidden';
      knipperChef(0);
      knipperOber(0);
      extra = [];
    },
  };
}
