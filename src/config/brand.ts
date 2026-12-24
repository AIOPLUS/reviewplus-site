/**
 * Merkgegevens van Review Plus. Eén bron voor header, footer, schema en formulieren.
 */
export const brand = {
  name: 'Review Plus',
  /** Review Plus is een handelsnaam van de eenmanszaak PIEROT SALES (gelijk aan de shop). */
  legalName: 'PIEROT SALES',
  /** KvK-nummer van PIEROT SALES (wettelijk verplicht op de site). */
  kvk: '94211183',
  siteUrl: 'https://www.reviewplus.io',
  shopUrl: 'https://shop.reviewplus.io',
  appLoginUrl: 'https://app.reviewplus.io/login',
  appForgotPasswordUrl: 'https://app.reviewplus.io/forgot-password',
  email: 'support@reviewplus.io',
  /** Rasterlogo voor schema.org/Google (min. 112px). Icoon zelf: components/layout/Logo.astro */
  logo: '/assets/brand/logo-512.png',
  // TODO: Jordan vult de echte profielen in (de Framer-site linkte naar algemene placeholders).
  social: {
    linkedin: '',
    instagram: '',
    facebook: '',
  },
  tagline: 'Maak het jezelf makkelijker.',
} as const;

/** Hoofdmenu, gelijk aan de shop. "Shop" staat in het menu, zodat rechts plek is voor "Plan een demo". */
export const mainNav = [
  { label: 'Home', href: '/' },
  { label: 'Het product', href: '/features' },
  { label: 'Prijzen', href: '/plans' },
  { label: 'Over ons', href: '/about' },
  { label: 'Kennisbank', href: '/articles' },
  { label: 'Shop', href: brand.shopUrl },
] as const;

export const footerNav = [
  {
    title: 'Bedrijf',
    links: [
      { label: 'Home', href: '/' },
      { label: 'Over ons', href: '/about' },
      { label: 'Contact', href: '/contact' },
      { label: 'Kennisbank', href: '/articles' },
      { label: 'Vacatures', href: '/jobs' },
    ],
  },
  {
    title: 'Product',
    links: [
      { label: 'Functies', href: '/features' },
      { label: 'Prijzen', href: '/plans' },
      { label: 'Shop', href: brand.shopUrl },
      { label: 'Inloggen', href: brand.appLoginUrl },
    ],
  },
  {
    title: 'Branches',
    links: [
      { label: 'Horeca', href: '/voor/horeca' },
      { label: 'Hotels & hospitality', href: '/voor/hotels' },
      { label: 'Beauty & wellness', href: '/voor/beauty' },
      { label: 'Autobedrijven', href: '/voor/autobedrijven' },
      { label: 'Installateurs', href: '/voor/installateurs' },
      { label: 'Winkels', href: '/voor/retail' },
      { label: 'Zorg', href: '/voor/zorg' },
      { label: 'Sportscholen', href: '/voor/sportscholen' },
      { label: 'Vrije tijd & beleving', href: '/voor/vrije-tijd' },
      { label: 'Franchiseketens', href: '/voor/franchise' },
    ],
  },
  {
    title: 'Wettelijk',
    links: [
      { label: 'Algemene voorwaarden', href: '/term-and-conditions' },
      { label: 'Abonnements\u00ADvoorwaarden', href: '/abonnementsvoorwaarden' },
      { label: 'Privacyverklaring', href: '/privacy-policy' },
    ],
  },
] as const;
