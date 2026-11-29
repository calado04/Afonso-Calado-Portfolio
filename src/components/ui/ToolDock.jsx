import { useRef } from 'react';

import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap';

import './ToolDock.css';

/** How much an icon grows right under the cursor, and how far (px) the swell reaches. */
const MAGNIFY = 0.5;
const REACH = 130;

/**
 * The tools as one floating dock of flat app icons.
 * Design and AI sit in two groups split by a thin divider.
 * Pointer: icons swell under the cursor and push their neighbours aside, with the tool's name above.
 * Touch / keyboard: the name shows on focus; no magnification.
 */
export default function ToolDock({ groups }) {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const items = gsap.utils.toArray('.dock__item', root);
      const reduceMotion = prefersReducedMotion();

      if (!reduceMotion) {
        gsap.from(items, {
          y: 24,
          autoAlpha: 0,
          duration: 1,
          ease: 'expo.out',
          stagger: 0.05,
          scrollTrigger: { trigger: root, start: 'top 90%' },
        });
      }

      if (reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

      const setters = items.map((item) => gsap.quickTo(item, '--zoom', { duration: 0.35, ease: 'power3.out' }));

      const onMove = (event) => {
        items.forEach((item, index) => {
          const box = item.getBoundingClientRect();
          const distance = Math.abs(event.clientX - (box.left + box.width / 2));
          const swell = Math.max(0, 1 - distance / REACH);
          setters[index](1 + MAGNIFY * Math.cos(((1 - swell) * Math.PI) / 2));
        });
      };

      const onLeave = () => setters.forEach((set) => set(1));

      const bar = root.querySelector('.dock__bar');
      bar.addEventListener('pointermove', onMove);
      bar.addEventListener('pointerleave', onLeave);
      return () => {
        bar.removeEventListener('pointermove', onMove);
        bar.removeEventListener('pointerleave', onLeave);
      };
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} className="dock">
      <ul className="dock__bar" aria-label="Tools I use">
        {groups.map((group, groupIndex) => [
          groupIndex > 0 && <li key={`${group.label}-divider`} className="dock__divider" aria-hidden="true" />,
          ...group.tools.map((tool) => (
            <li key={tool.name} className="dock__item">
              <span
                className={`dock__icon${tool.fill ? ' dock__icon--full' : ''}`}
                tabIndex={0}
                style={tool.fill ? { '--fill': tool.fill } : undefined}
              >
                <img src={tool.logo} alt="" draggable="false" />
                <span className="dock__label" role="tooltip">
                  <span className="dock__group">{group.label}</span>
                  {tool.maker ? `${tool.maker} ${tool.name}` : tool.name}
                </span>
              </span>
            </li>
          )),
        ])}
      </ul>
    </div>
  );
}
