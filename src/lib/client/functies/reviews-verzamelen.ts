import { isDruk, PRODUCTEN, shopLink, stappenVoor, type Doel, type Product } from '@/lib/functies/verzamelen';
import { beurten, el, podium, type Beurt, type Module } from './kern';

const start: Module = (sectie) =>
  podium(sectie.querySelector('.podium')!, (a) => {
    const tafel = a.q('.tafel'), log = a.q('.log'), lijst = a.q('.stappen'), naarShop = a.q<HTMLAnchorElement>('.naar-shop a');
    const product = () => a.kies.wat as Product;
    const doel = () => a.kies.heen as Doel;
    const druk = () => isDruk(product());
    const uitnodiging = () => `${druk() ? 'Klik' : 'Tik'} er zelf maar eens op`;
    const los = beurten();

    const leeg = () => tafel.classList.remove('tik', 'scan', 'open');
    const speel = async (soort: 'tik' | 'scan', b: Beurt) => {
      leeg();
      await b.wacht(650);
      tafel.classList.add(soort);
      await b.wacht(750);
      tafel.classList.add('open');
      await b.wacht(500);
      tafel.classList.remove('tik', 'scan');
    };
    const toon = () => {
      tafel.dataset.w = product();
      tafel.dataset.h = doel();
      const { href, tekst } = shopLink(product());
      naarShop.href = href;
      naarShop.textContent = tekst;
      leeg();
      lijst.innerHTML = stappenVoor(product(), doel());
    };

    a.q('.ding').addEventListener('click', () => {
      if (a.bezig()) return;
      void los.speel(async () => {
        await speel(druk() ? 'scan' : 'tik', los.nieuw());
        a.zeg('wijst', 'Zo simpel is het. Je gast kan meteen beoordelen.');
      });
    });

    return {
      begin() {
        los.stop();
        a.woord('gast opende je pagina', 'gasten openden je pagina');
        a.pil(false);
        a.sub(uitnodiging());
        lijst.hidden = false;
        log.hidden = true;
        toon();
        a.zeg('rust', druk() ? 'Een visitekaartje werkt met de QR-code.' : 'Kies wat bij je past. Tikken en scannen kan allebei.');
      },
      wijzig(k) {
        los.stop();
        toon();
        a.sub(uitnodiging());
        if (k === 'wat') a.zeg('rust', PRODUCTEN[product()].zegt);
        else a.zeg('wijst', doel() === 'eigen' ? 'Zo hoor jij het eerst als er iets misging.' : 'Direct naar Google. De kortste weg.');
      },
      async loop(b) {
        los.stop();
        a.pil(true);
        a.sub('Vrijdagavond');
        lijst.hidden = true;
        log.hidden = false;
        log.replaceChildren();
        leeg();
        a.zeg('klaar', 'Staat klaar. Ga jij maar aan het werk.');
        await b.wacht(1500);
        const { plek, de } = PRODUCTEN[product()];
        const tijden = ['19:10', '19:42', '20:05', '20:31'];
        for (const [x, tijd] of tijden.entries()) {
          const scan = druk() || x % 2 === 1;
          a.zeg('wijst', druk() ? ['Kijk, daar scant iemand.', 'Weer een scan.', 'En nog een.', 'Dat is vier.'][x]
            : scan ? 'En hier wordt gescand. Werkt net zo goed.' : ['Kijk, daar tikt iemand.', '', 'Nog een tik.'][x]);
          await speel(scan ? 'scan' : 'tik', b);
          const li = el('li', 'in');
          li.append(el('span', '', tijd), el('b', '', scan ? 'Scande de QR-code' : `Tikte op ${de}`), el('span', '', plek[x]));
          log.prepend(li);
          a.tel();
          await b.wacht(1400);
        }
        a.zeg('klaar', 'Kijk eens. En jij kon gewoon doorwerken.');
      },
    };
  });
export default start;
