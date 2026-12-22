import { stappen } from './html';

export type Moment = 'bezoek' | 'bestelling' | 'reservering' | 'lijst';
export type Kanaal = 'mail' | 'sms' | 'beide';

export const MOMENTEN: Record<Moment, { na: string; stappen: string[]; eerst: string; zegt: string }> = {
  bezoek: {
    na: 'je bezoek aan',
    stappen: ['Wij koppelen je kassa, als die dat kan. Anders voeg je je klant zelf toe.', 'Kies wanneer het verzoek weggaat: een paar uur later of de volgende ochtend.', 'Je klant klikt op de link en komt op jouw beoordelingspagina.'],
    eerst: 'Afgerekend', zegt: 'Na elk bezoek een vriendelijk bericht.',
  },
  bestelling: {
    na: 'je bestelling bij',
    stappen: ['Wij koppelen je webshop, zoals Shopify of WooCommerce.', 'Kies hoelang na de bestelling het verzoek weggaat.', 'Je klant klikt op de link en komt op jouw beoordelingspagina.'],
    eerst: 'Bestelling afgerond', zegt: 'Bestelling afgerond? Dan gaat het verzoek weg.',
  },
  reservering: {
    na: 'je bezoek aan',
    stappen: ['Wij koppelen je agenda, zoals Calendly. Heb je een ander systeem? Dan kijken we samen wat kan.', 'Kies wanneer het verzoek weggaat: een paar uur na afloop of de volgende ochtend.', 'Je klant klikt op de link en komt op jouw beoordelingspagina.'],
    eerst: 'Reservering voorbij', zegt: 'Na de reservering vraag ik hoe het was.',
  },
  lijst: {
    na: 'je bezoek aan',
    stappen: ['Upload je klantenlijst, met per klant een naam en een mailadres of telefoonnummer.', 'Kies hoeveel berichten er per dag weggaan.', 'Wie reageert, krijgt geen herinnering. Wie zich afmeldt, krijgt niets meer.'],
    eerst: '', zegt: 'Eén campagne naar al je klanten.',
  },
};

export const stappenVoor = (m: Moment) => stappen(MOMENTEN[m].stappen);

export const berichten = (m: Moment) => {
  const { na } = MOMENTEN[m];
  return `<div class="mailtje"><p class="sub">E-mail van Bistro Bries</p><b>Hoe was het?</b><p>Hoi Sanne, bedankt voor ${na} Bistro Bries. We horen graag wat je ervan vond.</p><span class="nepknop">Geef je beoordeling</span><p class="sub">Geen mail meer? <u>Meld je af</u>.</p></div><div class="smsje"><p class="sub">Sms van Bistro Bries</p><p>Hoi Sanne, bedankt voor ${na} Bistro Bries. Hoe was het? Laat het ons weten via <u>deze link</u>. Afmelden kan <u>hier</u>.</p></div>`;
};
