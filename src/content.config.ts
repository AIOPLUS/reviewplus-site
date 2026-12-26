import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const faq = z.array(z.object({ vraag: z.string(), antwoord: z.string() })).default([]);

/** Privacyverklaring en algemene voorwaarden (Markdown). */
const legal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/legal' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    ingangsdatum: z.string(),
  }),
});

/**
 * Kennisbank. Nieuw artikel: maak src/content/articles/<slug>.md met deze velden.
 * Zet `concept: true` zolang het niet online mag.
 */
const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    titel: z.string(),
    beschrijving: z.string(),
    /** Kortere tekst voor Google (max. 160 tekens); leeg = beschrijving. */
    metaBeschrijving: z.string().max(160).optional(),
    categorie: z.enum(['Reviews verzamelen', 'Reageren op reviews', 'Google-bedrijfsprofiel', 'Lokale vindbaarheid', 'Nieuws']),
    datum: z.coerce.date(),
    bijgewerkt: z.coerce.date().optional(),
    auteur: z.string().default('Team Review Plus'),
    concept: z.boolean().default(false),
  }),
});

/** Sectorpagina's (/voor/<slug>). */
const sectors = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/sectors' }),
  schema: z.object({
    slug: z.string(),
    naam: z.string(),
    /** Zelfstandig naamwoord in de zin "reviews voor …", bv. "restaurants en cafés". */
    doelgroep: z.string(),
    metaTitle: z.string(),
    metaDescription: z.string(),
    heroTitel: z.string(),
    heroTekst: z.string(),
    samenvatting: z.string(),
    /** Foto uit src/assets/img (bestandsnaam). */
    foto: z.string(),
    fotoAlt: z.string(),
    toepassingen: z.array(z.object({ titel: z.string(), tekst: z.string() })),
    /** De toepassingen zijn tips voor deze branche ("Drie tips voor …") in plaats van uitleg over de werking. */
    tips: z.boolean().optional(),
    /** Getekende scène bij de toepassingen. Zonder deze instelling staan ze in gewone kaarten. */
    scene: z.enum(['doorgeefluik']).optional(),
    /** Eigen getekende personages bovenaan, bij de vragen en in het slotblok (src/components/personages). Zonder deze instelling: geen. */
    personages: z.enum(['horeca']).optional(),
    /** Slug van de bijpassende sectorpagina in de shop (shop.reviewplus.io/voor/<slug>), als die bestaat. */
    shopSector: z.string().optional(),
    volgorde: z.number().default(0),
    faq,
  }),
});

/**
 * Vacatures (/jobs/<bestandsnaam>). Nieuwe vacature: kopieer een bestand in src/content/jobs/.
 * `concept: true` = alleen zichtbaar op de testversie. `gesloten: true` = pagina blijft staan, solliciteren kan niet meer.
 */
const jobs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/jobs' }),
  schema: z.object({
    titel: z.string(),
    samenvatting: z.string(),
    afdeling: z.enum(['Sales', 'Customer success', 'Marketing', 'Development', 'Operations']),
    dienstverband: z.array(z.enum(['fulltime', 'parttime', 'freelance', 'stage'])).min(1),
    uren: z.string(),
    werkplek: z.enum(['op locatie', 'hybride', 'remote']),
    plaats: z.string(),
    regio: z.string().optional(),
    land: z.enum(['NL', 'BE']).default('NL'),
    /** Brutosalaris in euro's; laat weg als je dat (nog) niet wilt noemen. */
    salaris: z.object({ min: z.number(), max: z.number().optional(), per: z.enum(['uur', 'maand', 'jaar']) }).optional(),
    /** Tekst als je geen bedragen noemt, bv. "Passend bij kennis en ervaring". */
    salarisTekst: z.string().optional(),
    start: z.string().optional(),
    datum: z.coerce.date(),
    /** Tot wanneer de vacature openstaat (ook voor Google for Jobs). */
    geldigTot: z.coerce.date(),
    concept: z.boolean().default(false),
    gesloten: z.boolean().default(false),
  }),
});

export const collections = { legal, articles, sectors, jobs };
