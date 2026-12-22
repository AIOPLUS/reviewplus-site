import { ALLE, filterKnoppen, koppelLijst, metLogin, platformLijst, REVIEWS } from '@/lib/functies/dashboard';
import { logo, PLATFORM, type Platform } from '@/lib/functies/html';
import { kiesKnop, knopVan, podium, reviewKaart, type Module } from './kern';

const start: Module = (sectie) =>
  podium(sectie.querySelector('.podium')!, (a) => {
    const los = a.q('.los'), vak = a.q('.lijstvak'), filters = a.q('.filters'), stroom = a.q('.stroom');
    let filter = 'alles';
    let open: Platform = 'google';
    let items: { r: (typeof REVIEWS)[number]; kaart: HTMLElement }[] = [];
    const mee = () => ALLE.filter((p) => a.schakel[p]);

    const pasToe = () => {
      for (const { r, kaart } of items) {
        kaart.hidden = !(filter === 'alles' || filter === r.p || (filter === 'nog' && r.nog));
        kaart.classList.toggle('dicht', filter !== 'nog');
      }
      kiesKnop(filters.children, (b) => b.dataset.f === filter);
      const nog = items.filter((x) => x.r.nog).length;
      const b = filters.querySelector('[data-f="nog"]');
      if (b) b.textContent = `Nog beantwoorden${nog ? ` (${nog})` : ''}`;
    };
    const toonLijst = () => {
      if (!a.schakel[open]) open = mee()[0];
      los.innerHTML = platformLijst(mee(), open);
    };

    filters.addEventListener('click', (e) => {
      const f = knopVan(e)?.dataset.f;
      if (!f) return;
      filter = f;
      pasToe();
      if (f === 'nog') a.zeg('wacht', items.some((x) => x.r.nog) ? 'Deze wachten nog op een antwoord.' : 'Niets meer te doen. Lekker.');
      else a.zeg('rust', f === 'alles' ? 'Alles weer bij elkaar.' : `Alleen ${PLATFORM[f as Platform]}. Zo filter je.`);
    });
    los.addEventListener('click', (e) => {
      const p = (e.target as Element).closest<HTMLElement>('.bron')?.dataset.p as Platform | undefined;
      if (!p || a.bezig() || !a.schakel[p]) return;
      open = p;
      toonLijst();
      los.querySelector<HTMLElement>(`[data-p="${p}"] button`)!.focus({ preventScroll: true });
      a.zeg('wacht', `${PLATFORM[p]}: ${metLogin(p) ? 'één keer inloggen' : 'link plakken'} en je bent klaar.`);
    });

    return {
      minstens: ALLE,
      nee: ['wacht', 'Eén platform heb je wel nodig.'],
      begin() {
        a.woord('review op één plek', 'reviews op één plek');
        a.pil(false);
        a.sub('Klik op een platform');
        filter = 'alles';
        items = [];
        los.hidden = false;
        vak.hidden = true;
        toonLijst();
        a.zeg('rust', 'Zeg maar waar je reviews krijgt. Ik haal ze op.');
      },
      wijzig(k) {
        if (k === 'mail') return a.zeg('rust', a.schakel.mail ? 'Dan weet je het als er iets binnenkomt.' : 'Geen mail. Je vindt alles in je dashboard.');
        const p = k as Platform;
        if (a.schakel[p]) open = p;
        toonLijst();
        a.zeg('rust', a.schakel[p] ? `${PLATFORM[p]} doet mee.` : `Zonder ${PLATFORM[p]}. Kan later altijd nog.`);
      },
      async loop(b) {
        a.pil(true);
        a.sub('Pagina’s koppelen');
        los.innerHTML = koppelLijst(mee());
        a.zeg('wacht', 'Ik koppel je pagina’s. Eén voor één.');
        for (const rij of los.querySelectorAll<HTMLElement>('.bron')) {
          const stand = rij.querySelector('em')!, plak = rij.querySelector('.plak');
          stand.textContent = 'Koppelen';
          if (plak) plak.textContent = `${rij.dataset.p}.com/bistro-bries`;
          await b.wacht(650);
          stand.textContent = 'Gekoppeld';
          rij.classList.add('vast_');
          a.zetje();
          await b.wacht(250);
        }
        a.zeg('klaar', 'Gekoppeld. Nu komt alles hier binnen.');
        await b.wacht(1200);
        a.sub('Alles bij elkaar');
        los.hidden = true;
        vak.hidden = false;
        stroom.replaceChildren();
        items = [];
        filters.innerHTML = filterKnoppen(mee());
        pasToe();
        await b.wacht(500);
        const reviews = REVIEWS.filter((r) => a.schakel[r.p]);
        for (const [x, r] of reviews.entries()) {
          const i = reviewKaart(r);
          i.rond.outerHTML = logo(r.p, 'plat');
          i.zet(r.nog ? 'Nog open' : 'Beantwoord');
          i.status.classList.toggle('nog', Boolean(r.nog));
          stroom.prepend(i.kaart);
          items.push({ r, kaart: i.kaart });
          pasToe();
          a.tel();
          if (x === 1) a.zeg('rust', a.schakel.mail ? 'Bij elke nieuwe review krijg je een mail.' : 'Elke review komt in dezelfde lijst.');
          await b.wacht(950);
        }
        a.zeg('wacht', reviews.some((r) => r.nog) ? 'Klik op Nog beantwoorden. Dan zie je wie wacht.' : 'Alles is al beantwoord.');
      },
    };
  });
export default start;
