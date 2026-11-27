import { useRef } from 'react';

import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap';

import './ToolTile.css';

/** How many stacked slices make the tile's thickness (each 2px deep). */
const DEPTH_LAYERS = 9;

/** Resting angle, so the thickness shows even before you hover. */
const REST = { rotationX: 14, rotationY: -22 };

/**
 * A tool as a small extruded 3D tile in the site's style:
 * the project tiles' blurred colour field on the face, thickness built from
 * stacked slices, a slow idle float, and a tilt that follows the cursor.
 */
export default function ToolTile({ tool, palette = 'sky' }) {
  const rootRef = useRef(null);

  useGSAP(
    (context, contextSafe) => {
      const root = rootRef.current;
      const body = root.querySelector('.tool-tile__body');
      gsap.set(body, REST);

      if (prefersReducedMotion()) return;

      // Spin in when the tile scrolls into view.
      gsap.from(root.querySelector('.tool-tile__float'), {
        rotationY: -120,
        y: 30,
        autoAlpha: 0,
        duration: 1.3,
        ease: 'expo.out',
        delay: Number(root.dataset.index || 0) * 0.06,
        scrollTrigger: { trigger: root, start: 'top 92%' },
      });

      // Tilt towards the cursor.
      const toX = gsap.quickTo(body, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      const toY = gsap.quickTo(body, 'rotationY', { duration: 0.6, ease: 'power3.out' });

      const onMove = contextSafe((event) => {
        const box = root.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        toY(x * 50);
        toX(-y * 50);
      });

      const onLeave = contextSafe(() => {
        toX(REST.rotationX);
        toY(REST.rotationY);
      });

      root.addEventListener('pointermove', onMove);
      root.addEventListener('pointerleave', onLeave);

      return () => {
        root.removeEventListener('pointermove', onMove);
        root.removeEventListener('pointerleave', onLeave);
      };
    },
    { scope: rootRef }
  );

  const label = tool.maker ? `${tool.maker} ${tool.name}` : tool.name;
  const filled = Boolean(tool.logo && tool.fill);

  return (
    <div
      ref={rootRef}
      className={`tool-tile tool-tile--${palette}${filled ? ' tool-tile--filled' : ''}`}
      title={label}
      style={filled ? { '--tile-fill': tool.fill } : undefined}
    >
      <div className="tool-tile__float">
        <div className="tool-tile__body">
          {Array.from({ length: DEPTH_LAYERS }, (_, index) => (
            <span
              key={index}
              className="tool-tile__slice"
              style={{ transform: `translateZ(${-(index + 1) * 2}px)` }}
              aria-hidden="true"
            />
          ))}

          <div className="tool-tile__face">
            {tool.logo ? (
              <img className="tool-tile__logo" src={tool.logo} alt="" />
            ) : (
              <span className="tool-tile__name">
                {tool.maker && <span className="tool-tile__maker">{tool.maker}</span>}
                {tool.name}
              </span>
            )}
          </div>
        </div>
      </div>

      <span className="tool-tile__shadow" aria-hidden="true" />
      <span className="visually-hidden">{label}</span>
    </div>
  );
}
