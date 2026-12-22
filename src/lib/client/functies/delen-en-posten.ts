import { beeld, NIEUWE_REVIEWS, planning, post, POST_REVIEWS, site, SITE_REVIEWS, siteStijl, SOORTEN, type Post, type Ritme, type SiteReview, type Widget } from '@/lib/functies/delen';
import { opsom, PLATFORM, type Platform } from '@/lib/functies/html';
import { el, herstart, knop, knopVan, podium, tekstvak, uitklapper, volg, type Module, type Podium } from './kern';

/** Voorbeeld van de website met de widget erin; de pijlen van de slider werken. */
function voorbeeldSite(root: HTMLElement, widget: () => Widget) {
  let lijst: SiteReview[] = SITE_REVIEWS;
  let i = 0;
  const toon = (nieuw = false) => {
    const w = { ...widget(), nieuw, i };
    for (const [k, v] of Object.entries(siteStijl(w))) root.style.setProperty(k, v);
    // Stond de focus op een pijl van de slider, dan blijft hij daar.
    const pijl = root.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.stap : undefined;
    root.innerHTML = site(w, lijst);
    if (pijl) root.querySelector<HTMLElement>(`[data-stap="${pijl}"]`)?.focus({ preventScroll: true });
  };
  root.addEventListener('click', (e) => {
    const stap = knopVan(e)?.dataset.stap;
    if (!stap) return;
    i = (i + Number(stap) + lijst.length) % lijst.length;
    toon();
    root.querySelector<HTMLElement>(`[data-stap="${stap}"]`)!.focus({ preventScroll: true });
  });
  return {
    toon,
    eerste() { i = 0; toon(); },
    leeg() { lijst = SITE_REVIEWS; i = 0; toon(); },
    erbij(r: SiteReview) { lijst = [r, ...lijst]; i = 0; toon(true); },
  };
}

/* ---------- op je website ---------- */
function website(a: Podium) {
  const s = voorbeeldSite(a.q('.site'), () => a.kies as unknown as Widget);
  return {
    begin() {
      a.woord('nieuwe review vanzelf op je site', 'nieuwe reviews vanzelf op je site');
      a.pil(false);
      a.sub('Voorbeeld');
      s.leeg();
      a.zeg('rust', 'Welke past bij jouw site?');
    },
    wijzig(k: string) {
      s.eerste();
      a.zeg('wijst', k === 'vorm'
        ? { slider: 'Eén review tegelijk. Rustig en groot.', raster: 'Veel reviews in één keer.', badge: 'Klein, maar je score valt op.' }[a.kies.vorm as Widget['vorm']]
        : 'In de kleur van je zaak.');
    },
    async loop(b: { wacht(ms: number): Promise<void> }) {
      a.pil(true);
      a.sub('Staat live');
      a.zeg('klaar', 'Hij staat erop. Nu hoef je niets meer te doen.');
      await b.wacht(1900);
      for (const r of NIEUWE_REVIEWS) {
        s.erbij(r);
        a.sub(r.dag);
        a.tel();
        a.zetje();
        a.zeg('wijst', r.s < 4 ? 'Ook deze. Zo blijft het eerlijk.' : 'Nieuwe review. Staat er al bij.');
        await b.wacht(2300);
      }
      a.zeg('klaar', 'Je website is weer helemaal bij.');
    },
  };
}
function eigenWidget(a: Podium) {
  const s = voorbeeldSite(a.q('.site'), () => ({ vorm: 'slider', kleur: 'groen', ...a.kies, ...a.schakel }) as Widget);
  const { schakel } = a;
  return {
    begin() {
      s.toon();
      a.zeg('rust', 'Draai maar aan de knoppen. Ik pas het direct aan.');
    },
    wijzig(k: string) {
      s.toon();
      a.zeg(k === 'letter' || k === 'hoek' ? 'klaar' : 'wacht', {
        letter: 'Een ander lettertype. Staat goed!',
        hoek: a.kies.hoek === 'rond' ? 'Zacht en rond.' : 'Strak en recht.',
        naam: schakel.naam ? 'Met de naam erbij.' : 'Zonder naam. Kan ook.',
        datum: schakel.datum ? 'De datum staat erbij.' : 'Zonder datum.',
        bron: schakel.bron ? 'Zo ziet iedereen waar de review vandaan komt.' : 'Zonder logo ziet niemand waar hij vandaan komt.',
      }[k]!);
    },
  };
}

/* ---------- op je socials ---------- */
function socials(a: Podium) {
  const vlak = a.q('.beeld'), kiezer = a.q('.kiezer');
  const kanalen: Platform[] = ['instagram', 'facebook', 'google'];
  let nu = POST_REVIEWS[0];
  let gedeeld = new Set<number>();
  const waar = () => opsom(kanalen.filter((k) => a.schakel[k]).map((k) => PLATFORM[k]));
  const toon = (beweeg = false) => {
    vlak.className = `beeld ${a.kies.stijl}${a.kies.maat === 'staand' ? ' staand' : ''}`;
    vlak.innerHTML = beeld(nu);
    if (beweeg) herstart(vlak, 'in');
  };
  const toonKiezer = () => {
    kiezer.innerHTML = POST_REVIEWS.map((r, x) => `<button type="button" data-x="${x}" aria-pressed="${r === nu && gedeeld.has(x)}"><b>${r.n}</b><span>${r.r}</span><em>${gedeeld.has(x) ? 'Gedeeld' : 'Deel deze'}</em></button>`).join('');
  };
  kiezer.addEventListener('click', (e) => {
    const b = knopVan(e);
    if (!b) return;
    const x = Number(b.dataset.x);
    const eerste = !gedeeld.has(x);
    nu = POST_REVIEWS[x];
    gedeeld.add(x);
    toon(true);
    toonKiezer();
    (kiezer.children[x] as HTMLElement).focus({ preventScroll: true });
    a.volgHeld();
    if (eerste) { a.tel(); a.zetje(); }
    a.sub(`Gedeeld op ${waar()}`);
    a.zeg('klaar', gedeeld.size === 3 ? 'Drie reviews gedeeld. Ziet er goed uit.' : `Mooi! Staat op ${waar()}.`);
  });
  return {
    minstens: kanalen,
    nee: ['rust', 'Kies er minstens één.'] as [string, string],
    begin() {
      a.woord('review gedeeld', 'reviews gedeeld');
      gedeeld = new Set();
      nu = POST_REVIEWS[0];
      kiezer.hidden = true;
      a.sub('Voorbeeld');
      toon();
      a.zeg('rust', 'Kies je stijl. Ik maak het beeld.');
    },
    wijzig(k: string) {
      toon(k === 'stijl');
      if (k === 'stijl') a.zeg('klaar', { licht: 'Licht en fris.', blauw: 'Blauw valt lekker op.', donker: 'Donker. Heel sfeervol.' }[a.kies.stijl]!);
      else if (k === 'maat') a.zeg('wijst', a.kies.maat === 'staand' ? 'Staand. Fijn op een telefoon.' : 'Vierkant. Past bijna overal.');
      else a.zeg('wijst', a.schakel[k] ? `Ook op ${PLATFORM[k as Platform]}.` : `Niet op ${PLATFORM[k as Platform]}. Prima.`);
    },
    async loop() {
      kiezer.hidden = false;
      toonKiezer();
      a.sub('Kies een review');
      a.zeg('wijst', 'Welke review wil je delen? Klik er maar een aan.');
    },
  };
}

/* ---------- posts op Google ---------- */
function posts(a: Podium) {
  const vlak = a.q('.posts');
  const plan = () => planning(SOORTEN.filter((k) => a.schakel[k]), a.kies.vaak as Ritme);
  const periode = () => (a.kies.vaak === 'maand' ? 'maand' : 'week');
  const kaart = (p: Post, cls = '') => {
    const i = el('article', `gpost ${cls}`);
    i.innerHTML = post(p);
    i.querySelector('.ptekst')!.textContent = p.t;
    return i;
  };
  const toon = () => vlak.replaceChildren(...plan().map((p) => kaart(p)));
  const voluit = (d: string) => d.replace('di', 'dinsdag').replace('do', 'donderdag').replace('za', 'zaterdag').replace('jan', 'januari');
  return {
    minstens: SOORTEN,
    nee: ['wacht', 'Kies minstens één onderwerp.'] as [string, string],
    begin() {
      a.woord('post op Google gezet', 'posts op Google gezet');
      a.jij('Nog niets');
      a.pil(false);
      a.sub('Zo ziet een post eruit');
      toon();
      a.zeg('rust', 'Waar mag ik over schrijven?');
    },
    wijzig(k: string) {
      toon();
      a.zeg('rust', k === 'vaak'
        ? { drie: 'Drie keer per week. Dan staat er steeds iets nieuws.', week: 'Elke week één. Mooi ritme.', maand: 'Elke maand één. Rustig aan.' }[a.kies.vaak]!
        : a.schakel[k] ? { nieuws: 'Nieuws van je zaak. Dat leest lekker weg.', actie: 'Aanbiedingen, met de datum erbij.', event: 'Evenementen, met dag en tijd.' }[k]! : 'Goed. Die sla ik over.');
    },
    async loop(b: { wacht(ms: number): Promise<void>; geldig(): boolean }) {
      const lijst = plan();
      a.pil(true);
      a.sub('De voorstellen staan klaar');
      vlak.replaceChildren(el('p', 'wachtend', 'AI schrijft je posts.'));
      a.zeg('klaar', 'Ik ga schrijven. Met wat jij over je zaak vertelde.');
      await b.wacht(1900);

      const doos = el('div', 'item akkoord in');
      const kaarten = lijst.map((p) => kaart(p));
      const acties = el('div', 'acties');
      doos.append(el('p', 'vraag', lijst.length > 1 ? `In je mail: ${lijst.length} posts voor deze week` : `In je mail: je post voor deze ${periode()}`), ...kaarten, acties);
      vlak.replaceChildren(doos);
      a.zeg('wacht', 'Kijk jij even mee? Zonder jou gaat er niets online.');
      volg(doos, 'nearest');
      await new Promise<void>((klaar) => {
        const aanpassen = knop('Aanpassen', 'rand', () => {
          kaarten.forEach((i, x) => i.querySelector('.ptekst')!.replaceWith(tekstvak(lijst[x].t, `Pas de post van ${lijst[x].d} aan`, 300)));
          aanpassen.remove();
          kaarten[0].querySelector('textarea')!.focus({ preventScroll: true });
          a.zeg('rust', 'Ga je gang. Jij weet het het best.');
        });
        acties.append(knop(lijst.length > 1 ? 'Alles goedkeuren' : 'Goedkeuren', 'vol', () => {
          kaarten.forEach((i, x) => { lijst[x].t = i.querySelector('textarea')?.value.trim() || lijst[x].t; });
          klaar();
        }), aanpassen);
      });

      await b.wacht(0);
      a.jij('Eén keer goedkeuren');
      a.zetje();
      a.sub('Op je Google-pagina');
      vlak.replaceChildren();
      a.q('.terug').focus({ preventScroll: true });
      a.volgHeld();
      a.zeg('klaar', 'Akkoord! Ik plaats ze op het goede moment.');
      await b.wacht(1300);
      for (const p of lijst) {
        const i = kaart(p, 'in');
        i.append(el('span', 'gezet', 'Op Google'));
        vlak.prepend(i);
        a.tel();
        a.zeg('rust', `Geplaatst op ${voluit(p.d)}.`);
        await b.wacht(1500);
      }
      a.zeg('klaar', `Volgende ${periode()} staan er weer voorstellen in je mail.`);
    },
  };
}

const start: Module = (sectie) => {
  const q = (s: string) => sectie.querySelector<HTMLElement>(s)!;
  uitklapper(q('#widgets'));
  podium(q('#widgets .zelf .podium'), eigenWidget);
  const herstel = [podium(q('#widgets > .podium'), website), podium(q('#reviews-delen .podium'), socials), podium(q('#google-posts .podium'), posts)];
  return () => herstel.forEach((h) => h());
};
export default start;
