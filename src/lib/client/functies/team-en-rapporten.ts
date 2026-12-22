import { klassement, NAMEN, RAPPORTEN, rapport, START, VERLOOP, type HoeVaak, type Ronde, type Wie } from '@/lib/functies/team';
import { el, kiesKnop, podium, stil, type Module, type Podium } from './kern';

/* ---------- teamklassement ---------- */
function wedstrijd(a: Podium) {
  const lijst = a.q('.klassement');
  const wie = () => a.kies.wie as Wie;
  const ronde = () => a.kies.per as Ronde;
  const periode = () => (ronde() === 'week' ? 'Deze week' : 'Deze maand');
  let stand = [0, 0, 0, 0];

  /** Tekent de stand opnieuw en laat de rijen naar hun nieuwe plek schuiven. Geeft het nummer van de koploper terug. */
  const toon = (nieuw = -1) => {
    const meeste = Math.max(...START[ronde()].map((s, i) => s + VERLOOP.filter((l) => l === i).length));
    const volgorde = stand.map((_, i) => i).sort((p, q) => stand[q] - stand[p] || p - q);
    const oud = new Map([...lijst.children].map((r) => [(r as HTMLElement).dataset.i, r.getBoundingClientRect().top]));
    volgorde.forEach((i, plek) => {
      const rij = lijst.querySelector<HTMLElement>(`[data-i="${i}"]`)!;
      lijst.append(rij);
      rij.querySelector('.plek')!.textContent = String(plek + 1);
      rij.querySelector('strong')!.textContent = String(stand[i]);
      rij.querySelector('em')!.style.width = `${(stand[i] / meeste) * 100}%`;
      rij.classList.toggle('een', plek === 0 && stand[i] > 0);
      rij.classList.toggle('nieuw', i === nieuw);
    });
    if (!stil) {
      for (const rij of lijst.children) {
        const verschil = (oud.get((rij as HTMLElement).dataset.i) ?? 0) - rij.getBoundingClientRect().top;
        if (verschil && nieuw >= 0) rij.animate([{ transform: `translateY(${verschil}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,1.1,.4,1)' });
      }
    }
    return volgorde[0];
  };
  const opnieuw = () => {
    lijst.innerHTML = klassement(wie());
    stand = [...START[ronde()]];
    toon();
  };
  return {
    begin() {
      a.woord('beoordeling via de kaarten', 'beoordelingen via de kaarten');
      a.pil(false);
      a.sub(periode());
      opnieuw();
      a.zeg('rust', 'Geef iedereen een eigen kaart. Dan zie je de cijfers per kaart.');
    },
    wijzig(k: string) {
      a.sub(periode());
      opnieuw();
      a.zeg('wacht', k === 'wie'
        ? (wie() === 'mens' ? 'Ieder voor zich. Met een eigen kaart.' : 'Team tegen team. Met een kaart per team.')
        : ronde() === 'week' ? 'Elke week een nieuwe kans.' : 'Een maand lang strijden.');
    },
    async loop(b: { wacht(ms: number): Promise<void> }) {
      a.pil(true);
      opnieuw();
      a.zeg('klaar', 'Kaarten uitgedeeld. Daar gaan we!');
      await b.wacht(1500);
      const namen = NAMEN[wie()];
      let top = -1;
      for (const i of VERLOOP) {
        stand[i]++;
        const eerste = toon(i);
        a.tel();
        if (eerste !== top) {
          top = eerste;
          a.zeg('klaar', `${namen[top]} staat bovenaan!`);
        } else a.zeg('rust', `Eentje erbij voor ${namen[i]}.`);
        await b.wacht(1000);
      }
      a.zeg('klaar', `${wie() === 'team' ? 'Team ' : ''}${namen[top]} staat bovenaan. Dat verdient een compliment.`);
    },
  };
}

/* ---------- rapporten ---------- */
function rapporten(a: Podium) {
  const post = a.q('.post-in'), vlak = a.q('.rapport');
  const hoe = () => a.kies.hoe as HoeVaak;
  const uitleg = ['Wachttijd komt vaak terug. Daar kun je iets mee.', 'Bij de deur tocht het. Goed om te weten.', 'Nu valt de muziek op. Makkelijk op te lossen.'];
  const toon = (x: number) => {
    vlak.innerHTML = rapport(hoe(), x);
    kiesKnop(post.children, (b) => Number(b.dataset.x) === x);
  };
  return {
    minstens: ['ik', 'team'],
    nee: ['wacht', 'Iemand moet hem wel krijgen.'] as [string, string],
    begin() {
      a.woord('rapport vanzelf in de mail', 'rapporten vanzelf in de mail');
      a.pil(false);
      a.sub('Zo kan je rapport eruitzien');
      post.replaceChildren();
      toon(2);
      a.zeg('rust', 'Hoe vaak wil je weten wat je gasten vinden?');
    },
    wijzig(k: string) {
      toon(2);
      if (k === 'hoe') a.zeg('rust', { week: 'Elke week. Dan zit je er bovenop.', twee: 'Elke twee weken. Mooi ritme.', maand: 'Elke maand. Lekker overzichtelijk.' }[hoe()]);
      else if (k === 'team') a.zeg('rust', a.schakel.team ? 'Je bedrijfsleider krijgt hem ook.' : 'Alleen voor jou dan.');
      else a.zeg('rust', a.schakel.ik ? 'Komt naar jou.' : 'Dan gaat hij alleen naar je bedrijfsleider.');
    },
    async loop(b: { wacht(ms: number): Promise<void> }) {
      a.pil(true);
      a.sub({ week: 'Elke week', twee: 'Elke twee weken', maand: 'Elke maand' }[hoe()]);
      post.replaceChildren();
      a.zeg('klaar', 'Geregeld. Ik stuur ze vanzelf.');
      await b.wacht(1500);
      const { vol, op } = RAPPORTEN[hoe()];
      for (const [x, periode] of vol.entries()) {
        const mail = el('button', 'in');
        mail.type = 'button';
        mail.dataset.x = String(x);
        mail.innerHTML = '<svg viewBox="0 0 24 24" class="lijn" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>';
        mail.append(el('b', '', `Je rapport over ${periode}`), el('span', '', op[x]));
        mail.addEventListener('click', () => { toon(x); a.zeg('rust', uitleg[x]); });
        post.prepend(mail);
        toon(x);
        a.tel();
        a.zeg('rust', uitleg[x]);
        await b.wacht(2700);
      }
      a.zeg('wacht', 'Klik op een mail om hem terug te lezen.');
    },
  };
}

const start: Module = (sectie) => {
  const herstel = [
    podium(sectie.querySelector('#teamklassement .podium')!, wedstrijd),
    podium(sectie.querySelector('#rapporten .podium')!, rapporten),
  ];
  return () => herstel.forEach((h) => h());
};
export default start;
