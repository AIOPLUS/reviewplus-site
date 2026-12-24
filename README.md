# reviewplus.io

De hoofdsite van Review Plus, nagebouwd van de Framer-site (Fizens-template) in Astro, net als de shop (`AIOPLUS/reviewplus-shop`). Statisch, gehost op GitHub Pages.

## Pagina's

| URL | Bestand |
|---|---|
| `/` | `src/pages/index.astro` |
| `/features` (Het product) | `src/pages/features.astro` + `src/components/features/`, zie "Productpagina" |
| `/plans` (Prijzen) | `src/pages/plans.astro` |
| `/about` (Over ons) | `src/pages/about.astro` |
| `/contact` | `src/pages/contact.astro` |
| `/articles` (Kennisbank) | `src/pages/articles/` + `src/content/articles/*.md` |
| `/jobs` (Vacatures) | `src/pages/jobs/` + `src/content/jobs/*.md` |
| `/voor/<branche>` | `src/pages/voor/[sector].astro` + `src/content/sectors/*.md` |
| `/privacy-policy`, `/term-and-conditions` | `src/content/legal/*.md` |

De URL's zijn gelijk aan de Framer-site, zodat posities in Google behouden blijven. Oude template-pagina's van Framer (`/overview`, `/changelog`, `/download`, `/integration/*`, `/team-member/*`, de oude `/jobs/*`-voorbeelden en de Engelse voorbeeldartikelen) sturen door naar de best passende pagina (`redirects` in `astro.config.mjs`).

## Teksten aanpassen

- Teksten van home, functies, FAQ, cijfers en prijzen: `src/config/content.ts`
- Menu en footer: `src/config/brand.ts`
- Nieuw kennisbankartikel: maak `src/content/articles/<slug>.md` (velden: zie `src/content.config.ts`)
- Nieuwe branche: kopieer een bestand in `src/content/sectors/`
- Nieuwe vacature: kopieer een bestand in `src/content/jobs/` (velden: zie `src/content.config.ts`)

## Productpagina (`/features`)

Een keuzemenu met acht functies; het superheldenduo laat zien hoe je iets instelt en wat er daarna vanzelf gaat. Het voorbeeldrestaurant en alle reviews en cijfers zijn verzonnen; dat staat ook op de pagina.

- **Kop, uitleg en menutekst** per functie: `src/config/functies.ts`. Het `id` is ook het anker (`/features#ai-antwoorden`). Delen hebben een eigen anker: `#widgets`, `#reviews-delen`, `#google-posts`, `#teamklassement`, `#rapporten`. Verander een anker niet zomaar: links en advertenties kunnen ernaar wijzen.
- **Velden en beginstand**: één component per functie in `src/components/features/`; voorbeeldreviews en teksten die de pagina en het script delen in `src/lib/functies/`.
- **Werking**: `src/lib/client/functies/`. `menu.ts` opent een functie en laadt dan pas het script ervan; `kern.ts` bevat de vaste stappen (instellen, aanzetten, toekijken). Zonder JavaScript staan alle functies open onder elkaar.
- **Stijl**: `src/styles/functies.css`, alles onder `.fn`.
- **Invoer van bezoekers** gaat alleen met `textContent` op het scherm en wordt nergens opgeslagen, gemeten of verstuurd. Houd dat zo.
- **Meten**: `functie_bekeken` (openen), `functie_gestart` (aanzetten) en `demo_klik` met de functie die openstond.

## Logo in de header

- Het beeldmerk en het woord "Review Plus" in de header zijn samen de link naar home (`Logo.astro`). De labelwisselaar en de labellijst van AIO Plus zijn op 09-12-2026 weggehaald (Review Plus staat los van AIO Plus), net als `/labels.json`.

## Vacatures (`/jobs`)

- `concept: true`: alleen zichtbaar op de testversie, met een gele conceptbalk. Zet op `false` om te publiceren.
- `gesloten: true`: de pagina blijft bestaan, maar solliciteren kan niet meer. Of verwijder het bestand.
- `geldigTot`: tot wanneer de vacature openstaat. Google for Jobs gebruikt deze datum; verleng hem als de vacature langer loopt.
- Gepubliceerde, open vacatures krijgen automatisch JobPosting-gegevens voor Google for Jobs (standplaats Rotterdam). Beloning: `salarisTekst` (bijvoorbeeld "Vast bedrag per nieuwe klant") of bedragen via `salaris`; alleen bedragen gaan mee naar Google.
- Vervalt een vacature, verwijder dan het bestand en zet in `astro.config.mjs` een doorverwijzing van het oude adres naar `/jobs`.
- Sollicitaties gaan via het formulier naar het Make-scenario (`request_type: sollicitatie`). Je krijgt een mail op support@ waarop je direct de kandidaat antwoordt. De kandidaat krijgt een bevestiging en kan daarop zijn cv als bijlage terugsturen.
- Bewaartermijn: verwijder sollicitaties uiterlijk 4 weken na afloop van de procedure, of maximaal 1 jaar als de kandidaat daar toestemming voor geeft (staat ook in de privacyverklaring).

## Demo en plan

Van 09-12 tot de nieuwe `/aanmelden` live staat kon je geen plan online afsluiten (besluit Jordan); sinds 10-12-2026 is besloten dat dit terugkomt, met een machtiging via Moneybird (zie hieronder).

- **Demo** (sinds 10-12-2026): alle knoppen "Plan een demo" gaan naar `/demo` (`DEMO_URL` in `src/config/site.ts`). Die pagina toont de boekingspagina "Demo Review Plus" uit Google Agenda van support@reviewplus.io (`DEMO_BOOKING_URL`, als iframe met `?gv=true`, plus een link om hem los te openen). Instellingen staan in Google Agenda zelf: 30 minuten, ma–za 9:00–17:00 (Amsterdam), Google Meet, velden voornaam, achternaam, e-mail, telefoon (optioneel) en bedrijfsnaam (verplicht), e-mailverificatie aan. Beide kanten krijgen een bevestigingsmail met agenda-uitnodiging; de klant een herinnering een dag van tevoren. Bezette tijden in de agenda zijn niet te boeken.
- De knoppen "Neem contact op" op `/plans` gaan naar `/contact?plan=<1-jaar|2-jaar|3-jaar>&facturering=<kwartaal|jaar>`; het formulier zet het plan in het veld `plan` van de payload en in het bericht.
- **Prijzen** (sinds 10-12-2026, `src/config/content.ts`): per maand excl. btw, betaald per kwartaal (`kwartaal`) of per jaar met 50% korting (`jaar`). Maandelijks betalen kan niet meer.
- **Abonnement afsluiten** (besluit 10-12-2026, plan `docs/ABONNEMENT-AFSLUITEN.md` in `AIOPLUS/reviewplus`): `/aanmelden` is terug, alleen voor Nederlandse bedrijven. De klant kiest 1/2/3 jaar en per kwartaal of per jaar (`?plan=…&facturering=…` werkt vooraf), vult bedrijf en contactpersoon in en vinkt drie keer akkoord aan: voorwaarden (algemeen, abonnement, privacy, met versie), automatische incasso, bevoegd. De payload (`request_type: abonnement`) gaat naar Make-route 5d; Make antwoordt `{"ok": true, "machtigingUrl": "https://moneybird.com/…"}` en de site stuurt de klant naar die pagina van Moneybird (machtiging met een betaling van € 0,15). Zonder link (of als het geen moneybird.com-adres is) gaat de klant naar `/welkom?machtiging=mail`. `{"ok": false}` toont een foutmelding. Make rekent de prijs zelf opnieuw uit (module 121, gelijk houden met `content.ts`).

## Lokaal

```bash
npm install
npm run dev      # http://localhost:4321
npm run check    # typecheck + lint + build + linkcheck
```

## Variabelen (GitHub → Settings → Secrets and variables → Actions → Variables)

| Naam | Testversie | Live |
|---|---|---|
| `SITE_URL` | leeg (= `https://aioplus.github.io`) | `https://www.reviewplus.io` |
| `BASE_PATH` | leeg (= `/reviewplus-site`) | `/` |
| `PUBLIC_LEAD_WEBHOOK_URL` | Make-webhook (zelfde als de shop) | idem |
| `PUBLIC_TURNSTILE_SITE_KEY` | zelfde site key als de shop | idem |
| `PUBLIC_KVK_PROXY_URL` | URL van de KvK-Worker (`workers/kvk-zoeken`) | idem; leeg = geen KvK-autofill |
| `PUBLIC_ANALYTICS_PROVIDER` / `PUBLIC_UMAMI_WEBSITE_ID` | leeg | Umami |
| `PUBLIC_META_PIXEL_ID`, `PUBLIC_GADS_ID`, `PUBLIC_GADS_CONVERSION_LABEL` | leeg | als je advertenties draait |

**Live sinds 25-09-2026 op https://www.reviewplus.io** (GitHub Pages, custom domain `www.reviewplus.io`; `reviewplus.io` stuurt door naar www). Er is geen aparte testversie meer: `robots.txt` blokkeert alleen als `BASE_PATH` niet `/` is. Wil je later weer een testomgeving, maak dan een tweede repo of een preview-branch.

## Overstap van Framer (uitgevoerd op 25-09-2026)

1. Cloudflare Turnstile: voeg `reviewplus.io` en `www.reviewplus.io` toe als hostname van het widget.
2. GitHub-variabelen: `SITE_URL=https://www.reviewplus.io`, `BASE_PATH=/` (www is het hoofdadres, net als bij Framer).
3. `public/CNAME` bevat `www.reviewplus.io` (staat er al).
4. GitHub → Settings → Pages → Custom domain `www.reviewplus.io` → Enforce HTTPS (staat aan; certificaat van Let's Encrypt, verlengt GitHub zelf). GitHub stuurt `reviewplus.io` dan zelf door naar www.
5. DNS bij GoDaddy: A-records van `reviewplus.io` (@) naar GitHub Pages (185.199.108.153, .109.153, .110.153, .111.153) en `www` als CNAME naar `aioplus.github.io`. Haal de Framer-records weg (A 31.43.160.6 en 31.43.161.6, CNAME www → sites.framer.app). **Laat MX (Google) en TXT (SPF, google-site-verification) staan.**
6. Controleer de site, dien de sitemap in bij Google Search Console en zeg daarna het Framer-abonnement op. (Alles gedaan: sitemap ingediend en Framer opgezegd.)

Framer is opgezegd en het domein is daar verwijderd (25-09-2026); terugvallen kan niet meer.

## Foto's

Eigen beelden van de Framer-site staan in `src/assets/img/`. Deze branchefoto's komen van Unsplash (gratis, ook commercieel, naamsvermelding niet verplicht; https://unsplash.com/license):

| Bestand | Unsplash-foto |
|---|---|
| `foto-hotel.jpg` | https://unsplash.com/photos/man-in-black-shirt-standing-beside-counter-yIcm3DWRz-c |
| `foto-winkel.jpg` | https://unsplash.com/photos/woman-leaning-on-pink-desk-IxgPCAUSaOM |
| `foto-zorg.jpg` | https://unsplash.com/photos/man-in-white-dress-shirt-sitting-on-black-office-rolling-chair-QA9fRIi6sFw |
| `foto-sportschool.jpg` | https://unsplash.com/photos/a-man-and-woman-exercising-wSUlQl8HPYc |
| `foto-franchise.jpg` | https://unsplash.com/photos/two-grocery-store-employees-smiling-at-the-camera-2oBnIuO9wv4 |
| `foto-vrije-tijd.jpg` | https://images.unsplash.com/photo-1558271697-dd9f331ca8b3 (arcadekasten) |

## Nog te doen (Jordan)

- `src/pages/about.astro`: eigen verhaal toevoegen (wie, waarom, waar gevestigd).
- `src/config/content.ts`: controleren of alle functies in alle drie de plannen zitten (vergelijkingstabel).
- `src/config/brand.ts`: echte social-media-profielen en juridische naam invullen.
- Cijfers op de site (900+ bedrijven, 220 uur, 15%, 28%) komen van de oude site; zorg dat je ze kunt onderbouwen.
- Logo's van klanten (KFC, Domino's, Subway) alleen gebruiken met toestemming.
