# reviewplus-site

Hoofdsite van Review Plus, live op https://www.reviewplus.io. De instructies van Review Plus (bedrijf, tools, werkafspraken) staan in de repo `AIOPLUS/reviewplus`: lokaal `../CLAUDE.md` (`C:\Users\jorda\ReviewPlus`); in een cloud-chat haalt de SessionStart-hook ze op. Dit bestand bevat alleen wat specifiek is voor deze repo; de structuur staat in `README.md`.

**Main staat direct live.** Werk op een branch, draai `npm run check`, open een PR en merge pas na een groene check en Jordans akkoord.

## Waar staat wat

- **Teksten, plannen en prijzen**: `src/config/content.ts` (per kwartaal of per jaar; sinds 10-12-2026 geen maandelijks betalen).
- **Btw**: `src/lib/prijs.ts`.
- **Menu, footer en links**: `src/config/brand.ts`.
- **Omgeving**: `src/config/site.ts` (env, `LEAD`, `DEMO_URL`, `TOON_CONCEPTEN` = alleen buiten productie).
- **Content**: `src/content/{articles,sectors,jobs,legal}/*.md`, met het schema in `src/content.config.ts`. Vacatures met `concept: true` staan niet live.
- **Demo**: demoknoppen gaan naar `/demo` (`src/pages/demo.astro`): de boekingspagina uit Google Agenda van support@reviewplus.io (`DEMO_BOOKING_URL` in `src/config/site.ts`, sinds 10-12-2026).
- **Abonnement afsluiten** (besluit 10-12-2026, plan `docs/ABONNEMENT-AFSLUITEN.md` in `AIOPLUS/reviewplus`): `/aanmelden` (`src/pages/aanmelden.astro`), alleen NL, per kwartaal of per jaar. Make antwoordt met `machtigingUrl` (Moneybird, machtiging met € 0,15) en de site stuurt de klant daarheen; zonder link gaat de klant naar `/welkom?machtiging=mail`. Voorwaarden: `/abonnementsvoorwaarden` (`src/content/legal/abonnementsvoorwaarden.md`). Make-module 121 rekent de prijzen opnieuw uit: houd die gelijk met `content.ts`.
- **Vacatures**: `src/pages/jobs/` en `src/lib/jobs.ts` (JobPosting-schema). Het formulier is `src/components/jobs/SollicitatieForm.astro`.
- **Doorverwijzingen van oude Framer-URL's**: `redirects` in `astro.config.mjs`. De sitemap slaat bedankt en 404 over.
- **KvK-Worker (geparkeerd)**: `workers/kvk-zoeken/`, met eigen README en tests. Voer de tests uit met `node --test workers/kvk-zoeken/test.mjs`.
- **CI**: `.github/workflows/ci.yml` draait `npm run check` op elke pull request.
