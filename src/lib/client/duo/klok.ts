/** Klok voor de bewegende personages op de homepage (rand, telefoon, faq). */

/** Eén lus duurt 24 seconden; daarna sluit de beweging weer aan op het begin. */
export const LUS = 24_000;

export interface Speler {
  /**
   * @param ms   verstreken speeltijd (loopt door, dus niet beperkt tot één lus)
   * @param mate 0 tot 1: uitslag van de beweging, loopt op vanuit de stilstaande tekening
   */
  teken(ms: number, mate: number): void;
  /** Terug naar de stilstaande tekening. */
  stil(): void;
}

export const zacht = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

/**
 * Speelt alleen als een van de `doelen` in beeld is, het tabblad zichtbaar is en de bezoeker
 * geen voorkeur voor minder beweging heeft. `laad` wordt pas bij het eerste gebruik aangeroepen;
 * lukt dat niet, dan blijft de stilstaande tekening staan. Geeft `laad` geen speler terug, dan krijgt
 * `houder` alleen de klasse "speelt", voor beweging in CSS.
 */
export function speelInBeeld(houder: HTMLElement, doelen: Iterable<Element>, laad: () => Promise<Speler | void>): void {
  if (!('IntersectionObserver' in window)) return;
  const rustig = matchMedia('(prefers-reduced-motion: reduce)');
  const inBeeld = new Set<Element>();
  let speler: Speler | null = null;
  let geladen = false;
  let klaar = false;
  let frame = 0;
  let vorige = 0;
  let tijd = 0;

  function stap(nu: number): void {
    frame = requestAnimationFrame(stap);
    const verschil = nu - vorige;
    if (verschil < 15) return; // Niet vaker dan ±60 keer per seconde, ook niet op een 120Hz-scherm.
    vorige = nu;
    tijd += Math.min(verschil, 100);
    speler?.teken(tijd, zacht(tijd / 1500));
  }

  function ververs(): void {
    const aan = inBeeld.size > 0 && !document.hidden && !rustig.matches;
    if (aan && !geladen) {
      geladen = true;
      laad().then((s) => { speler = s ?? null; klaar = true; ververs(); }, () => { /* De stilstaande tekening blijft staan. */ });
    }
    const speelt = aan && klaar;
    houder.classList.toggle('speelt', speelt);
    if (speelt && speler && !frame) {
      vorige = performance.now();
      frame = requestAnimationFrame(stap);
    } else if (!speelt && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (rustig.matches && speler) {
      tijd = 0;
      speler.stil();
    }
  }

  const observer = new IntersectionObserver((items) => {
    for (const item of items) {
      if (item.isIntersecting) inBeeld.add(item.target);
      else inBeeld.delete(item.target);
    }
    ververs();
  });
  for (const doel of doelen) observer.observe(doel);
  document.addEventListener('visibilitychange', ververs);
  rustig.addEventListener('change', ververs);
}
