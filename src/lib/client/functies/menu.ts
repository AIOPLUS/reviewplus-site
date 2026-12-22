/** Keuzemenu van /features: opent functies en delen, houdt de link bij en laadt het script van een functie pas als die opengaat. */
import { track } from '../analytics';
import { stil, type Module } from './kern';

const MODULES: Record<string, () => Promise<{ default: Module }>> = {
  'reviews-verzamelen': () => import('./reviews-verzamelen'),
  reviewverzoeken: () => import('./reviewverzoeken'),
  'ai-antwoorden': () => import('./ai-antwoorden'),
  dashboard: () => import('./dashboard'),
  'delen-en-posten': () => import('./delen-en-posten'),
  'team-en-rapporten': () => import('./team-en-rapporten'),
  vestigingen: () => import('./vestigingen'),
  'prive-feedback': () => import('./prive-feedback'),
};

export function startMenu() {
  const root = document.querySelector<HTMLElement>('[data-functies]');
  if (!root) return;
  const menu = root.querySelector<HTMLElement>('.menu')!;
  const functies = [...root.querySelectorAll<HTMLElement>('.functie')];
  const herstel = new Map<string, Promise<() => void>>();
  let open = functies.find((f) => f.classList.contains('open')) ?? functies[0];

  const laad = (f: HTMLElement) => {
    if (herstel.has(f.id)) return;
    const klaar = MODULES[f.id]().then((m) => m.default(f));
    // Lukt het laden niet (bijvoorbeeld geen verbinding), dan kan het bij een volgende klik opnieuw.
    klaar.catch(() => herstel.delete(f.id));
    herstel.set(f.id, klaar);
  };
  const zetTerug = (f: HTMLElement) => void herstel.get(f.id)?.then((terug) => terug(), () => {});
  const markeer = (links: Iterable<HTMLAnchorElement>, id: string) => {
    for (const a of links) {
      if (a.hash === `#${id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  };

  /** Opent een functie of een deel daarvan. Geeft de functie terug, of null als het anker niet van deze pagina is. */
  function openen(id: string): HTMLElement | null {
    const doel = document.getElementById(id);
    const functie = doel?.closest<HTMLElement>('.functie');
    if (!doel || !functie || !root!.contains(functie) || !(doel === functie || doel.matches('.deel'))) return null;
    if (functie !== open) {
      zetTerug(open);
      open.classList.remove('open', 'in');
      open = functie;
      functie.classList.add('open', 'in');
      track('functie_bekeken', { functie: functie.id });
    }
    // Een link naar de functie zelf opent het eerste deel, zodat de link en het scherm altijd bij elkaar horen.
    const deel = doel === functie ? functie.querySelector('.deel') : doel;
    if (deel && !deel.classList.contains('open')) {
      zetTerug(functie);
      functie.querySelectorAll('.deel').forEach((d) => d.classList.toggle('open', d === deel));
      markeer(functie.querySelectorAll<HTMLAnchorElement>('.tabs a'), deel.id);
    }
    toonOpen();
    laad(functie);
    return functie;
  }

  /** Menu bijwerken en onthouden welke functie openstaat (gaat mee met demo_klik). */
  function toonOpen() {
    document.body.dataset.functie = open.id;
    markeer(menu.querySelectorAll('a'), open.id);
    const lijst = menu.querySelector('ul')!;
    const nu = menu.querySelector<HTMLElement>('[aria-current]')!;
    lijst.scrollTo({ left: nu.offsetLeft - lijst.clientWidth / 2 + nu.offsetWidth / 2, behavior: stil ? 'auto' : 'smooth' });
  }

  root.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const id = link.hash.slice(1);
    const functie = openen(id);
    if (!functie) return;
    e.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    if (link.closest('.tabs')) return; // de tabs blijven staan waar ze staan
    functie.scrollIntoView({ behavior: stil ? 'auto' : 'smooth', block: 'start' });
    functie.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
  });
  // Terug en vooruit in de browser, en een anker dat iemand zelf in de adresbalk zet.
  addEventListener('popstate', () => {
    const id = location.hash.slice(1);
    if (!id) return void openen(functies[0].id);
    const functie = openen(id);
    functie?.scrollIntoView({ behavior: 'auto', block: 'start' });
  });

  toonOpen();
  laad(open);
}
