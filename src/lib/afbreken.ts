/**
 * Zet een zacht afbreekstreepje (onzichtbaar zolang het woord past) in lange woorden die op een
 * smalle telefoon niet op één regel passen. Een vaste lijst, omdat niet elke browser Nederlands afbreekt.
 */
const afbreekpunten = [
  'abonnements|voorwaarden',
  'account|manager',
  'apparte|menten',
  'automati|seringen',
  'franchise|ketens',
  'franchise|nemers',
  'fysio|therapeuten',
  'privacy|verklaring',
  'schoonheids|salons',
  'vakantie|parken',
  'vechtsport|scholen',
  'zonnepanelen|bedrijven',
  'zonne|panelen',
].map((woord) => woord.split('|') as [string, string]);

export const breekbaar = (tekst: string): string =>
  afbreekpunten.reduce((t, [voor, na]) => t.replace(new RegExp(`(${voor})(${na})`, 'gi'), '$1\u00AD$2'), tekst);
