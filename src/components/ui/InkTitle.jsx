import { useLayoutEffect, useRef } from 'react';

import SubjectHalftone from './SubjectHalftone';

import './InkTitle.css';

/** Below this width the title stacks: first word, figure, second part. */
const STACK_QUERY = '(max-width: 640px)';

/**
 * A section title set like the home headline: a huge word, me cut out in ink, then the rest.
 * On wide screens the line is sized to fill the row exactly.
 */
export default function InkTitle({ id, before, after, src, alt, label, close = 0, head = 0 }) {
  const rowRef = useRef(null);
  const lineRef = useRef(null);

  useLayoutEffect(() => {
    const row = rowRef.current;
    const line = lineRef.current;
    const stack = window.matchMedia(STACK_QUERY);

    const fit = () => {
      if (stack.matches) {
        line.style.fontSize = '';
        return;
      }
      line.style.fontSize = '100px';
      const natural = line.scrollWidth;
      if (!natural) return;
      const style = getComputedStyle(row);
      const room = row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      line.style.fontSize = `${Math.min(256, (100 * room) / natural)}px`;
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(row);
    // The figure's width is known only once its photo loads.
    const figure = line.querySelector('canvas');
    if (figure) observer.observe(figure);
    return () => observer.disconnect();
  }, []);

  return (
    <h2 id={id} ref={rowRef} className="ink-title" aria-label={label}>
      <span ref={lineRef} className="ink-title__line">
        <span className="ink-title__word" aria-hidden="true">
          {before}
        </span>
        <span className="ink-title__me">
          <SubjectHalftone className="ink-title__figure" src={src} alt={alt} color="#0b0d13" close={close} head={head} />
        </span>
        <span className="ink-title__word" aria-hidden="true">
          {after}
        </span>
      </span>
    </h2>
  );
}
