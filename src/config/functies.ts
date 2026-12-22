import type { IcoonNaam } from '@/lib/functies/html';

/** De acht functies op /features, in volgorde. De teksten zijn vastgesteld: niet zonder overleg wijzigen. */
export interface Functie {
  /** Ook het anker: /features#<id> */
  id: string;
  naam: string;
  icoon: IcoonNaam;
  /** Zin onder de naam in het menu. */
  tegel: string;
  /** Kop in twee delen; het tweede deel is blauw. */
  kop: [string, string];
  uitleg: string;
  /** Kleine zin naast de knop onder de functie. */
  klein?: string;
}

export const functies = [
  {
    id: 'reviews-verzamelen', naam: 'Reviews verzamelen', icoon: 'verzamelen',
    tegel: 'Met een kaart, totem, sticker of hanger.',
    kop: ['Eén tik of scan', 'en je klant kan beoordelen'],
    uitleg: 'Kies wat bij je zaak past. Je gast tikt met de telefoon of scant de QR-code. Iets installeren hoeft niet. Het visitekaartje werkt alleen met de QR-code.',
  },
  {
    id: 'reviewverzoeken', naam: 'Reviewverzoeken', icoon: 'verzoeken',
    tegel: 'Een mail of sms na een bezoek of bestelling.',
    kop: ['Je klant is weg,', 'je verzoek volgt vanzelf'],
    uitleg: 'Is je systeem gekoppeld, dan krijgt je klant na een bezoek, bestelling of reservering vanzelf een mail of sms. Of stuur één campagne naar je hele klantenlijst.',
    klein: 'De koppeling richten wij samen met je in. Sms kan ook, tegen extra kosten. We noemen je de prijs vooraf. Stuur alleen berichten naar je eigen klanten.',
  },
  {
    id: 'ai-antwoorden', naam: 'AI-antwoorden', icoon: 'ai',
    tegel: 'Je eigen AI-assistent beantwoordt reviews.',
    kop: ['Vertel één keer wie je bent,', 'daarna antwoordt AI voor je'],
    uitleg: 'Je AI-assistent beantwoordt nieuwe Google-reviews in jouw stijl en kent jouw zaak. Alleen bij negatieve feedback vragen we eerst je akkoord.',
    klein: 'Geen zin om dit zelf in te stellen? Wij doen het samen met je bij de start.',
  },
  {
    id: 'dashboard', naam: 'Eén dashboard', icoon: 'dashboard',
    tegel: 'Google, Tripadvisor, Facebook en meer.',
    kop: ['Koppel je pagina’s,', 'daarna komt alles binnen'],
    uitleg: 'Google, Tripadvisor, Facebook, Trustpilot, Yelp en ruim zestig andere platformen in één overzicht. Koppelen doe je één keer.',
    klein: 'Op Google en Facebook plaats je je antwoord vanuit Review Plus. Op andere platformen kopieer je het.',
  },
  {
    id: 'delen-en-posten', naam: 'Delen en posten', icoon: 'delen',
    tegel: 'Op je website, je socials en Google.',
    kop: ['Laat je reviews zien', 'en houd je Google-pagina actueel'],
    uitleg: 'Zet je reviews op je website, deel ze op je socials en laat AI posts schrijven voor je Google-pagina.',
  },
  {
    id: 'team-en-rapporten', naam: 'Team en rapporten', icoon: 'rapporten',
    tegel: 'Wie haalt de meeste beoordelingen op?',
    kop: ['Zie wie er voorop loopt', 'en wat er beter kan'],
    uitleg: 'Geef elk teamlid of elk team een eigen kaart en vergelijk de cijfers. Je rapport laat zien waar gasten blij mee zijn en wat je kunt verbeteren.',
  },
  {
    id: 'vestigingen', naam: 'Vestigingen', icoon: 'vestigingen',
    tegel: 'Meerdere zaken in één account.',
    kop: ['Al je vestigingen samen,', 'en toch elk apart'],
    uitleg: 'Handig voor een franchise of keten. Jij ziet alles in één account. Elke vestiging kan een eigen manager krijgen, die alleen de eigen zaak ziet.',
    klein: 'Je pakket is voor één vestiging. Voor extra vestigingen maken we een aanbod op maat.',
  },
  {
    id: 'prive-feedback', naam: 'Privé feedback', icoon: 'prive',
    tegel: 'Hoor het als eerste als er iets misging.',
    kop: ['Ging er iets mis?', 'Dan hoor jij het als eerste'],
    uitleg: 'Je gast geeft sterren op jouw pagina. Standaard komt een bericht bij 1, 2 of 3 sterren privé binnen en los je het zelf op. Bij 4 of 5 sterren ziet je gast knoppen naar de platformen die jij kiest.',
    klein: 'Wil een gast na een lage score toch openbaar een review plaatsen? Dat kan altijd, op het platform zelf. Terugmailen kan als je gast een mailadres achterlaat.',
  },
] as const satisfies readonly Functie[];

export type FunctieId = (typeof functies)[number]['id'];
