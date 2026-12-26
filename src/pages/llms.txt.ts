import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { brand } from '@/config/brand';
import { faq, hoofdfuncties, extraFuncties, pakket, perioden } from '@/config/content';
import { absoluteUrl } from '@/lib/url';
import { euroKort, inclBtwTekst, perFactuur } from '@/lib/prijs';

/** Samenvatting van de site voor AI-assistenten (llmstxt.org). */
export const GET: APIRoute = async () => {
  const artikelen = (await getCollection('articles', (a) => !a.data.concept)).sort((a, b) => b.data.datum.getTime() - a.data.datum.getTime());
  const sectors = (await getCollection('sectors')).sort((a, b) => a.data.volgorde - b.data.volgorde);
  const lines = [
    `# ${brand.name}`,
    '',
    '> Review Plus is software voor reputatiemanagement: bedrijven verzamelen automatisch meer online reviews (via NFC-kaarten, QR-codes, slimme links, e-mail, sms en WhatsApp), laten AI op reviews reageren en volgen alle reviewplatformen in één dashboard.',
    '',
    '## Functies',
    ...hoofdfuncties.map((f) => `- ${f.titel}: ${f.tekst}`),
    ...extraFuncties.map((f) => `- ${f.titel}: ${f.tekst}`),
    '',
    '## Prijzen (per maand, excl. btw)',
    `${pakket.naam}: één pakket met alle functies en een gratis welkomstpakket (${pakket.welkomstpakket}). Je kiest hoe lang je vooruitbetaalt; zo lang zit je ook vast. Daarna verlengt het met dezelfde periode, opzeggen tot 30 dagen voor het einde.`,
    ...perioden.map((p) => `- ${p.label}: € ${p.perMaand} per maand (€ ${inclBtwTekst(p.perMaand)} incl. 21% btw), € ${euroKort(perFactuur(p.perMaand, p.maanden))} per ${p.eenheid} vooraf, ${p.vast} vast.`),
    '',
    '## Pagina\'s',
    `- [Het product](${absoluteUrl('/features')})`,
    `- [Prijzen](${absoluteUrl('/plans')})`,
    `- [Over ons](${absoluteUrl('/about')})`,
    `- [Contact](${absoluteUrl('/contact')})`,
    ...sectors.map((s) => `- [Review Plus voor ${s.data.naam.toLowerCase()}](${absoluteUrl(`/voor/${s.data.slug}`)}): ${s.data.samenvatting}`),
    `- [Shop: live reviewteller (pre-order)](${brand.shopUrl})`,
    `- [Demo inplannen (30 minuten, Google Meet)](${absoluteUrl('/demo')})`,
    '',
    ...(artikelen.length ? ['## Kennisbank', ...artikelen.map((a) => `- [${a.data.titel}](${absoluteUrl(`/articles/${a.id}`)}): ${a.data.beschrijving}`), ''] : []),
    '## Veelgestelde vragen',
    ...faq.flatMap((f) => [`### ${f.vraag}`, f.antwoord, '']),
    `Contact: ${brand.email}`,
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
