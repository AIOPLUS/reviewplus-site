/**
 * Gedeelde werking van de functies op /features: links instellen, aanzetten en toekijken.
 * Wat een bezoeker typt, gaat alleen met textContent op het scherm en wordt nergens opgeslagen, gemeten of verstuurd.
 */
import { track } from '../analytics';
import { sterren } from '@/lib/functies/html';

/** Een functiemodule zet alles klaar in de sectie en geeft een functie terug die hem weer in de beginstand zet. */
export type Module = (sectie: HTMLElement) => () => void;

export const stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gedrag: ScrollBehavior = stil ? 'auto' : 'smooth';
export const pauze = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', tekst?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (tekst !== undefined) e.textContent = tekst;
  return e;
}
export function knop(tekst: string, soort: 'vol' | 'rand' | 'licht', klik: () => void): HTMLButtonElement {
  const b = el('button', `btn ${{ vol: 'btn-primary', rand: 'btn-primary rand', licht: 'btn-soft nogeens' }[soort]}`, tekst);
  b.type = 'button';
  b.addEventListener('click', klik);
  return b;
}
export function tekstvak(tekst: string, label: string, max: number): HTMLTextAreaElement {
  const t = el('textarea');
  t.value = tekst;
  t.maxLength = max;
  t.setAttribute('aria-label', label);
  return t;
}
/** Speelt een korte animatie opnieuw af. */
export function herstart(e: Element, cls: string) {
  e.classList.remove(cls);
  void (e as HTMLElement).offsetWidth;
  e.classList.add(cls);
}
export const kiesKnop = (knoppen: Iterable<Element>, gekozen: (b: HTMLElement) => boolean) => {
  for (const b of knoppen) b.setAttribute('aria-pressed', String(gekozen(b as HTMLElement)));
};
export const knopVan = (e: Event) => (e.target as Element).closest('button');

/** Houdt op kleinere schermen in beeld waar het gebeurt. */
export function volg(e: Element, blok: 'start' | 'nearest') {
  if (innerWidth >= (blok === 'nearest' ? 1200 : 810)) return;
  setTimeout(() => {
    const y = scrollY;
    e.scrollIntoView({ behavior: gedrag, block: blok });
    // Sommige browsers slaan vloeiend scrollen over als de pagina net verandert.
    setTimeout(() => { if (Math.abs(scrollY - y) < 4) e.scrollIntoView({ behavior: 'auto', block: blok }); }, 500);
  }, 60);
}

/** De superheld met zijn tekstballon. */
export function gids(held: HTMLElement) {
  const ballon = held.querySelector<HTMLElement>('.ballon')!;
  const houdingen = [...held.querySelectorAll('img')];
  let nu = '';
  /** Wisselt pas als de tekening binnen is; tot die tijd blijft de vorige staan. */
  const toon = (houding: string) => {
    nu = houding;
    const nieuw = houdingen.find((i) => i.dataset.h === houding);
    if (!nieuw) return;
    const wissel = () => { if (nu === houding) houdingen.forEach((i) => i.classList.toggle('zien', i === nieuw)); };
    nieuw.loading = 'eager';
    if (nieuw.complete && nieuw.naturalWidth) wissel();
    else nieuw.addEventListener('load', wissel, { once: true });
  };
  // De andere houdingen alvast ophalen zodra de held in de buurt van het scherm komt.
  new IntersectionObserver((gezien, kijker) => {
    if (!gezien.some((g) => g.isIntersecting)) return;
    kijker.disconnect();
    houdingen.forEach((i) => { i.loading = 'eager'; });
  }, { rootMargin: '600px' }).observe(held);
  return {
    held,
    zeg(houding: string, tekst: string) {
      toon(houding);
      if (ballon.textContent === tekst) return;
      ballon.textContent = tekst;
      herstart(ballon, 'pop');
    },
    zetje() {
      held.classList.add('zet');
      setTimeout(() => held.classList.remove('zet'), 380);
    },
  };
}

/** Review als kaartje in een lijst. */
export function reviewKaart(r: { n: string; s: number; tijd: string; r: string }) {
  const kaart = el('article', 'item in');
  const wie = el('div', 'wie');
  const rond = el('span', 'rond', r.n[0]);
  const naam = el('div');
  naam.append(el('b', '', r.n), el('span', 'tijd', r.tijd));
  naam.insertAdjacentHTML('beforeend', sterren(r.s));
  naam.append(el('span', 'weg-lezen', `${r.s} van de 5 sterren`));
  const status = el('span', 'klaar');
  status.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span></span>';
  wie.append(rond, naam, status);
  const vouw = el('div', 'vouw');
  const body = el('div');
  body.append(el('p', '', r.r));
  vouw.append(body);
  kaart.append(wie, vouw);
  return {
    kaart, body, rond, status,
    get af() { return kaart.classList.contains('af'); },
    zet(tekst: string) {
      status.lastElementChild!.textContent = tekst;
      kaart.classList.add('af');
    },
  };
}

/** Wordt gegooid als de bezoeker intussen iets anders doet; dan stopt de voorstelling vanzelf. */
class Gestopt extends Error {}

/** Teller die een lopende voorstelling ongeldig maakt zodra er een nieuwe begint. */
export function beurten() {
  let nu = 0;
  return {
    stop: () => void nu++,
    nieuw() {
      const mijn = ++nu;
      const check = () => { if (mijn !== nu) throw new Gestopt(); };
      return {
        geldig: () => mijn === nu,
        async wacht(ms: number) { await pauze(ms); check(); },
        /** Typt een tekst uit, letter voor letter (of in één keer bij minder beweging). */
        async typ(doel: HTMLElement, tekst: string) {
          if (!stil) {
            doel.classList.add('typt');
            for (let i = 0; i <= tekst.length; i += 3) {
              check();
              doel.textContent = tekst.slice(0, i);
              await pauze(24);
            }
            doel.classList.remove('typt');
          }
          check();
          doel.textContent = tekst;
        },
      };
    },
    /** Voert een voorstelling uit; onderbreken is geen fout. */
    async speel(werk: () => Promise<void>) {
      try { await werk(); } catch (e) { if (!(e instanceof Gestopt)) throw e; }
    },
  };
}
export type Beurt = ReturnType<ReturnType<typeof beurten>['nieuw']>;

export type Podium = ReturnType<typeof maakPodium>;
function maakPodium(root: HTMLElement) {
  const q = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const g = gids(q('.held'));
  let n = 0;
  let woord: [string, string] = ['', ''];
  const a = {
    root, q,
    qa: <T extends HTMLElement = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)],
    /** Gekozen waarde per keuze. */
    kies: {} as Record<string, string>,
    /** Stand per schakelaar. */
    schakel: {} as Record<string, boolean>,
    zeg: g.zeg, zetje: g.zetje,
    bezig: () => Boolean(q('.stand')) && !q('.stand').hidden,
    /** Woorden onder de grote teller: enkelvoud en meervoud. */
    woord(een: string, meer: string) { woord = [een, meer]; a.toonWoord(); },
    toonWoord() { const t = q('.tellertekst'); if (t) t.textContent = n === 1 ? woord[0] : woord[1]; },
    tel(op = 1) {
      n += op;
      q('.groot').textContent = String(n);
      herstart(q('.groot'), 'tik');
      a.toonWoord();
    },
    aantal: () => n,
    nul() { n = 0; q('.groot').textContent = '0'; a.toonWoord(); },
    jij(t: string) { q('.jij b').textContent = t; },
    sub(t: string) { q('.schermkop .sub').textContent = t; },
    pil(aan: boolean) {
      const p = q('.pil');
      if (!p) return;
      p.textContent = aan ? 'Aan' : 'Uit';
      p.classList.toggle('aan', aan);
    },
    volgHeld() { volg(g.held, 'start'); },
  };
  return a;
}

export interface Opzet {
  /** Van deze schakelaars moet er altijd één aan blijven; `nee` is wat de held dan zegt. */
  minstens?: string[];
  nee?: [houding: string, tekst: string];
  /** Beginstand; `opnieuw` = de bezoeker klikte op "Instellingen aanpassen". */
  begin(opnieuw: boolean): void;
  wijzig(k: string): void;
  /** Wat er gebeurt na het aanzetten. */
  loop?(b: Beurt): Promise<void>;
}

/** Zet een podium aan het werk en geeft de functie terug die hem in de beginstand zet. */
export function podium(root: HTMLElement, opzet: (a: Podium) => Opzet): () => void {
  const a = maakPodium(root);
  const beurt = beurten();
  const o = opzet(a);

  const naarBegin = (opnieuw: boolean) => {
    beurt.stop();
    if (a.bezig()) { a.q('.stand').hidden = true; a.q('.instellen').hidden = false; }
    o.begin(opnieuw);
  };

  a.qa('.schakel').forEach((b) => {
    const k = b.dataset.k!;
    a.schakel[k] = b.getAttribute('aria-checked') === 'true';
    b.addEventListener('click', () => {
      if (a.schakel[k] && o.minstens?.includes(k) && o.minstens.filter((x) => a.schakel[x]).length === 1) return a.zeg(...o.nee!);
      a.schakel[k] = !a.schakel[k];
      b.setAttribute('aria-checked', String(a.schakel[k]));
      o.wijzig(k);
    });
  });
  a.qa('.instellen .stijl, .kleuren').forEach((groep) => {
    const k = groep.dataset.k!;
    a.kies[k] = groep.querySelector<HTMLElement>('[aria-pressed="true"]')!.dataset.v!;
    groep.addEventListener('click', (e) => {
      const v = knopVan(e)?.dataset.v;
      if (!v) return;
      a.kies[k] = v;
      kiesKnop(groep.children, (b) => b.dataset.v === v);
      o.wijzig(k);
    });
  });
  a.q('.aan')?.addEventListener('click', () => {
    const functie = root.closest('.functie')!.id;
    const deel = root.closest('.deel')?.id;
    track('functie_gestart', deel ? { functie, deel } : { functie });
    const b = beurt.nieuw();
    a.nul();
    a.q('.instellen').hidden = true;
    a.q('.stand').hidden = false;
    a.volgHeld();
    a.q('.terug').focus({ preventScroll: true });
    void beurt.speel(() => o.loop!(b));
  });
  a.q('.terug')?.addEventListener('click', () => {
    naarBegin(true);
    volg(a.q('.links'), 'start');
    a.q('.aan').focus({ preventScroll: true });
  });

  o.begin(false);
  return () => { if (a.bezig() || !a.q('.stand')) naarBegin(false); };
}

/** De uitklapper "Toch liever zelf meer regie?". */
export function uitklapper(root: HTMLElement) {
  const meer = root.querySelector<HTMLElement>('.meer')!;
  const b = meer.querySelector<HTMLElement>('.meerknop')!;
  const zelf = root.querySelector<HTMLElement>('.zelf')!;
  b.addEventListener('click', () => {
    const open = zelf.classList.toggle('open');
    meer.classList.toggle('open', open);
    b.setAttribute('aria-expanded', String(open));
    b.textContent = open ? 'Inklappen' : 'Laat zien hoe dat werkt';
    b.classList.toggle('btn-primary', !open);
    b.classList.toggle('btn-soft', open);
    if (open) setTimeout(() => zelf.scrollIntoView({ behavior: gedrag, block: innerWidth < 810 ? 'start' : 'nearest' }), 60);
  });
}
