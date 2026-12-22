import { NIEUW, ZAKEN, zaken, type Rol, type Zaak, type ZaakReview } from '@/lib/functies/vestigingen';
import { kiesKnop, knopVan, podium, type Module } from './kern';

const start: Module = (sectie) =>
  podium(sectie.querySelector('.podium')!, (a) => {
    const vlak = a.q('.zaken'), kijk = a.q('.kijk'), wissel = a.q('.zicht');
    let als = 'jij';
    let zicht: 'samen' | 'los' = 'samen';
    let reviews: ZaakReview[] = [];

    const toon = (nieuw?: Zaak) => {
      const managers = ZAKEN.filter((z) => a.schakel[z.z]);
      for (const b of kijk.children as Iterable<HTMLElement> & HTMLCollection) b.hidden = b.dataset.als !== 'jij' && !managers.some((z) => z.m === b.dataset.als);
      kiesKnop(kijk.children, (b) => b.dataset.als === als);
      wissel.hidden = als !== 'jij';
      kiesKnop(wissel.children, (b) => b.dataset.zicht === zicht);
      vlak.innerHTML = zaken({ als, zicht, reviews, managers: managers.map((z) => z.z), rol: a.kies.rol as Rol });
      if (nieuw) vlak.querySelector(als === 'jij' && zicht === 'samen' ? '.vr' : `[data-z="${nieuw}"] .vr`)?.classList.add('in');
    };
    const opnieuw = () => { als = 'jij'; zicht = 'samen'; reviews = []; toon(); };

    kijk.addEventListener('click', (e) => {
      const v = knopVan(e)?.dataset.als;
      if (!v) return;
      als = v;
      toon();
      a.zeg('rust', v === 'jij' ? 'Jij ziet alle vestigingen.' : `${v} ziet alleen de eigen vestiging.`);
    });
    wissel.addEventListener('click', (e) => {
      const v = knopVan(e)?.dataset.zicht as typeof zicht | undefined;
      if (!v) return;
      zicht = v;
      toon();
      a.zeg('wacht', v === 'samen' ? 'Alles bij elkaar opgeteld.' : 'Elke vestiging apart. Zo vergelijk je ze.');
    });

    return {
      begin() {
        a.woord('review bij de juiste vestiging', 'reviews bij de juiste vestiging');
        a.sub('Drie vestigingen');
        opnieuw();
        a.zeg('rust', 'Eén account voor al je zaken. Wie beheert wat?');
      },
      wijzig(k) {
        const z = ZAKEN.find((x) => x.z === k);
        if (z) {
          als = a.schakel[k] ? z.m : 'jij';
          toon();
          return a.zeg('rust', a.schakel[k] ? `${z.m} beheert ${z.n}. En ziet alleen ${z.n}.` : `${z.n} doe je zelf. Kan ook.`);
        }
        als = ZAKEN.find((x) => a.schakel[x.z])?.m ?? als;
        toon();
        a.zeg('wacht', { lezen: 'Alleen meekijken. Antwoorden doe jij.', antwoord: 'Zelf antwoorden op de reviews van hun zaak.', beheer: 'Zij regelen alles voor hun eigen zaak.' }[a.kies.rol as Rol]);
      },
      async loop(b) {
        opnieuw();
        a.sub('Vandaag');
        a.zeg('klaar', 'Staat klaar. Let maar op.');
        await b.wacht(1500);
        for (const [x, r] of NIEUW.entries()) {
          reviews.push(r);
          if (x === 2 && als === 'jij' && zicht === 'samen') {
            zicht = 'los';
            a.zeg('wacht', 'En dit is elke vestiging apart.');
          } else a.zeg('rust', `Deze hoort bij ${ZAKEN.find((z) => z.z === r.z)!.n}.`);
          toon(r.z);
          a.tel();
          await b.wacht(1700);
        }
        const m = ZAKEN.find((z) => a.schakel[z.z])?.m;
        a.zeg('wacht', m ? `Klik bovenaan op ${m}. Dan zie je wat ${m} ziet.` : 'Klik op Samen of Per vestiging.');
      },
    };
  });
export default start;
