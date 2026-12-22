import { antwoordOp, BEGIN, gastTekst, instructie, regels, REVIEWS, voorstel, type Instelling, type Review, type Stijl } from '@/lib/functies/ai';
import { beurten, el, gids, kiesKnop, knop, knopVan, podium, reviewKaart, tekstvak, uitklapper, volg, type Beurt, type Module, type Podium } from './kern';

type Kaart = ReturnType<typeof reviewKaart>;

/** Voegt een stukje toe aan het antwoord dat klaarligt: aanpassen en daarna plaatsen. */
function bewerk(antwoord: HTMLElement, acties: HTMLElement, plaats: (tekst: string) => void) {
  const t = tekstvak(antwoord.textContent ?? '', 'Pas het antwoord aan', 400);
  antwoord.replaceWith(t);
  t.focus({ preventScroll: true });
  acties.replaceChildren(knop('Opslaan en plaatsen', 'vol', () => {
    const tekst = t.value.trim();
    if (!tekst) return t.focus();
    t.replaceWith(antwoord);
    plaats(tekst);
  }));
}

/* ---------- vanzelf antwoorden ---------- */
function vanzelf(a: Podium) {
  const eigen = { ...BEGIN };
  const inst = (): Instelling => ({ ...eigen, stijl: a.kies.stijl as Stijl, naam: a.schakel.naam, terug: a.schakel.terug, akkoord: a.schakel.akkoord });
  const uitleg = a.q('.instructie'), stroom = a.q('.stroom'), prompt = a.q('.prompt'), chips = a.q('.chips');
  const invoer = a.q<HTMLInputElement>('.eigenregel');

  /** Schrijft de instructie opnieuw; wat net veranderde, licht even op. */
  const schrijf = (nieuw = '') => {
    prompt.replaceChildren();
    for (const [k, zin] of instructie(inst())) {
      const s = el('span', k === nieuw ? 'nieuw' : '', zin);
      prompt.append(s, ' ');
      if (k === nieuw) requestAnimationFrame(() => requestAnimationFrame(() => s.classList.remove('nieuw')));
    }
    a.q('.proefje .antwoord').textContent = antwoordOp(REVIEWS[0], inst());
    a.q('.regels').innerHTML = regels(a.schakel.akkoord);
  };

  chips.addEventListener('click', (e) => {
    const b = knopVan(e);
    const k = b?.dataset.chip as 'chef' | 'familie' | 'team' | undefined;
    if (!b || !k) return;
    eigen[k] = !eigen[k];
    b.setAttribute('aria-pressed', String(eigen[k]));
    schrijf(k);
    a.zeg(eigen[k] ? 'klaar' : 'rust', eigen[k] ? { chef: 'Marco. Leuk, die noem ik bij een compliment.', familie: 'Een familiezaak. Dat mag iedereen weten.', team: 'Dan sluit ik af met Team Bries.' }[k] : 'Goed. Dat laat ik weg.');
  });
  invoer.addEventListener('input', () => {
    eigen.eigen = invoer.value.trim().replace(/\s+/g, ' ');
    schrijf('eigen');
    a.zeg('rust', eigen.eigen ? 'Staat in je instructie. Ik onthoud het.' : 'Vertel gerust. Hoe meer ik weet, hoe beter.');
  });

  /** Negatieve feedback: het antwoord ligt klaar en wacht op akkoord. */
  const vraag = (i: Kaart, r: Review, b: Beurt) => {
    i.kaart.classList.add('akkoord');
    a.zeg('wacht', 'Negatieve feedback. Het antwoord ligt klaar voor jou.');
    const kop = el('p', 'vraag', 'Je krijgt een mail met dit voorstel:');
    const antwoord = el('p', 'antwoord', antwoordOp(r, inst()));
    const acties = el('div', 'acties');
    const plaats = (tekst: string) => {
      if (!b.geldig()) return;
      antwoord.textContent = tekst;
      kop.remove();
      acties.remove();
      i.kaart.classList.remove('akkoord');
      i.zet('Met jouw akkoord');
      a.zetje();
      a.jij('Eén keer akkoord geven');
      a.zeg('klaar', a.aantal() >= 3 ? 'Alles beantwoord. Jij gaf één keer akkoord.' : 'Eén tik. Meer was het niet.');
      a.q('.terug').focus({ preventScroll: true });
    };
    acties.append(
      knop('Goedkeuren', 'vol', () => plaats(antwoord.textContent ?? '')),
      knop('Aanpassen', 'rand', () => bewerk(antwoord, acties, plaats)),
    );
    i.body.append(kop, antwoord, acties);
    volg(acties, 'nearest');
  };

  return {
    begin(opnieuw: boolean) {
      a.woord('antwoord vanzelf geplaatst', 'antwoorden vanzelf geplaatst');
      a.jij('Niets');
      stroom.hidden = true;
      uitleg.hidden = false;
      a.pil(false);
      a.sub('Jouw instructie voor AI');
      schrijf();
      a.zeg('rust', opnieuw ? 'Pas gerust aan. Ik schrijf je instructie mee.' : 'Vertel me over je zaak. Dan antwoord ik als jij.');
    },
    wijzig(k: string) {
      schrijf(k);
      if (k === 'stijl') a.zeg('rust', { warm: 'Warm. Alsof je het zelf typt.', zakelijk: 'Zakelijk. Rustig en beleefd.', kort: 'Kort en krachtig. Prima.' }[inst().stijl]);
      else if (k === 'akkoord') a.zeg(a.schakel.akkoord ? 'wacht' : 'rust', a.schakel.akkoord ? 'Goed. Negatieve feedback zie jij eerst.' : 'Kan ook. Dan gaat echt alles vanzelf.');
      else a.zeg('rust', a.schakel[k] ? 'Staat in je instructie. Ik onthoud het.' : 'Goed. Dat laat ik weg.');
    },
    async loop(b: Beurt) {
      uitleg.hidden = true;
      stroom.hidden = false;
      stroom.replaceChildren(el('p', 'wachtend', 'Nieuwe reviews verschijnen hier vanzelf.'));
      a.pil(true);
      a.sub('Op Google');
      a.zeg('klaar', 'Staat aan. Ga jij maar koken.');
      await b.wacht(1700);
      stroom.replaceChildren();
      let open: Kaart | null = null;
      const wachtNog = () => Boolean(open && !open.af);
      for (const r of REVIEWS) {
        stroom.querySelectorAll('.item.af').forEach((x) => x.classList.add('dicht'));
        const i = reviewKaart(r);
        if (open && wachtNog()) open.kaart.after(i.kaart);
        else stroom.prepend(i.kaart);
        if (r.s < 4 && a.schakel.akkoord) {
          open = i;
          await b.wacht(700);
          vraag(i, r, b);
          await b.wacht(2900);
          continue;
        }
        if (!wachtNog()) a.zeg('rust', r.s < 4 ? 'Kritiek krijgt ook netjes antwoord.' : 'Nieuwe review. Ik regel het.');
        await b.wacht(700);
        const antwoord = el('p', 'antwoord');
        i.body.append(antwoord);
        await b.typ(antwoord, antwoordOp(r, inst()));
        await b.wacht(250);
        i.zet('Vanzelf beantwoord');
        a.tel();
        a.zetje();
        const nog = wachtNog();
        if (nog) a.zeg('wacht', 'De rest gaat gewoon door. Alleen deze wacht op jou.');
        else if (r.held) a.zeg('klaar', open ? 'Alles beantwoord. Jij gaf één keer akkoord.' : r.held);
        await b.wacht(2100);
        if (nog) i.kaart.classList.add('dicht');
      }
      if (!open) a.zeg('klaar', 'Alles beantwoord. Jij hoefde niets te doen.');
      else if (!wachtNog()) a.zeg('klaar', 'Alles beantwoord. Jij gaf één keer akkoord.');
    },
  };
}

/* ---------- zelf meer regie: de bezoeker speelt de gast ---------- */
function gast(root: HTMLElement) {
  const q = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const { zeg, zetje, held } = gids(q('.held'));
  const sterren = q('.sterren'), lijst = q('.lijst'), stijlen = q('.voorstelstijl');
  const naam = q<HTMLInputElement>('.gastnaam'), plaats = q<HTMLButtonElement>('.plaats');
  const beurt = beurten();
  let aantal = 5;
  let stijl: Stijl = 'warm';
  /** De review die nu in behandeling is. */
  let nu: { s: number; n: string; fase: 'schrijven' | 'keuze' | 'aanpassen' | 'klaar'; antwoord: HTMLElement } | null = null;

  const toonSter = (n: number) => [...sterren.children].forEach((b, i) => b.classList.toggle('aan', i < n));
  const kies = (n: number) => {
    aantal = n;
    toonSter(n);
    kiesKnop(sterren.children, (b) => [...sterren.children].indexOf(b) + 1 === n);
    q('.gasttekst').textContent = gastTekst(n);
    naam.placeholder = n < 4 ? 'Mark' : 'Sanne';
  };
  const spoor = (af: number, bezig: number) =>
    [...q('.spoor').children].forEach((l, i) => {
      l.className = i < af ? 'af' : i === bezig ? 'nu' : '';
      if (i === bezig) l.setAttribute('aria-current', 'step');
      else l.removeAttribute('aria-current');
    });

  const verstuur = () => void beurt.speel(async () => {
    const b = beurt.nieuw();
    const n = naam.value.trim().replace(/\s+/g, ' ') || (aantal < 4 ? 'Mark' : 'Sanne');
    const i = reviewKaart({ n, s: aantal, tijd: 'zojuist', r: gastTekst(aantal) });
    const antwoord = el('p', 'antwoord');
    const review = (nu = { s: aantal, n, fase: 'schrijven' as const, antwoord } as NonNullable<typeof nu>);
    plaats.disabled = true;
    lijst.replaceChildren(i.kaart);
    spoor(1, 1);
    zeg('rust', 'Een nieuwe review. Ik zet een voorstel klaar.');
    volg(held, 'start');
    await b.wacht(1000);

    i.kaart.classList.add('akkoord');
    const kop = el('p', 'vraag', 'Voorstel van AI, nog niet geplaatst:');
    i.body.append(kop, antwoord);
    await b.typ(antwoord, voorstel(review.s, stijl, n));
    review.fase = 'keuze';
    zeg('wijst', review.s < 4 ? 'Neem rustig de tijd. Jij kiest de toon.' : 'Dit is het voorstel. Jij beslist.');

    const acties = el('div', 'acties');
    const klaar = (tekst: string) => {
      const eigen = tekst !== voorstel(review.s, stijl, n);
      antwoord.textContent = tekst;
      kop.remove();
      acties.remove();
      i.kaart.classList.remove('akkoord');
      i.zet('Door jou geplaatst');
      review.fase = 'klaar';
      spoor(3, -1);
      plaats.disabled = false;
      zetje();
      zeg('klaar', eigen ? 'In jouw woorden. Zo hoort het.' : 'Geplaatst. Precies zoals jij het wilt.');
      const laag = review.s < 4;
      const opnieuw = knop(laag ? 'Probeer het met 5 sterren' : 'Probeer het met 2 sterren', 'licht', () => {
        kies(laag ? 5 : 2);
        verstuur();
        // De knop is nu weg: de focus gaat naar de lijst, niet terug naar het begin van de pagina.
        lijst.tabIndex = -1;
        lijst.focus({ preventScroll: true });
      });
      lijst.append(opnieuw);
      opnieuw.focus({ preventScroll: true });
    };
    acties.append(
      knop('Plaatsen', 'vol', () => klaar(antwoord.textContent ?? '')),
      knop('Aanpassen', 'rand', () => {
        review.fase = 'aanpassen';
        bewerk(antwoord, acties, klaar);
        zeg('rust', 'Ga je gang. Jij kent je gasten het best.');
      }),
    );
    i.body.append(acties);
    volg(acties, 'nearest');
  });

  [...sterren.children].forEach((b, i) => {
    b.addEventListener('click', () => kies(i + 1));
    b.addEventListener('pointerenter', (e) => { if ((e as PointerEvent).pointerType === 'mouse') toonSter(i + 1); });
  });
  sterren.addEventListener('pointerleave', () => toonSter(aantal));
  q('.gast').addEventListener('submit', (e) => { e.preventDefault(); verstuur(); });
  stijlen.addEventListener('click', (e) => {
    const s = knopVan(e)?.dataset.v as Stijl | undefined;
    if (!s || nu?.fase === 'schrijven') return;
    stijl = s;
    kiesKnop(stijlen.children, (b) => b.dataset.v === s);
    if (nu?.fase === 'keuze') {
      nu.antwoord.textContent = voorstel(nu.s, stijl, nu.n);
      zeg('wijst', { warm: 'Warmer. Voelt dat goed?', zakelijk: 'Rustig en zakelijk. Past dit beter?', kort: 'Kort en duidelijk. Zo goed?' }[s]);
    } else if (nu?.fase !== 'aanpassen') zeg('rust', 'Goed. Het volgende voorstel schrijf ik zo.');
  });
}

const start: Module = (sectie) => {
  uitklapper(sectie);
  gast(sectie.querySelector('.zelf .podium')!);
  return podium(sectie.querySelector('.podium')!, vanzelf);
};
export default start;
