import { useEffect } from 'react';
import Lenis from 'lenis';

import { gsap, ScrollTrigger } from '../lib/gsap';
import { lenisRef } from '../lib/lenis';

/**
 * Boots Lenis and drives it from GSAP's ticker so Lenis and ScrollTrigger
 * read the exact same scroll position on the exact same frame.
 */
export default function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.09,
      // Anchor links are handled by useRoute, so Lenis leaves them alone.
      autoRaf: false,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    // Re-measure scroll positions once fonts and images have settled the layout.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);

    const tick = (time) => lenis.raf(time * 1000); // GSAP seconds → Lenis ms
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener('load', refresh);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);
}
