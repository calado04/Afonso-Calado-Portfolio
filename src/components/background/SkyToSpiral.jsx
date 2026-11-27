import { useEffect, useRef } from 'react';

import { signal } from '../../lib/signal';
import { prefersReducedMotion } from '../../lib/gsap';
import { clamp, cloudDensity, lerp, smoothstep } from './fields';

import './SkyToSpiral.css';

/* ---------- Look ---------- */

/** Distance between dots, in CSS px. Bigger = fewer dots. */
const SPACING = 30;

/** Largest dot radius in open sky. */
const DOT_RADIUS = 2.8;

/** Dot radius once it sits on the spiral. */
const SPIRAL_DOT_RADIUS = 2.2;

/** Distance between spiral arms, and how tall the spiral is stretched. */
const ARM_GAP = 58;
const STRETCH_Y = 1.3;

// Tuned for the dark background: dots glow softly without fighting the text.
const BLUE = [64, 100, 220];
const GREY = [62, 68, 86];
const BAND = [22, 26, 37];

const TAU = Math.PI * 2;

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const rgba = (rgb, alpha) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;

const mix = (from, to, t) => from.map((channel, index) => Math.round(lerp(channel, to[index], t)));

/**
 * Fixed full-screen canvas, drawn as crisp vector shapes at device resolution.
 *
 * progress 0 → empty dark background, so the hero text reads cleanly.
 * early scroll → a dotted sky fades in: a grid of blue dots, sized by cloud density.
 * progress 1 → spiral: every dot has slid onto the nearest arm of an
 *              Archimedean spiral, turned grey and faded into soft bands.
 *
 * `signal.progress` is written by the scroll timeline in sections/Intro.jsx.
 */
export default function SkyToSpiral() {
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

      // Lay the dots on a grid, every other row nudged half a step (halftone look).
      dots = [];
      for (let row = 0, y = SPACING / 2; y < height + SPACING; row += 1, y += SPACING) {
        const shift = row % 2 ? SPACING / 2 : 0;
        for (let x = shift; x < width + SPACING; x += SPACING) {
          dots.push({ x, y });
        }
      }

      lastProgress = -1;
    };

    /** Nearest point on the spiral arm along the dot's own direction from the centre. */
    const snapToSpiral = (x, y, cx, cy, rotation) => {
      const dx = x - cx;
      const dy = (y - cy) / STRETCH_Y;
      const radius = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);

      const base = (((angle - rotation) % TAU) + TAU) % TAU; // 0 … 2π
      const turn = Math.max(0, Math.round(radius / ARM_GAP - base / TAU));
      const target = ARM_GAP * (base / TAU + turn);

      return {
        x: cx + Math.cos(angle) * target,
        y: cy + Math.sin(angle) * target * STRETCH_Y,
      };
    };

    const drawSpiral = (cx, cy, rotation, alpha) => {
      const maxRadius = Math.hypot(width, height);
      const maxTheta = (maxRadius / ARM_GAP) * TAU;

      context.beginPath();
      for (let theta = 0; theta <= maxTheta; theta += 0.03) {
        const radius = (ARM_GAP * theta) / TAU;
        const x = cx + Math.cos(theta + rotation) * radius;
        const y = cy + Math.sin(theta + rotation) * radius * STRETCH_Y;
        if (theta === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }

      context.lineWidth = ARM_GAP * 0.42;
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.strokeStyle = rgba(BAND, alpha);
      context.stroke();
    };

    const draw = (now) => {
      frameId = requestAnimationFrame(draw);

      const raw = clamp(signal.progress);
      if (reduceMotion && Math.abs(raw - lastProgress) < 0.001) return;
      lastProgress = raw;

      const time = reduceMotion ? 0 : now * 0.001;
      const progress = easeInOut(raw);

      const cx = width / 2;
      const cy = height / 2;
      const rotation = -time * 0.06;

      context.clearRect(0, 0, width, height);

      // 1. Soft spiral bands fade in underneath the dots.
      const bandAlpha = smoothstep(0.55, 1, progress);
      if (bandAlpha > 0.001) drawSpiral(cx, cy, rotation, bandAlpha);

      // 2. Dots travel from the sky grid onto the spiral, then fade out.
      const travel = smoothstep(0.05, 0.7, progress);
      // No dots behind the hero text: they appear once scrolling starts, then fade into the bands.
      const dotAlpha = smoothstep(0.03, 0.3, progress) * (1 - smoothstep(0.8, 1, progress));
      if (dotAlpha <= 0.001) return;

      context.fillStyle = rgba(mix(BLUE, GREY, smoothstep(0.4, 0.85, progress)), dotAlpha);
      context.beginPath();

      for (let index = 0; index < dots.length; index += 1) {
        const dot = dots[index];

        const sky = progress < 0.75 ? cloudDensity(dot.x, dot.y, width, height, time * 0.4) : 0;
        const skyRadius = DOT_RADIUS * smoothstep(0.08, 0.95, sky);
        const radius = lerp(skyRadius, SPIRAL_DOT_RADIUS, smoothstep(0.15, 0.7, progress));
        if (radius < 0.35) continue;

        let { x, y } = dot;
        if (travel > 0) {
          const target = snapToSpiral(x, y, cx, cy, rotation);
          x = lerp(x, target.x, travel);
          y = lerp(y, target.y, travel);
        }

        context.moveTo(x + radius, y);
        context.arc(x, y, radius, 0, TAU);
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

  return <canvas ref={canvasRef} className="sky-to-spiral" aria-hidden="true" />;
}
