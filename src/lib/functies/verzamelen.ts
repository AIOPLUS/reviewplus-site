import { brand } from '@/config/brand';
import { stappen } from './html';

export type Product = 'kaart' | 'totem' | 'sticker' | 'hanger' | 'visite';
export type Doel = 'eigen' | 'google';

export const PRODUCTEN: Record<Product, { doe: string; plek: string[]; zegt: string; de: string }> = {
  kaart: { doe: 'Leg hem op tafel of geef hem bij de rekening.', plek: ['Tafel 4', 'Tafel 9', 'Tafel 2', 'Tafel 7'], zegt: 'Een kaart op tafel. Even tikken en klaar.', de: 'de kaart' },
  totem: { doe: 'Zet hem op de balie of naast de kassa.', plek: ['Kassa', 'Bar', 'Kassa', 'Kassa'], zegt: 'Een totem bij de kassa. Die ziet iedereen.', de: 'de totem' },
  sticker: { doe: 'Plak hem op de deur, de toonbank of de menukaart.', plek: ['Voordeur', 'Menukaart', 'Toonbank', 'Voordeur'], zegt: 'Een sticker op de deur. Zit nooit in de weg.', de: 'de sticker' },
  visite: { doe: 'Geef hem mee na een afspraak of een klus.', plek: ['Catering', 'Bruiloft', 'Catering', 'Proeverij'], zegt: 'Een visitekaartje. Je klant scant het wanneer het uitkomt.', de: 'het visitekaartje' },
  hanger: { doe: 'Hang hem aan een deur, een spiegel of een rek.', plek: ['Garderobe', 'Toilet', 'Garderobe', 'Terras'], zegt: 'Een hanger. Handig waar geen tafel staat.', de: 'de hanger' },
};

/** Het visitekaartje is drukwerk: alleen een QR-code, geen chip. */
export const isDruk = (p: Product) => p === 'visite';

/** Zonder prijs in de shop: de klant vraagt een voorstel aan (`opAanvraag` in de productbestanden van de shop). */
const opAanvraag = (p: Product) => p === 'sticker' || p === 'hanger' || p === 'visite';

/** Pagina van het product in de shop, en de tekst van de link ernaartoe. */
const PAGINA: Record<Product, string> = { kaart: 'nfc-kaartenset', totem: 'nfc-totem', sticker: 'nfc-sticker', hanger: 'nfc-hanger', visite: 'qr-visitekaartjes' };
export const shopLink = (p: Product) => ({
  href: `${brand.shopUrl}/${PAGINA[p]}`,
  tekst: opAanvraag(p) ? 'Op aanvraag in onze shop' : `Bekijk ${PRODUCTEN[p].de} in onze shop`,
});

export const stappenVoor = (p: Product, doel: Doel) =>
  stappen([
    isDruk(p) ? 'Wij zetten jouw gegevens en jouw QR-code op het kaartje.' : 'Wij koppelen hem aan jouw pagina voordat we hem opsturen.',
    PRODUCTEN[p].doe,
    `Je gast ${isDruk(p) ? 'scant' : 'tikt of scant'} en komt ${doel === 'eigen' ? 'op jouw beoordelingspagina' : 'meteen bij je Google-reviews'}.`,
  ]);

/** Nagetekende QR-code als CSS-achtergrond: bewust niet te scannen. */
export function nepQr(): string {
  let v = '';
  for (let y = 0; y < 17; y++) {
    for (let x = 0; x < 17; x++) {
      const hoek = (x < 5 && y < 5) || (x > 11 && y < 5) || (x < 5 && y > 11);
      const hx = x > 11 ? x - 12 : x;
      const hy = y > 11 ? y - 12 : y;
      const vol = hoek ? hx === 0 || hy === 0 || hx === 4 || hy === 4 || (hx === 2 && hy === 2) : (x * 7 + y * 11 + x * y * 3) % 5 < 2;
      if (vol) v += `M${x} ${y}h1.05v1.05h-1.05z`;
    }
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 17 17'><path d='${v}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
