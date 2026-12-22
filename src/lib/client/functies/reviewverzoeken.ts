import { berichten, MOMENTEN, stappenVoor, type Kanaal, type Moment } from '@/lib/functies/verzoeken';
import { el, podium, type Module } from './kern';

const start: Module = (sectie) =>
  podium(sectie.querySelector('.podium')!, (a) => {
    const lijst = a.q('.stappen'), voorbeeld = a.q('.berichten'), reizen = a.q('.reizen'), plan = a.q('.plan');
    const moment = () => a.kies.wanneer as Moment;
    const kanaal = () => a.kies.hoe as Kanaal;

    const toon = () => {
      lijst.innerHTML = stappenVoor(moment());
      voorbeeld.className = `berichten ${kanaal()}`;
      voorbeeld.innerHTML = berichten(moment());
    };
    const woord = () =>
      moment() === 'lijst'
        ? a.woord('klant kreeg een verzoek', 'klanten kregen een verzoek')
        : a.woord('verzoek vanzelf verstuurd', 'verzoeken vanzelf verstuurd');

    return {
      begin() {
        woord();
        a.pil(false);
        a.sub('Zo stel je het in');
        reizen.hidden = plan.hidden = true;
        lijst.hidden = voorbeeld.hidden = false;
        toon();
        a.zeg('rust', 'Wanneer wil je om een review vragen?');
      },
      wijzig(k) {
        woord();
        toon();
        if (k === 'wanneer') a.zeg('rust', MOMENTEN[moment()].zegt);
        else if (k === 'hoe') a.zeg('klaar', { mail: 'Een mail. Ruimte voor je logo en je verhaal.', sms: 'Een sms. Kort en snel gelezen. Kost wel extra.', beide: 'Allebei. Dan is de kans groter dat je klant het ziet. Sms kost extra.' }[kanaal()]);
        else a.zeg('rust', a.schakel.herinner ? 'Geen reactie? Dan vraag ik het nog één keer.' : 'Eén bericht dan. Meer niet.');
      },
      async loop(b) {
        a.pil(true);
        a.sub(moment() === 'lijst' ? 'Campagne naar je klantenlijst' : 'Gaat vanzelf, na elke klant');
        lijst.hidden = voorbeeld.hidden = true;
        const herinner = a.schakel.herinner;

        if (moment() === 'lijst') {
          plan.hidden = false;
          const dag = (naam: string, tekst: string, cls = '') => `<div class="dag${cls}"><span>${naam}</span><i><em></em></i><b>${tekst}</b></div>`;
          const via = { mail: 'mail', sms: 'sms', beide: 'mail en sms' }[kanaal()];
          plan.innerHTML = `<p><b>240 klanten in je lijst</b><span class="sub">80 berichten per dag, per ${via}</span></p>${['Maandag', 'Dinsdag', 'Woensdag'].map((d) => dag(d, 'wacht')).join('')}${dag('Donderdag', herinner ? 'wacht' : 'niets', ' her')}`;
          a.zeg('klaar', 'Je lijst staat erin. Ik verdeel het over drie dagen.');
          await b.wacht(1700);
          const dagen = a.qa('.dag');
          const zinnen = ['Vandaag de eerste 80.', 'Dag twee. Rustig aan, dan komt het beter aan.', 'En dit zijn de laatste.'];
          for (const [x, zin] of zinnen.entries()) {
            dagen[x].classList.add('vol');
            a.zeg('wijst', zin);
            await b.wacht(900);
            dagen[x].lastElementChild!.textContent = '80 verstuurd';
            a.tel(80);
            await b.wacht(1100);
          }
          if (!herinner) return a.zeg('klaar', 'Klaar. Al je klanten hebben bericht.');
          dagen[3].classList.add('vol');
          await b.wacht(900);
          dagen[3].lastElementChild!.textContent = 'herinnering';
          return a.zeg('klaar', 'Alleen wie nog niet reageerde, krijgt een herinnering.');
        }

        reizen.hidden = false;
        reizen.replaceChildren();
        const { eerst } = MOMENTEN[moment()];
        const verstuurd = { mail: 'Mail verstuurd', sms: 'Sms verstuurd', beide: 'Mail en sms verstuurd' }[kanaal()];
        a.zeg('klaar', 'Staat aan. Je hoeft er niet meer aan te denken.');
        await b.wacht(1500);
        const gasten: [string, string, boolean][] = [['Sanne', 'vr 21:40', true], ['Youssef', 'za 14:15', false], ['Fleur', 'za 22:05', true]];
        for (const [naam, tijd, reageert] of gasten) {
          const reis = el('div', 'reis in'), kop = el('p'), spoor = el('ul', 'spoor');
          kop.append(el('b', '', naam), el('span', '', tijd));
          const stap = [eerst, verstuurd, reageert ? 'Beoordeling gegeven' : herinner ? 'Herinnering na 3 dagen' : 'Geen reactie'].map((t) => el('li', '', t));
          spoor.append(...stap);
          reis.append(kop, spoor);
          reizen.prepend(reis);
          stap[0].className = 'af';
          a.zeg('rust', `${naam}. ${eerst}.`);
          await b.wacht(1100);
          stap[1].className = 'af';
          a.tel();
          a.zetje();
          a.zeg('klaar', 'Verzoek verstuurd. Netjes op tijd.');
          await b.wacht(1200);
          if (reageert || herinner) stap[2].className = 'af';
          a.zeg('wijst', reageert ? `${naam} heeft gereageerd. Dan stop ik met vragen.` : herinner ? 'Nog niets gehoord. Ik vraag het nog één keer.' : 'Geen reactie. Dan laten we het zo.');
          await b.wacht(1600);
        }
        a.zeg('klaar', 'Iedereen kreeg een verzoek. En jij kon doorwerken.');
      },
    };
  });
export default start;
