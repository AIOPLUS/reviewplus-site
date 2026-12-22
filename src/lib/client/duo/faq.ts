/**
 * Beweging van het duo op de eerste vraag (Faq): schommelende benen, knipperen en
 * een korte blik omlaag als er een vraag opengaat.
 * Alle punten zijn pixels in de tekening duo-faq.webp (1536 × 1024).
 */
import { LUS, zacht, type Speler } from './klok';
import { svg, verloop } from './svg';

type Punt = [number, number];
type Naam = 'vrouw' | 'man';

interface Been { knie: Punt; enkel: Punt; kuit: string; schoen: string }
interface Figuur {
  naam: Naam;
  /** Begin van de helft van de tekening waarin deze figuur staat. */
  x: number;
  /** Draairichting van de benen. */
  kant: 1 | -1;
  /** Aantal slagen per lus. */
  slagen: number;
  /** Donkere stof achter de knieën, alleen te zien als de knie buigt. */
  naad: string;
  romp: string;
  benen: [Been, Been];
}

const FIGUREN: [Figuur, Figuur] = [
  {
    naam: 'vrouw', x: 0, kant: 1, slagen: 12,
    naad: 'M237 647Q219 644 207 649L188 604L137 627L118 589L191 570Z',
    romp: 'M0 0H765V668H275L236 647L219 604C207 616 190 642 177 646Q157 652 151 633L145 602C125 622 110 650 87 640L58 634H0Z',
    benen: [
      {
        knie: [115, 606], enkel: [100, 845],
        kuit: 'M86 613L113 578L142 590L149 646L157 704L150 776L140 838L119 860L60 846Z',
        schoen: 'M12 824L77 822Q96 822 114 848L127 837L148 829L154 944L130 981V1024H0Z',
      },
      {
        knie: [183, 608], enkel: [211, 851],
        kuit: 'M159 601L183 582L218 600Q235 634 236 647L243 665H264V820L240 861H169L166 760L158 705L155 650Z',
        schoen: 'M155 831L190 828Q212 825 229 848L238 836H279V1024H138L143 966L158 929Z',
      },
    ],
  },
  {
    naam: 'man', x: 768, kant: -1, slagen: 11,
    naad: 'M1291 644Q1305 641 1314 646L1348 599L1396 626L1418 588L1346 571Z',
    romp: 'M770 0H1536V631L1450 643Q1434 651 1424 645L1389 601L1371 651Q1368 657 1349 655L1316 604L1292 645L1255 661H770Z',
    benen: [
      {
        knie: [1421, 606], enkel: [1440, 845],
        kuit: 'M1391 600L1425 584L1446 617L1489 715V850L1430 862L1409 849L1377 709L1385 652Z',
        schoen: 'M1397 834L1413 840L1423 851Q1446 819 1465 822L1500 826L1536 1024H1401L1402 968L1384 930Z',
      },
      {
        knie: [1354, 610], enkel: [1322, 850],
        kuit: 'M1318 598L1350 579L1383 599L1375 650L1376 707L1364 815L1355 861L1290 858L1260 670L1291 645Z',
        schoen: 'M1250 831L1297 838L1305 849Q1327 823 1347 826L1389 834L1382 922L1405 986V1024H1250Z',
      },
    ],
  },
];

type Schommel = (q: number, mate: number) => void;

/** Knipt de tekening in lagen. Een vaste kniebeschermer valt over de kuit, de laars over de enkel. */
function maakBenen(houder: HTMLElement, { naam, x, kant, slagen, naad, romp, benen }: Figuur, index: number): Schommel {
  const id = (deel: string) => `duo-faq-${naam}-${deel}`;
  const img = houder.querySelector('img')!;
  const vlak = svg('svg', { class: 'lichaam', viewBox: `${x} 0 768 1024` }, houder);
  houder.insertBefore(vlak, houder.querySelector('.gezicht'));
  const defs = svg('defs', {}, vlak);
  const beeld = svg('image', { id: id('tekening'), width: 1536, height: 1024 }, defs);
  beeld.addEventListener('load', () => houder.classList.add('gereed'));
  beeld.setAttribute('href', img.currentSrc || img.src);

  const laag = (ouder: Element, deel: string, d: string) => {
    svg('path', { d, 'clip-rule': 'evenodd' }, svg('clipPath', { id: id(deel) }, defs));
    svg('use', { href: `#${id('tekening')}`, 'clip-path': `url(#${id(deel)})` }, ouder);
  };
  const draai = (groep: Element, hoek: number, [px, py]: Punt) => groep.setAttribute('transform', `rotate(${hoek.toFixed(3)} ${px} ${py})`);

  svg('path', { d: naad, fill: '#201e27', stroke: '#09080d', 'stroke-width': 2.7 }, vlak);
  const delen = benen.map((been, i) => {
    const onderbeen = svg('g', {}, vlak);
    laag(onderbeen, `kuit-${i}`, been.kuit);
    const voet = svg('g', {}, onderbeen);
    laag(voet, `voet-${i}`, been.schoen);
    return { been, onderbeen, voet };
  });
  laag(vlak, 'romp', romp);

  return (q, mate) => {
    // De kleine tempoverschillen lopen aan het eind van de lus terug naar de startwaarde.
    const maat = slagen * q + index * 2.7 + 0.39 * Math.sin(2 * q + index) + 0.13 * Math.sin(5 * q + index);
    const uitslag = 0.76 + 0.17 * Math.cos(3 * q + index * 2) + 0.07 * Math.sin(5 * q);
    delen.forEach(({ been, onderbeen, voet }, i) => {
      const fase = maat + i * (1.55 + 0.33 * Math.sin(3 * q + index)) + 0.09 * Math.sin(maat * 2);
      const kracht = uitslag * (i ? 0.94 : 1);
      draai(onderbeen, mate * kant * (2 + 10.5 * kracht * Math.sin(fase)), been.knie);
      draai(voet, mate * kant * 2.8 * kracht * Math.sin(fase - 1.42), been.enkel);
    });
  };
}

interface Oog {
  /** Oogwit */
  vorm: string;
  /** Huid rond het oog, waarbinnen het ooglid beweegt */
  rand: string;
  midden: Punt;
  pupil: Punt;
  hoek: number;
  straal: number;
}
const OGEN: Record<Naam, [Oog, Oog]> = {
  vrouw: [
    {
      vorm: 'M458 171 C457 158 467 151 478 155 C487 158 496 174 495 189 Q491 190 489 196 C475 206 459 189 458 171Z',
      rand: 'M447 169 L455 153 Q480 140 493 166 Q501 179 496 189 Q492 190 489 198 Q465 213 453 177 L447 178Z',
      midden: [475, 177], pupil: [483, 164], hoek: -26, straal: 20,
    },
    {
      vorm: 'M504 151 C506 130 525 129 535 143 C550 166 537 188 521 184 C510 182 501 164 504 151Z',
      rand: 'M501 151 C501 132 514 123 530 131 L542 120 540 137 552 130 552 143 545 145 Q555 185 526 187 Q502 184 501 151Z',
      midden: [524, 157], pupil: [528, 144], hoek: -22, straal: 20,
    },
  ],
  man: [
    {
      vorm: 'M987 152 C987 137 999 127 1010 132 C1024 137 1033 162 1022 173 C1011 184 988 175 987 152Z',
      rand: 'M983 144 Q989 132 1006 128 Q1025 127 1029 157 Q1030 178 1010 180 Q983 180 983 144Z',
      midden: [1007, 154], pupil: [1013, 142], hoek: -21, straal: 20,
    },
    {
      vorm: 'M1033 128 C1034 109 1051 110 1061 124 C1069 137 1069 154 1059 159 Q1053 156 1046 158 C1036 151 1031 138 1033 128Z',
      rand: 'M1030 132 C1027 95 1064 104 1069 135 Q1073 151 1059 161 Q1053 157 1045 160 Q1032 151 1030 132Z',
      midden: [1049, 136], pupil: [1049, 122], hoek: -23, straal: 17,
    },
  ],
};

type Gezicht = (dicht: number, omlaag: number) => void;

function maakGezicht(houder: HTMLElement, naam: Naam): Gezicht {
  const vrouw = naam === 'vrouw';
  const laag = houder.querySelector<SVGSVGElement>('.gezicht')!;
  const id = (deel: string) => `duo-faq-${naam}-${deel}`;
  laag.style.visibility = 'hidden';
  const defs = svg('defs', {}, laag);
  const wit = svg('radialGradient', { id: id('oogwit'), cx: 0.45, cy: 0.53, r: 0.57 }, defs);
  for (const [offset, kleur] of [[0, '#fff'], [0.8, '#faf9f9'], [1, '#e2dfde']] as const) svg('stop', { offset, 'stop-color': kleur }, wit);
  verloop(id('huid'), ['#ffb777', '#f6a263', '#ffbb81'], defs);

  const teken = OGEN[naam].map((oog, i): Gezicht => {
    const { midden: [x, y], pupil: [px, py], hoek, straal } = oog;
    const zijde = i ? 1 : -1;
    svg('path', { d: oog.vorm }, svg('clipPath', { id: id(`vorm-${i}`) }, defs));
    svg('path', { d: oog.rand }, svg('clipPath', { id: id(`lid-${i}`) }, defs));
    const bol = svg('g', { 'clip-path': `url(#${id(`vorm-${i}`)})` }, laag);
    svg('path', { d: oog.vorm, fill: `url(#${id('oogwit')})` }, bol);
    const pupil = svg('g', {}, bol);
    svg('ellipse', { rx: 6.7, ry: 10.1, fill: '#09060a' }, pupil);
    svg('circle', { r: 1.55, cx: -4.6, cy: -4, fill: '#fff' }, pupil);

    const plaats = `translate(${x} ${y}) rotate(${hoek})`;
    const masker = svg('g', { 'clip-path': `url(#${id(`lid-${i}`)})` }, laag);
    const deksel = svg('path', { transform: plaats, fill: `url(#${id('huid')})`, 'fill-rule': 'evenodd' }, masker);
    const lid = svg('g', { transform: plaats }, laag);
    const boven = svg('path', { fill: 'none', stroke: '#170c07', 'stroke-width': 3.7, 'stroke-linecap': 'round' }, lid);
    const onder = svg('path', { fill: 'none', stroke: '#291610', 'stroke-width': 1.4 }, lid);
    const wimper = vrouw ? svg('path', { fill: '#170c07', d: 'M-2 -2 Q7 -1 11 -9 Q10 -3 6 0 Q11 1 15 -4 Q11 4 -1 2Z' }, lid) : null;

    return (dicht, omlaag) => {
      const u = px + (x + (vrouw ? 5 : -5) - px) * omlaag;
      const v = py + (y + 8 - py) * omlaag;
      pupil.setAttribute('transform', `translate(${u} ${v}) rotate(${hoek})`);
      const knippert = dicht > 0.015;
      // 'inherit' en niet 'visible': de hele laag moet verborgen kunnen worden.
      masker.style.visibility = lid.style.visibility = knippert ? 'inherit' : 'hidden';
      if (!knippert) return;
      const r = straal - 2 * dicht;
      const z = 6 * dicht;
      const b = z - 25 * (1 - dicht) - 4 * dicht;
      const o = z + 25 * (1 - dicht) - 4 * dicht;
      const boog = (s: number, k: number) => {
        const zij = z + (k - z) * 0.6;
        return `C${[-s * r, zij, -s * r * 0.55, k, 0, k, s * r * 0.55, k, s * r, zij, s * r, z].join(' ')}`;
      };
      const lijn = `M${-r} ${z}${boog(1, b)}`;
      deksel.setAttribute('d', `M-46 -40H46V40H-46Z${dicht > 0.99 ? '' : `${lijn}${boog(-1, o)}Z`}`);
      boven.setAttribute('d', lijn);
      onder.setAttribute('d', `M${r} ${z}${boog(-1, o)}`);
      onder.setAttribute('opacity', String(1 - dicht));
      wimper?.setAttribute('transform', `translate(${zijde * (r - 1.6)} ${z + 0.3 * (b - z)}) scale(${zijde} 1)`);
    };
  });

  let zichtbaar = false;
  return (dicht, omlaag) => {
    const nu = dicht > 0.015 || omlaag > 0.005;
    if (nu || zichtbaar) teken.forEach((fn) => fn(dicht, omlaag));
    if (nu !== zichtbaar) laag.style.visibility = nu ? 'visible' : 'hidden';
    zichtbaar = nu;
  };
}

/** Begin van elke knipper in de lus, in milliseconden. */
const KNIPPERS: Record<Naam, number[]> = {
  vrouw: [1850, 6710, 10850, 15770, 21620],
  man: [3700, 8530, 14600, 19350],
};
function dichtOp(t: number, knippers: number[]): number {
  const begin = knippers.find((k) => t >= k && t < k + 224);
  return begin === undefined ? 0 : zacht((t - begin) / 90) * zacht((begin + 224 - t) / 110);
}
/** Kort naar de tekst kijken, dan rustig terug. */
const omlaagOp = (dt: number): number => zacht(dt / 170) * zacht((1740 - dt) / 340);

export function maakFaq(duo: HTMLElement): Speler {
  const houders = FIGUREN.map((f) => duo.querySelector<HTMLElement>(`.${f.naam}`)!);
  const benen = FIGUREN.map((f, i) => maakBenen(houders[i]!, f, i));
  const [vrouw, man] = FIGUREN.map((f, i) => maakGezicht(houders[i]!, f.naam)) as [Gezicht, Gezicht];
  let nu = 0;
  let reactie = -Infinity;

  duo.parentElement?.querySelectorAll('summary').forEach((summary) => {
    summary.addEventListener('click', () => {
      // Bij de klik staat de vraag nog dicht als hij opengaat.
      if (!(summary.parentElement as HTMLDetailsElement).open) reactie = nu;
    });
  });

  return {
    teken(ms, mate) {
      nu = ms;
      const t = ms % LUS;
      benen.forEach((fn) => fn((2 * Math.PI * t) / LUS, mate));
      vrouw(dichtOp(t, KNIPPERS.vrouw), omlaagOp(ms - reactie));
      man(dichtOp(t, KNIPPERS.man), omlaagOp(ms - reactie - 130));
    },
    stil() {
      nu = 0;
      reactie = -Infinity;
      benen.forEach((fn) => fn(0, 0));
      vrouw(0, 0);
      man(0, 0);
    },
  };
}
