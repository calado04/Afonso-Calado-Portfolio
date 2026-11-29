import { useEffect, useRef } from 'react';

import { signal } from '../../lib/signal';
import { prefersReducedMotion } from '../../lib/gsap';
import { clamp, cloudDensity, hash2, lerp, smoothstep } from './fields';

import './SkyToGlow.css';

/* ---------- Look ---------- */

/** Distance between dots, in CSS px. Bigger = fewer dots. */
const SPACING = 18;

/** Largest square dot (side length) in open sky. */
const DOT_SIZE = 6;

// Tuned for the dark background: the dots read as a blue halftone sky without fighting the text.
const BLUE = [52, 88, 196];

const rgba = (rgb, alpha) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;

/**
 * Fixed full-screen canvas, drawn at device resolution.
 *
 * progress 0 → empty dark background, so the hero text reads cleanly.
 * early scroll → a halftone sky fades in: a grid of small blue squares, sized by cloud density,
 *                with the clouds left as empty space (after the dotted-sky reference).
 * progress 1 → soft glow: the squares dissolve one by one while a blurred blue light rises
 *              from the bottom left and fades into the dark top right (after the gradient reference).
 *
 * `signal.progress` is written by the scroll timeline in sections/Work.jsx.
 */
export default function SkyToGlow() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const reduceMotion = prefersReducedMotion();

    let width = 0;
    let height = 0;
    let dots = [];
    let frameId = 0;
    let lastProgress = -1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      // A straight grid, like a printed halftone. Each dot gets its own moment to dissolve.
      dots = [];
      for (let row = 0, y = SPACING / 2; y < height + SPACING; row += 1, y += SPACING) {
        for (let col = 0, x = SPACING / 2; x < width + SPACING; col += 1, x += SPACING) {
          dots.push({ x, y, fade: hash2(col, row) });
        }
      }

      lastProgress = -1;
    };

    /** One soft elliptical light. `stops` are [offset, rgb, alpha]. */
    const light = (cx, cy, rx, ry, angle, stops, alpha) => {
      context.save();
      context.translate(cx, cy);
      context.rotate(angle);
      context.scale(1, ry / rx);
      const gradient = context.createRadialGradient(0, 0, 0, 0, 0, rx);
      stops.forEach(([offset, rgb, a]) => gradient.addColorStop(offset, rgba(rgb, a * alpha)));
      context.fillStyle = gradient;
      context.fillRect(-rx, -rx, rx * 2, rx * 2);
      context.restore();
    };

    const drawGlow = (alpha, time) => {
      const size = Math.max(width, height);
      const drift = Math.sin(time * 0.15);

      // Wide blue band sweeping up from the bottom left towards the right.
      light(
        width * (0.3 + drift * 0.02),
        height * 0.62,
        size * 0.85,
        size * 0.32,
        -0.22,
        [
          [0, [44, 66, 98], 0.75],
          [0.45, [28, 44, 70], 0.55],
          [1, [11, 13, 19], 0],
        ],
        alpha
      );

      // Brighter, misty light in the bottom-left corner.
      light(
        width * 0.02,
        height * (1.02 + drift * 0.02),
        size * 0.55,
        size * 0.42,
        -0.3,
        [
          [0, [112, 132, 164], 0.7],
          [0.35, [70, 92, 128], 0.5],
          [1, [30, 44, 66], 0],
        ],
        alpha
      );
    };

    const draw = (now) => {
      frameId = requestAnimationFrame(draw);

      const raw = clamp(signal.progress);
      if (reduceMotion && Math.abs(raw - lastProgress) < 0.001) return;
      lastProgress = raw;

      const time = reduceMotion ? 0 : now * 0.001;
      const progress = raw;

      context.clearRect(0, 0, width, height);

      // 1. The glow rises underneath as the halftone dissolves.
      const glowAlpha = smoothstep(0.4, 0.95, progress);
      if (glowAlpha > 0.001) drawGlow(glowAlpha, time);

      // 2. Halftone sky. No dots behind the hero text: they appear once scrolling starts.
      const skyIn = smoothstep(0.02, 0.14, progress);
      // Dissolve: from 0.45 to 0.9 each square drops out at its own random moment.
      const dissolve = smoothstep(0.45, 0.9, progress);
      if (skyIn <= 0.001 || dissolve >= 0.999) return;

      context.fillStyle = rgba(BLUE, 0.8 * skyIn);
      context.beginPath();

      for (let index = 0; index < dots.length; index += 1) {
        const dot = dots[index];

        // Each square shrinks over a short window placed by its own `fade` value.
        const own = 1 - smoothstep(dot.fade * 0.75, dot.fade * 0.75 + 0.25, dissolve);
        if (own <= 0.01) continue;

        const sky = cloudDensity(dot.x, dot.y, width, height, time * 0.4);
        const side = DOT_SIZE * smoothstep(0.1, 0.95, sky) * own;
        if (side < 0.8) continue;

        context.rect(dot.x - side / 2, dot.y - side / 2, side, side);
      }

      context.fill();
    };

    resize();
    window.addEventListener('resize', resize);
    frameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="sky-to-glow" aria-hidden="true" />;
}
