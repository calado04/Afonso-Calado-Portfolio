import { useEffect, useRef, useState } from 'react';

import { lenisRef } from '../../lib/lenis';
import './TalpeyeLive.css';

/**
 * One live section of Afonso's Talpeye site, running his own components in an iframe
 * (built from embeds/talpeye into public/projects/talpeye/live). The iframe keeps the
 * site's global CSS apart from the portfolio. The embed reports its height; wheel and
 * touch over it keep scrolling the portfolio page.
 */
export default function TalpeyeLive({ section, title, fixedHeight = false }) {
  const ref = useRef(null);
  const [height, setHeight] = useState(null);

  useEffect(() => {
    const onMessage = (e) => {
      const d = e.data;
      if (!d || e.source !== ref.current?.contentWindow) return;
      if (d.talpeyeEmbed === section && d.height) setHeight(d.height);
      if (d.talpeyeWheel) {
        const lenis = lenisRef.current;
        if (lenis) lenis.scrollTo(lenis.targetScroll + d.talpeyeWheel, { immediate: false });
        else window.scrollBy(0, d.talpeyeWheel);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [section]);

  return (
    <div className={fixedHeight ? 'tlive tlive--fixed' : 'tlive'}>
      <iframe
        ref={ref}
        className="tlive__frame"
        src={`projects/talpeye/live/index.html?s=${section}`}
        title={`Talpeye website, live: ${title}`}
        loading="lazy"
        style={!fixedHeight && height ? { height } : undefined}
      />
    </div>
  );
}
