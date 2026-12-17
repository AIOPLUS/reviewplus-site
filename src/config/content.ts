/**
 * Teksten van reviewplus.io, overgenomen van de Framer-site (september 2026) met kleine taalcorrecties.
 * Cijfers (900+ bedrijven, 220 uur, 15%, 28%) komen van de huidige site; Jordan is verantwoordelijk voor de onderbouwing.
 */

export const stats = {
  bedrijven: '900+',
  bedrijvenTekst: 'Meer dan 900 bedrijven vertrouwen al op onze review-oplossing.',
  items: [
    { waarde: 220, suffix: 'U', label: 'Tijd bespaard door automatiseringen', icoon: 'klok', stijl: 'licht' },
    { waarde: 15, suffix: '%', label: 'Gemiddelde omzetstijging', icoon: 'pijl', stijl: 'licht' },
    { waarde: 28, suffix: '%', label: 'Meer clicks in lokale zoekresultaten', icoon: 'pijl', stijl: 'blauw' },
  ],
} as const;

export const hoofdfuncties = [
  {
    titel: 'Eenvoudig reviews verzamelen',
    tekst: 'Verzamel moeiteloos meer reviews via NFC-kaarten, QR-codes en slimme links. Zie precies welke medewerker of locatie de meeste reviews binnenhaalt.',
  },
  {
    titel: 'AI die automatisch op al je reviews reageert',
    tekst: 'Onze AI beantwoordt al je reviews — snel, professioneel en in jouw stijl. Jij bespaart tijd, terwijl klanten zich gehoord voelen.',
  },
  {
    titel: 'Overzicht van al je reviewplatformen in één dashboard',
    tekst: 'Monitor reviews centraal en zie direct wat beter kan.',
  },
] as const;

export const extraFuncties = [
  { titel: 'Widgets', tekst: 'Toon reviews op je website met eenvoudige widgets.', kleur: 'blauw', icoon: 'widget' },
  { titel: 'Review Reports', tekst: 'Krijg maandelijks inzicht in je reviewprestaties.', kleur: 'blauw', icoon: 'rapport' },
  { titel: 'Custom QR Codes', tekst: 'Maak unieke QR-codes om reviews te tracken.', kleur: 'lichtblauw', icoon: 'qr' },
  { titel: 'Social Media Tool', tekst: 'Deel je mooiste reviews direct op social media met kant-en-klare visuals.', kleur: 'roze', icoon: 'social' },
  { titel: 'Beloningen voor Reviews', tekst: 'Stimuleer klanten om feedback te geven met leuke acties en beloningen.', kleur: 'groen', icoon: 'beloning' },
  { titel: 'Negatieve Review Filtering', tekst: 'Ontvang negatieve feedback privé, zonder impact op je score.', kleur: 'geel', icoon: 'filter' },
] as const;

export const uitkomsten = [
  {
    label: 'Meer én betere reviews',
    titel: 'Krijg meer positieve reviews zonder extra moeite',
    tekst: 'Automatiseer het verzamelen van reviews via WhatsApp, e-mail, sms, NFC-kaarten en QR-codes. Review Plus vergroot je zichtbaarheid én je reputatie — terwijl jij gewoon doorgaat met ondernemen.',
    punten: ['Laat je score stijgen, automatisch.', 'Trek meer klanten aan met een sterke online reputatie.'],
    beeld: 'statistieken',
  },
  {
    label: 'Tijd- en stressbesparing',
    titel: 'Krijg volledige controle over je online reputatie',
    tekst: 'Review Plus neemt al het werk rondom reviews van je over — van reageren tot monitoren. Onze AI houdt alles bij, zodat jij je kunt richten op je bedrijf in plaats van op negatieve feedback of gemiste berichten.',
    punten: ['Werk met minder stress.', 'Besteed je tijd aan wat écht belangrijk is.'],
    beeld: 'snelheid',
  },
  {
    label: 'Volledig inzicht en controle',
    titel: 'Ervaar totale duidelijkheid over je online reputatie',
    tekst: 'Met Review Plus zie je al je reviews, scores en platformen in één overzicht. Je weet precies wat er speelt, wat goed gaat en waar kansen liggen — zonder te zoeken of meerdere schermen te openen.',
    punten: ['Houd al je reviewplatformen overzichtelijk bij.', 'Gemoedsrust door één duidelijk dashboard.'],
    beeld: 'controle',
  },
] as const;

export const faq = [
  {
    vraag: 'Hoe kan ik reviews verzamelen met Review Plus?',
    antwoord: 'Met Review Plus verzamel je eenvoudig meer online reviews via meerdere kanalen. Je kunt automatische reviewverzoeken versturen via e-mail en sms. Daarnaast werkt onze software naadloos samen met fysieke reviewtools zoals NFC- en QR-codekaarten, standaards en platen. Zo kunnen klanten direct een review achterlaten na een aankoop of bezoek.',
  },
  {
    vraag: 'Heb ik technische kennis nodig om Review Plus te gebruiken?',
    antwoord: 'Nee, je hebt geen technische kennis nodig om Review Plus te gebruiken. Onze reputatiemanagementsoftware is ontwikkeld voor ondernemers en teams zonder IT-achtergrond. Dankzij de gebruiksvriendelijke interface beheer je eenvoudig al je online reviews, zonder programmeerkennis of complexe instellingen.',
  },
  {
    vraag: 'Kan ik Review Plus gebruiken voor mijn bedrijf buiten Nederland?',
    antwoord: 'Ja, Review Plus is geschikt voor internationale bedrijven. Wij ondersteunen organisaties in heel Europa. Het platform biedt ondersteuning voor meerdere talen, valuta en tijdzones. Ook onze fysieke reviewproducten kunnen internationaal worden verzonden.',
  },
  {
    vraag: 'Welke reviewplatformen ondersteunt Review Plus?',
    antwoord: 'Review Plus ondersteunt alle belangrijke reviewplatformen, waaronder Google Reviews, Trustpilot en Facebook. Daarnaast kun je ook reviews verzamelen via een eigen reviewpagina. Alle reviews worden centraal weergegeven in één overzichtelijk dashboard.',
  },
  {
    vraag: 'Is Review Plus geschikt voor bedrijven met meerdere locaties?',
    antwoord: 'Ja, Review Plus is ideaal voor bedrijven met meerdere vestigingen. Je beheert alle locaties, reviews en prestaties centraal vanuit één account. Dit maakt Review Plus zeer geschikt voor ketens, franchises en groeiende organisaties.',
  },
] as const;

/**
 * Pakket A (besluit Jordan 16-12-2026, vanaf 1-1-2027): één pakket, drie betaalperiodes, en de looptijd is gelijk aan de
 * betaalperiode. Geen korting of actie: de prijs per maand hangt alleen af van hoe lang je vooruitbetaalt.
 * Prijzen per maand excl. btw. `/aanmelden` gebruikt ze ook; Make (route 5d "Abonnement afgesloten") rekent ze zelf opnieuw
 * uit en koppelt per periode een Moneybird-product (RPO-K, RPO-H, RPO-J): houd die gelijk.
 * Details: docs/groei/PAKKET-A.md in AIOPLUS/reviewplus.
 */
export const pakket = {
  id: 'online',
  naam: 'Review Plus Online',
  welkomstpakket: '5 NFC-kaarten & 3 NFC-totems',
  welkomstpakketKort: '5 kaarten + 3 totems',
} as const;

export const perioden = [
  { id: 'kwartaal', label: 'Per kwartaal', eenheid: 'kwartaal', maanden: 3, vast: '3 maanden', perMaand: '60', uitgelicht: false },
  { id: 'halfjaar', label: 'Per halfjaar', eenheid: 'halfjaar', maanden: 6, vast: '6 maanden', perMaand: '45', uitgelicht: false },
  { id: 'jaar', label: 'Per jaar', eenheid: 'jaar', maanden: 12, vast: '12 maanden', perMaand: '30', uitgelicht: true },
] as const;

export type PeriodeId = (typeof perioden)[number]['id'];

export const planKenmerken = ['Automatisch reviews verzamelen', 'AI-reacties op reviews', 'Dashboard met alle platformen'] as const;

/**
 * Vergelijkingstabel: alleen de echte rijen van de huidige site (template-rijen als "Budgeting" zijn verwijderd).
 * Sinds Pakket A (1-1-2027) is er één pakket: elke betaalperiode heeft dezelfde functies.
 */
export const vergelijking = [
  { groep: 'Kernfuncties', rijen: ['Reviewcampagnes', 'Review-widgets', 'AI-reacties op reviews', 'Alles in één dashboard'] },
  { groep: 'Groei & zichtbaarheid', rijen: ['Local Search Grid', 'NFC-kaarten & QR-codes', 'Feedback afvangen'] },
  { groep: 'Extra voordelen', rijen: ['Integraties', 'Rapportages'] },
] as const;

/**
 * Logo's in de blauwe band op de homepage. Iconen uit Iconify: "si:" = Simple Icons, "logos:" = SVG Logos (wit gemaakt).
 * Zonder `icoon` wordt alleen de naam getoond (Mollie en Moneybird staan niet in deze sets).
 */
export const platformen: readonly { naam: string; icoon?: string; woordmerk?: boolean }[] = [
  { naam: 'Google', icoon: 'si:google' },
  { naam: 'ChatGPT', icoon: 'si:openai' },
  { naam: 'Anthropic', icoon: 'si:anthropic' },
  { naam: 'Claude Code', icoon: 'si:claude' },
  { naam: 'Grok', icoon: 'logos:grok-icon' },
  { naam: 'Gemini', icoon: 'si:googlegemini' },
  { naam: 'Meta AI', icoon: 'si:metaai' },
  { naam: 'WhatsApp Business', icoon: 'si:whatsapp' },
  { naam: 'Make', icoon: 'si:make' },
  { naam: 'Mollie' },
  { naam: 'GitHub', icoon: 'si:github' },
  { naam: 'Umami Cloud', icoon: 'si:umami' },
  { naam: 'Cloudflare', icoon: 'si:cloudflare' },
  { naam: 'Slack', icoon: 'si:slack' },
  { naam: 'Notion', icoon: 'si:notion' },
  { naam: 'GoDaddy', icoon: 'si:godaddy' },
  { naam: 'OpenAI', icoon: 'si:openai' },
  { naam: 'Google Workspace', icoon: 'logos:google-workspace', woordmerk: true },
  { naam: 'Moneybird' },
];
