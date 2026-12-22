import { opsom, PLATFORM, STER, sterren, type Platform } from '@/lib/functies/html';
import { grenzen, KLACHT, LEEG_PRIVE, leegOpen, logos, NAMEN, VOORSTEL } from '@/lib/functies/prive';
import { beurten, el, knop, knopVan, podium, stil, tekstvak, volg, type Beurt, type Module } from './kern';

const PLATFORMEN: Platform[] = ['google', 'tripadvisor', 'facebook'];

const start: Module = (sectie) =>
  podium(sectie.querySelector('.podium')!, (a) => {
    const filter = a.q('.filter'), knoppen = a.q('.proefster'), prive = a.q('.baan.prive'), open = a.q('.baan.open_');
    const inPrive = prive.querySelector<HTMLElement>('.in_')!, inOpen = open.querySelector<HTMLElement>('.in_')!;
    const los = beurten();
    let vrij = true;
    const grens = () => Number(a.kies.grens);
    const mee = () => PLATFORMEN.filter((p) => a.schakel[p]);

    /** Terug naar de uitleg, met de teksten die bij de gekozen grens horen. */
    const schoon = () => {
      const tekst = grenzen(grens());
      prive.querySelector('.sub')!.textContent = tekst.prive;
      open.querySelector('.sub')!.textContent = tekst.open;
      [...knoppen.children].forEach((b, i) => { b.classList.toggle('laag', i + 1 < grens()); b.classList.remove('aan'); });
      inPrive.innerHTML = LEEG_PRIVE;
      inOpen.innerHTML = leegOpen(mee());
    };

    /** Laat de gekozen ster naar de goede kant vallen. */
    const laatVallen = async (ster: Element, baan: HTMLElement) => {
      const van = ster.getBoundingClientRect(), naar = baan.getBoundingClientRect(), vlak = filter.getBoundingClientRect();
      const bal = el('span', 'bal');
      bal.innerHTML = STER;
      bal.style.left = `${van.left - vlak.left + van.width / 2 - 16}px`;
      bal.style.top = `${van.top - vlak.top + van.height / 2 - 16}px`;
      filter.append(bal);
      const x = naar.left + naar.width / 2 - van.left - van.width / 2, y = naar.top + 34 - van.top - van.height / 2;
      try {
        await bal.animate([{ transform: 'none' }, { transform: `translate(${x}px,${y}px)` }], { duration: 600, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).finished;
      } finally { bal.remove(); }
    };

    const beoordeel = async (s: number, b: Beurt) => {
      const isPrive = s < grens();
      const baan = isPrive ? prive : open, vak = isPrive ? inPrive : inOpen;
      [...knoppen.children].forEach((x, i) => x.classList.toggle('aan', i < s));
      await b.wacht(450);
      if (!stil) await laatVallen(knoppen.children[s - 1], baan);
      await b.wacht(0);
      baan.classList.add('raak');
      setTimeout(() => baan.classList.remove('raak'), 500);
      vak.querySelectorAll(':scope > .uitleg, :scope > .logos').forEach((x) => x.remove());
      while (vak.children.length > 1) vak.lastElementChild!.remove();
      vak.querySelector('.fb')?.classList.add('oud');
      const bericht = el('article', 'fb in');
      bericht.append(el('b', '', NAMEN[s - 1]));
      bericht.insertAdjacentHTML('beforeend', sterren(s));
      if (isPrive) bericht.append(el('p', '', KLACHT[s]));
      else bericht.insertAdjacentHTML('beforeend', `<p>Kan een review plaatsen op:</p>${logos(mee())}`);
      vak.prepend(bericht);
      return { bericht, isPrive };
    };

    /** Het bericht van een ontevreden gast beantwoorden: zelf, of met een voorstel van AI. */
    const beantwoord = (bericht: HTMLElement, b: Beurt) => new Promise<void>((klaar) => {
      const acties = el('div', 'acties');
      const stuur = (tekst: string) => {
        bericht.querySelectorAll('.antwoord, textarea, .acties').forEach((x) => x.remove());
        bericht.append(el('p', 'antwoord', tekst), el('p', 'weg_', 'Verstuurd per mail'));
        bericht.classList.remove('akkoord');
        a.jij('Eén bericht beantwoorden');
        a.zetje();
        a.q('.terug').focus({ preventScroll: true });
        klaar();
      };
      const zelf = (tekst: string) => {
        bericht.querySelector('.antwoord')?.remove();
        const t = tekstvak(tekst, 'Schrijf je antwoord', 400);
        acties.before(t);
        acties.replaceChildren(knop('Versturen', 'vol', () => { const v = t.value.trim(); if (v) stuur(v); else t.focus(); }));
        t.focus({ preventScroll: true });
        a.zeg('rust', 'Ga je gang. Jij kent je gasten het best.');
      };
      const metAi = () => void los.speel(async () => {
        acties.replaceChildren();
        const p = el('p', 'antwoord');
        acties.before(p);
        await b.typ(p, VOORSTEL);
        a.zeg('wijst', 'Dit is het voorstel. Jij beslist.');
        const goed = knop('Goedkeuren', 'vol', () => stuur(VOORSTEL));
        acties.append(goed, knop('Aanpassen', 'rand', () => zelf(VOORSTEL)));
        goed.focus({ preventScroll: true });
        volg(acties, 'nearest');
      });
      acties.append(knop('Laat AI schrijven', 'vol', metAi), knop('Zelf schrijven', 'rand', () => zelf('')));
      bericht.classList.add('akkoord');
      bericht.append(acties);
      a.zeg('wijst', 'Zelf antwoorden, of zal AI iets voorstellen?');
      volg(bericht, 'nearest');
    });

    knoppen.addEventListener('click', (e) => {
      const ster = knopVan(e);
      if (!ster || !vrij || a.bezig()) return;
      vrij = false;
      const s = [...knoppen.children].indexOf(ster) + 1;
      void los.speel(async () => {
        const { isPrive } = await beoordeel(s, los.nieuw());
        a.zeg(isPrive ? 'rust' : 'klaar', isPrive ? 'Dit komt privé bij jou. Zo kun je het eerst oplossen.' : `Deze gast ziet knoppen naar ${opsom(mee().map((p) => PLATFORM[p]))}.`);
      }).finally(() => { vrij = true; });
    });

    return {
      minstens: PLATFORMEN,
      nee: ['rust', 'Kies minstens één platform.'],
      begin() {
        los.stop();
        a.woord('gast gaf een beoordeling', 'gasten gaven een beoordeling');
        a.jij('Nog niets');
        a.pil(false);
        a.sub('Klik op een ster en kijk wat er gebeurt');
        schoon();
        a.zeg('wijst', 'Klik op een ster. Dan zie je waar de gast heen gaat.');
      },
      wijzig(k) {
        los.stop();
        schoon();
        if (k === 'grens') a.zeg('wijst', `Vanaf ${grens()} sterren naar je platformen. De rest komt bij jou.`);
        else if (k === 'mail') a.zeg('rust', a.schakel.mail ? 'Je krijgt een mail bij privé feedback.' : 'Geen mail. Je vindt het hier terug.');
        else a.zeg('wijst', a.schakel[k] ? `${PLATFORM[k as Platform]} doet mee.` : `Zonder ${PLATFORM[k as Platform]}. Prima.`);
      },
      async loop(b) {
        los.stop();
        a.pil(true);
        a.sub('Dit weekend');
        schoon();
        a.zeg('klaar', 'Het filter staat aan. Kijk maar.');
        await b.wacht(1500);
        for (const s of [5, 3, 4, 2]) {
          const { isPrive, bericht } = await beoordeel(s, b);
          a.tel();
          a.zeg(isPrive ? 'rust' : 'klaar', !isPrive ? 'Deze gast ziet knoppen naar jouw platformen.' : a.schakel.mail ? 'Deze komt bij jou. Je hebt ook een mail.' : 'Deze komt privé bij jou.');
          await b.wacht(s === 2 ? 900 : 1700);
          if (s === 2) {
            await beantwoord(bericht, b);
            await b.wacht(0);
          }
        }
        a.zeg('klaar', 'Zo weet jij wat er beter kan. En los je het zelf op.');
      },
    };
  });
export default start;
