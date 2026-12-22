/**
 * Beweging van het duo op de blauwe band (HomeHero): benen, ademhaling, knipperen en gloed.
 * Alle punten zijn pixels in de tekeningen duo-rand-man.webp (1024 × 1536) en
 * duo-rand-vrouw.webp (1536 × 1024). Bij een nieuwe tekening met een andere houding
 * kloppen de omtrekken en draaipunten niet meer.
 */
import { LUS, zacht, type Speler } from './klok';

type Pen = CanvasRenderingContext2D;
type Laag = (c: Pen) => void;
type Punt = [number, number];
type Knipper = [midden: number, tempo: number];

interface Figuur {
  breedte: number;
  hoogte: number;
  /** Extra ruimte boven en onder de tekening, zodat bewegende delen niet worden afgesneden. */
  marge: number;
  maak(laag: (vak: [number, number, number, number], omtrek: string) => Laag, bron: Laag): (c: Pen, t: number, mate: number) => void;
}

const RAD = Math.PI / 180;
const ROND = (2 * Math.PI) / (LUS / 1000);
const meng = (a: number, b: number, f: number): number => a + (b - a) * f;

function verloop(g: CanvasGradient, stops: [number, string][]): CanvasGradient {
  for (const [plek, kleur] of stops) g.addColorStop(plek, kleur);
  return g;
}

/** 0 = open, 1 = dicht. Sluiten gaat iets sneller dan openen. */
function knipper(t: number, momenten: Knipper[]): number {
  for (const [midden, tempo] of momenten) {
    const dt = (t - midden) / tempo;
    if (dt < -0.093 || dt >= 0.147) continue;
    if (dt < 0) return zacht(1 + dt / 0.093);
    return dt < 0.025 ? 1 : zacht(1 - (dt - 0.025) / 0.122);
  }
  return 0;
}

/** Uitademen duurt iets langer dan inademen. */
function adem(t: number, duur: number, fase: number): number {
  const x = (t / duur + fase) % 1;
  return x < 0.43 ? zacht(x / 0.43) : zacht((1 - x) / 0.57);
}

function gloed(c: Pen, t: number, start: number, x: number, y: number, straal: number, stops: [number, string][]): void {
  const a = (t - start + 24) % 12;
  if (a > 2.55) return;
  c.save();
  c.globalAlpha = Math.sin((Math.PI * a) / 2.55) ** 2;
  c.globalCompositeOperation = 'lighter';
  c.fillStyle = verloop(c.createRadialGradient(x, y, 4, x, y, straal), stops);
  c.fillRect(x - straal, y - straal, 2 * straal, 2 * straal);
  c.restore();
}

// ─── Hij: zit rechts, beide onderbenen schommelen ───────────────────────────

const OGEN_MAN = [
  { x: 500.2, y: 195.8, hoek: -1.6, rx: 25.5, ry: 35, kant: -1, vlak: 'M470 168 Q479 156 501 157 C530 156 534 203 524 221 Q516 223 513 231 C478 248 466 208 470 188 L468 181 Q468 174 470 168Z' },
  { x: 566.8, y: 195.8, hoek: 2.5, rx: 25.3, ry: 35, kant: 1, vlak: 'M542 221 C531 190 541 154 568 157 Q592 159 596 168 L598 171 Q601 177 598 186 C599 226 570 247 553 229 Q549 224 542 221Z' },
];
const KNIPPERS_MAN: Knipper[] = [[1.63, 1.05], [6.88, 1.13], [13.17, 1.04], [19.17, 0.98]];

function oogMan(c: Pen, bron: Laag, o: (typeof OGEN_MAN)[number], dicht: number): void {
  const { x, y, rx, ry, kant } = o;
  const vlak = new Path2D(o.vlak);
  c.save();
  c.fillStyle = verloop(c.createLinearGradient(x, y - ry - 4, x, y + ry + 4), [[0, '#ffbb83'], [0.28, '#fcb37b'], [0.7, '#ffbe82'], [1, '#ffb880']]);
  c.fill(vlak);
  c.fillStyle = verloop(c.createRadialGradient(x, y - 12, 0, x, y - 12, 28), [[0, '#c9612d50'], [1, '#d8672b00']]);
  c.fill(vlak);
  c.translate(x, y);
  c.rotate(o.hoek * RAD);
  c.scale(kant, 1);

  const halve = rx - 1.6 * dicht;
  const rand = 12.5 * dicht;
  const boven = meng(-ry + 1, -6, dicht);
  const onder = meng(ry, -6, dicht);
  // Twee halve bogen met gelijke raaklijnen, zodat er bij het sluiten geen streepje oogwit blijft.
  const lijn = (val: number): Path2D => {
    const k = meng(1, 0.53, dicht);
    const dx = meng(halve, halve * 0.83, dicht);
    const dy = meng(val * 0.56, val * 0.7, dicht);
    const p = new Path2D();
    p.moveTo(-halve, rand);
    p.bezierCurveTo(-dx, rand + dy, -halve * 0.55 * k, rand + val, 0, rand + val);
    p.bezierCurveTo(halve * 0.55 * k, rand + val, dx, rand + dy, halve, rand);
    return p;
  };
  const bovenlid = lijn(boven);
  if (dicht < 0.99) {
    c.save();
    const open = new Path2D(bovenlid);
    open.bezierCurveTo(halve, rand + onder * 0.56, halve * 0.55, rand + onder, 0, rand + onder);
    open.bezierCurveTo(-halve * 0.55, rand + onder, -halve, rand + onder * 0.56, -halve, rand);
    open.closePath();
    c.clip(open);
    c.scale(kant, 1);
    c.rotate(-o.hoek * RAD);
    c.translate(-x, -y);
    bron(c);
    c.restore();
  }
  c.lineCap = 'round';
  c.strokeStyle = '#281104';
  c.globalAlpha = 1 - dicht * dicht;
  c.lineWidth = 2.2;
  c.stroke(lijn(onder));
  c.globalAlpha = 1;
  c.strokeStyle = '#110806';
  c.lineWidth = 3.7;
  c.stroke(bovenlid);
  c.translate(halve - 3.5, rand + boven * 0.48);
  c.rotate(meng(-0.26, 0.26, dicht));
  c.fillStyle = '#100b0b';
  c.fill(new Path2D('M-2 -3 Q6 -1 12 -7 Q8 2 0 2Z'));
  c.restore();
}

interface Been { links: boolean; knie: Punt; enkel: Punt; scheen: Laag; laars: Laag }

function beenMan(c: Pen, t: number, mate: number, { links, knie: [kx, ky], enkel: [ex, ey], scheen, laars }: Been): void {
  const a = t * ROND;
  const fase = 13 * a + 0.34 * Math.sin(2 * a + 0.25) + 0.16 * Math.sin(5 * a) + (links ? 0 : 2.48);
  const kracht = mate * (0.72 + 0.21 * Math.cos(3 * a - 0.45) + 0.07 * Math.sin(a));
  const hoek = kracht * (Math.sin(fase) + 0.055 * Math.sin(2 * fase - 0.4));
  // Beweging rond een schuine as: het been wordt iets korter of langer in beeld.
  const rust = links ? -0.22 : -0.32;
  const diepte = rust + hoek * (links ? 0.29 : 0.25);
  const schaal = 1 + (Math.sin(diepte) - Math.sin(rust)) * 0.038;
  const buiging = Math.cos(diepte) / Math.cos(rust);
  const draai = (links ? 5 : -4.6) * hoek * RAD;
  const voet = (links ? 2.45 : -2.2) * kracht * Math.sin(fase - 0.65) * RAD;
  const dx = ex - kx;
  const dy = ey - ky;

  c.save();
  c.translate(kx, ky);
  c.rotate(draai);
  c.scale(schaal, schaal * buiging);
  c.translate(-kx, -ky);
  scheen(c);
  c.restore();

  // De laars volgt de enkel met een kleine vertraging.
  c.save();
  c.translate(
    kx + (dx * Math.cos(draai) - dy * buiging * Math.sin(draai)) * schaal,
    ky + (dx * Math.sin(draai) + dy * buiging * Math.cos(draai)) * schaal,
  );
  c.rotate(draai * 0.66 + voet);
  c.scale(schaal, schaal);
  c.translate(-ex, -ey);
  laars(c);
  c.restore();
}

const MAN: Figuur = {
  breedte: 1024,
  hoogte: 1536,
  marge: 24,
  maak(laag, bron) {
    const benen: Been[] = [
      {
        links: true, knie: [311, 931], enkel: [337, 1212],
        scheen: laag([151, 878, 325, 360], 'M260 946 Q306 884 357 932 L377 959 460 1042 459 1231 188 1231 184 1043Z'),
        laars: laag([160, 1160, 337, 326], 'M163 1201 L288 1201 Q298 1165 361 1172 L420 1196 490 1490 165 1490Z'),
      },
      {
        links: false, knie: [705, 983], enkel: [660, 1292],
        scheen: laag([517, 916, 334, 411], 'M652 991 Q674 933 754 978 L817 1092 827 1321 529 1321 538 1083Z'),
        laars: laag([504, 1240, 301, 296], 'M535 1282 L608 1282 Q638 1241 695 1267 L788 1297 790 1540 519 1540Z'),
      },
    ];
    const onder = laag([172, 738, 675, 337], 'M186 758 L383 758 385 748 Q515 813 642 747 L646 768 678 779 826 811 826 1047 761 1000 729 1051 687 1051 645 1000 597 980 420 955 365 944 334 987 290 990 249 938 186 922Z');
    const boven = laag([160, 0, 680, 815], 'M160 0 H840 V770 H642 Q525 837 388 771 L379 762 160 744Z');
    return (c, t, mate) => {
      for (const been of benen) beenMan(c, t, mate, been);
      onder(c);
      const lucht = mate * adem(t, 4.8, 0.06);
      c.translate(531 + 0.36 * lucht, 775 - 7.6 * lucht);
      c.rotate(RAD * 0.23 * lucht);
      c.translate(-531, -775);
      boven(c);
      const dicht = knipper(t, KNIPPERS_MAN);
      if (dicht > 0.022) for (const o of OGEN_MAN) oogMan(c, bron, o, dicht);
      gloed(c, t, 0.17, 535, 493, 106, [[0, 'rgba(63,118,255,.82)'], [0.46, 'rgba(41,88,255,.48)'], [0.72, 'rgba(21,46,213,.19)'], [1, 'rgba(16,30,188,0)']]);
    };
  },
};

// ─── Zij: ligt links op haar elleboog, één onderbeen hangt over de rand ─────

const OGEN_VROUW = [
  { x: 1236.7, y: 147.8, w: 19.2, h: 25.5, hoek: -11.8, kant: -1, vlak: 'M1210 143 L1219 128 Q1225 116 1239 119 C1252 121 1260 149 1257 165 Q1253 166 1249 171 C1231 188 1211 164 1212 145Z' },
  { x: 1288, y: 142.6, w: 21.5, h: 27.5, hoek: 7.8, kant: 1, vlak: 'M1264 152 C1260 122 1280 101 1301 117 L1313 106 1316 116 1321 119 1312 135 C1312 176 1274 184 1264 152Z' },
];
const KNIPPERS_VROUW: Knipper[] = [[3.48, 0.99], [8.65, 1.04], [12.52, 0.98], [17.31, 1.12], [21.98, 0.96]];

function oogVrouw(c: Pen, bron: Laag, o: (typeof OGEN_VROUW)[number], dicht: number): void {
  const { x, y, w, h, kant } = o;
  const vlak = new Path2D(o.vlak);
  c.save();
  if (kant < 0) {
    // De lange wimpers van dit oog vallen over een haarlok: teken die plek haar opnieuw.
    c.fillStyle = verloop(c.createLinearGradient(1204, 115, 1215, 145), [[0, '#a3441b'], [1, '#652008']]);
    c.fill(new Path2D('M1194 130 Q1198 127 1205 132 Q1200 126 1202 117 L1219 123 L1216 135 L1210 144 Q1199 143 1194 130Z'));
    c.strokeStyle = '#200a04';
    c.lineWidth = 2;
    c.stroke(new Path2D('M1222 116 Q1215 136 1204 145'));
  }
  c.fillStyle = verloop(c.createLinearGradient(x, y - 26, x, y + 29), [[0, '#ffb579'], [1, '#ffb67e']]);
  c.fill(vlak);
  c.fillStyle = verloop(c.createRadialGradient(x, y - 5, 0, x, y - 5, h), [[0, '#c45b1a69'], [1, '#f29a4a00']]);
  c.fill(vlak);
  c.translate(x, y);
  c.rotate(o.hoek * RAD);
  c.scale(kant, 1);

  const r = w - 1.6 * dicht;
  const rand = 9 * dicht;
  const boven = -(h - 1) * (1 - dicht) - 4.5 * dicht;
  const onder = h * (1 - dicht) - 4.5 * dicht;
  const z = r * (1 - 0.18 * dicht);
  const boog = (p: Path2D, val: number, terug: boolean): void => {
    const s = terug ? -1 : 1;
    p.bezierCurveTo(-s * z, rand + 0.55 * val, -s * r * 0.55, rand + val, 0, rand + val);
    p.bezierCurveTo(s * r * 0.55, rand + val, s * z, rand + 0.55 * val, s * r, rand);
  };
  const bovenlid = new Path2D();
  bovenlid.moveTo(-r, rand);
  boog(bovenlid, boven, false);
  if (dicht < 0.99) {
    const open = new Path2D(bovenlid);
    boog(open, onder, true);
    open.closePath();
    c.save();
    c.clip(open);
    c.scale(kant, 1);
    c.rotate(-o.hoek * RAD);
    c.translate(-x, -y);
    bron(c);
    c.restore();
    const onderlid = new Path2D();
    onderlid.moveTo(r, rand);
    boog(onderlid, onder, true);
    c.lineWidth = 1.6;
    c.strokeStyle = '#2d1004';
    c.globalAlpha = 1 - dicht * dicht;
    c.stroke(onderlid);
    c.globalAlpha = 1;
  }
  c.strokeStyle = '#130802';
  c.lineWidth = 3.8;
  c.lineCap = 'round';
  c.stroke(bovenlid);
  c.translate(r - 2.7, rand + boven * 0.46);
  c.rotate(-0.16 + 0.42 * dicht);
  c.fillStyle = '#130802';
  c.fill(new Path2D('M-2 -3 Q6 -2 10 -12 Q9 -4 5 -1 Q10 -1 15 -6 Q11 3 2 3 L0 2Z'));
  c.restore();
}

function beenVrouw(c: Pen, t: number, mate: number, scheen: Laag, laars: Laag): void {
  const fase = t * ROND;
  const slag = 11 * fase + 1.23 + 0.46 * Math.sin(2 * fase - 0.7) + 0.19 * Math.sin(3 * fase + 0.8);
  const kracht = mate * (0.74 + 0.17 * Math.sin(3 * fase + 0.65) + 0.09 * Math.cos(2 * fase + 0.45));
  const pendel = kracht * (Math.sin(slag) + 0.042 * Math.sin(2 * slag - 0.32));
  const hoek = (1.2 * mate + 6.65 * pendel) * RAD;
  const diep = Math.cos(0.12 * pendel);
  const [kx, ky]: Punt = [766, 568];
  const [ex, ey]: Punt = [759, 842];
  const dx = ex - kx;
  const dy = (ey - ky) * diep;

  c.save();
  c.translate(kx, ky);
  c.rotate(hoek);
  c.scale(1, diep);
  c.translate(-kx, -ky);
  scheen(c);
  c.restore();

  c.save();
  c.translate(kx + dx * Math.cos(hoek) - dy * Math.sin(hoek), ky + dx * Math.sin(hoek) + dy * Math.cos(hoek));
  c.rotate(hoek * 0.64 + RAD * 2.85 * kracht * Math.sin(slag - 0.64));
  c.translate(-ex, -ey);
  laars(c);
  c.restore();
}

const VROUW: Figuur = {
  breedte: 1536,
  hoogte: 1024,
  marge: 16,
  maak(laag, bron) {
    const scheen = laag([695, 535, 159, 335], 'M727 597 L740 557 773 544 796 561 821 615 849 779 827 854 706 848Z');
    const laars = laag([627, 810, 232, 214], 'M642 834 L724 831 Q724 810 749 819 L789 829 832 836 854 1024 627 1024Z');
    const benen = laag([105, 347, 1062, 280], 'M106 351 L941 351 970 414 994 423 Q1029 437 1080 431 L1109 471 1123 514 1114 590 814 571 800 570 795 564 Q778 592 749 608 Q730 615 725 599 L694 592 105 580Z');
    const romp = laag([881, 0, 605, 571], 'M891 0 H1482 V570 H1121 L1105 532 C1085 479 996 481 961 479 L938 434 959 406 943 381 901 355Z');
    return (c, t, mate) => {
      beenVrouw(c, t, mate, scheen, laars);
      benen(c);
      // De romp kantelt bij het inademen om de steunelleboog.
      c.translate(1369, 550);
      c.rotate(0.57 * RAD * mate * adem(t, 4, 0.54));
      c.translate(-1369, -550);
      romp(c);
      const dicht = knipper(t, KNIPPERS_VROUW);
      if (dicht > 0.02) for (const o of OGEN_VROUW) oogVrouw(c, bron, o, dicht);
      gloed(c, t, 5.05, 1213, 330, 72, [[0, '#4179ffcc'], [0.47, '#245aff71'], [1, '#1430bc00']]);
    };
  },
};

// ─── Canvas over de stilstaande tekening ────────────────────────────────────

function maakPen(breedte: number, hoogte: number): Pen {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(breedte);
  canvas.height = Math.ceil(hoogte);
  const pen = canvas.getContext('2d');
  if (!pen) throw new Error('Canvas niet beschikbaar');
  pen.imageSmoothingQuality = 'high';
  return pen;
}

function maakFiguur(zit: HTMLElement, figuur: Figuur): Speler {
  const beeld = zit.querySelector('img')!;
  const { breedte, hoogte, marge } = figuur;
  let schaal = 0;
  let pen: Pen | null = null;
  let teken: ReturnType<Figuur['maak']> | null = null;

  /**
   * Iets groter tekenen dan het scherm nodig heeft: dat houdt de dunne contouren rustig.
   * Niet afleiden uit naturalWidth: bij een srcset is dat de getoonde maat, niet de breedte van het bestand.
   */
  const gewenst = (): number => Math.min(breedte, zit.offsetWidth * devicePixelRatio * 1.5) / breedte;

  function bouw(): void {
    const k = gewenst();
    if (!k) return;
    schaal = k;
    pen?.canvas.remove();
    pen = maakPen(breedte * k, (hoogte + 2 * marge) * k);
    const bron: Laag = (c) => c.drawImage(beeld, 0, 0, breedte, hoogte);
    teken = figuur.maak(([x, y, w, h], omtrek) => {
      const px = Math.floor(x * k);
      const py = Math.floor(y * k);
      const deel = maakPen(w * k + 1, h * k + 1);
      deel.setTransform(k, 0, 0, k, -px, -py);
      deel.clip(new Path2D(omtrek));
      bron(deel);
      return (c) => c.drawImage(deel.canvas, px / k, py / k, deel.canvas.width / k, deel.canvas.height / k);
    }, bron);
    zit.append(pen.canvas);
  }

  bouw();
  // Alleen opnieuw opbouwen als het scherm duidelijk van maat verandert.
  new ResizeObserver(() => {
    const k = gewenst();
    if (k > schaal * 1.25 || k < schaal * 0.6) bouw();
  }).observe(zit);

  return {
    teken(ms, mate) {
      if (!pen || !teken) return;
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height);
      pen.setTransform(schaal, 0, 0, schaal, 0, marge * schaal);
      teken(pen, (ms % LUS) / 1000, mate);
      zit.classList.add('tekent');
    },
    stil() {
      zit.classList.remove('tekent');
    },
  };
}

export async function maakRand(duo: HTMLElement): Promise<Speler> {
  const heer = duo.querySelector<HTMLElement>('.heer')!;
  const dame = duo.querySelector<HTMLElement>('.dame')!;
  await Promise.all([heer, dame].map((z) => z.querySelector('img')!.decode()));
  const spelers = [maakFiguur(heer, MAN), maakFiguur(dame, VROUW)];
  return {
    teken: (ms, mate) => spelers.forEach((s) => s.teken(ms, mate)),
    stil: () => spelers.forEach((s) => s.stil()),
  };
}
