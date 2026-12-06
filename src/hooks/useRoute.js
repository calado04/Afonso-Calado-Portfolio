import { useEffect, useState } from 'react';

import { lenisRef } from '../lib/lenis';
import { navigate, routeFromHash, scrollToTarget, takePendingTarget } from '../lib/navigate';
import { ScrollTrigger } from '../lib/gsap';

/** Returns the current route ('home' or a project id) and handles every in-page link. */
export default function useRoute() {
  const [route, setRoute] = useState(routeFromHash);

  // Follow the URL hash (also covers the browser's back / forward buttons).
  useEffect(() => {
    const onHashChange = () => setRoute(routeFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // One listener for every `<a href="#…">` on the site.
  useEffect(() => {
    const onClick = (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
      // Links meant for a new tab (the resume) open there instead of routing in place.
      if (link.target === '_blank') return;
      event.preventDefault();
      navigate(link.getAttribute('href'));
    };

    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // New page: start at the top, re-measure scroll animations, then honour a pending section jump.
  useEffect(() => {
    const lenis = lenisRef.current;
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);

    const target = takePendingTarget();
    const frame = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (target) scrollToTarget(target);
    });

    return () => cancelAnimationFrame(frame);
  }, [route]);

  return route;
}
