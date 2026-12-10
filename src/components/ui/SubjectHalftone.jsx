import { useEffect, useRef, useState } from 'react';

import { lerp, smoothstep } from '../background/fields';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

import { buildInk } from './buildInk';
import { INK_EDGE } from './inkField';

/** Largest side of the ink mask, in pixels (it is drawn scaled to the canvas). */
const INK_SIZE = 640;

/** Resolution used to find the figure and crop around it. */
const FIND_WIDTH = 220;

/**
 * Darkness that belongs to the figure (0 … 1) for one pixel.
 * Dark clothing counts; snow (bright) and blue sky (blue far above red) do not.
 */
const figureMask = (r, g, b) => {
  const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const blueness = (b - r) / 255;
  return smoothstep(0.42, 0.8, 1 - luma) * (1 - smoothstep(0.1, 0.22, blueness));
};

/** Reads an image region into a mask grid of `cols` × `rows`. */
const readMask = (image, sx, sy, sw, sh, cols, rows) => {
  const probe = document.createElement('canvas');
  probe.width = cols;
  probe.height = rows;
  const context = probe.getContext('2d', { willReadFrequently: true });
  // Shrink in halves: Safari's one-step downscale skips pixels, which lost thin parts (head, goggle band).
  let source = image;
  let [x, y, w, h] = [sx, sy, sw, sh];
  while (w > cols * 2 && h > rows * 2) {
    const half = document.createElement('canvas');
    half.width = Math.max(cols, Math.round(w / 2));
    half.height = Math.max(rows, Math.round(h / 2));
    const halfContext = half.getContext('2d');
    halfContext.imageSmoothingQuality = 'high';
    halfContext.drawImage(source, x, y, w, h, 0, 0, half.width, half.height);
    source = half;
    [x, y, w, h] = [0, 0, half.width, half.height];
  }
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, x, y, w, h, 0, 0, cols, rows);
  const { data } = context.getImageData(0, 0, cols, rows);
  const mask = new Float32Array(cols * rows);
  for (let index = 0; index < mask.length; index += 1) {
    mask[index] = figureMask(data[index * 4], data[index * 4 + 1], data[index * 4 + 2]);
  }
  return mask;
};

/** Box around the biggest connected dark shape (me, not lift towers or far-away people), padded. */
const findCrop = (image) => {
  const cols = FIND_WIDTH;
  const rows = Math.round((FIND_WIDTH * image.naturalHeight) / image.naturalWidth);
  const mask = readMask(image, 0, 0, image.naturalWidth, image.naturalHeight, cols, rows);

  const seen = new Uint8Array(cols * rows);
  const stack = new Int32Array(cols * rows);
  let best = null;
  for (let seed = 0; seed < mask.length; seed += 1) {
    if (seen[seed] || mask[seed] <= 0.5) continue;
    const box = { size: 0, x0: cols, y0: rows, x1: 0, y1: 0 };
    let top = 0;
    stack[top++] = seed;
    seen[seed] = 1;
    while (top) {
      const at = stack[--top];
      const x = at % cols;
      const y = (at - x) / cols;
      box.size += 1;
      box.x0 = Math.min(box.x0, x);
      box.x1 = Math.max(box.x1, x);
      box.y0 = Math.min(box.y0, y);
      box.y1 = Math.max(box.y1, y);
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
          const next = ny * cols + nx;
          if (seen[next] || mask[next] <= 0.5) continue;
          seen[next] = 1;
          stack[top++] = next;
        }
      }
    }
    if (!best || box.size > best.size) best = box;
  }
  if (!best) return { x: 0, y: 0, width: image.naturalWidth, height: image.naturalHeight };

  const padX = (best.x1 - best.x0 + 1) * 0.14;
  const padY = (best.y1 - best.y0 + 1) * 0.08;
  const scale = image.naturalWidth / cols;
  const left = Math.max(0, (best.x0 - padX) * scale);
  const top = Math.max(0, (best.y0 - padY) * scale);
  const right = Math.min(image.naturalWidth, (best.x1 + 1 + padX) * scale);
  const bottom = Math.min(image.naturalHeight, (best.y1 + 1 + padY) * scale);
  return { x: left, y: top, width: right - left, height: bottom - top };
};

/**
 * The figure from a photo, cut out as one solid ink silhouette with a rough, stamped edge
 * (after his ink-figure references). Bright snow and blue sky drop away, so it sits on a white page.
 * The ink spreads out from the body when it first comes into view.
 * `priority` builds this figure before the others (the hero).
 */
export default function SubjectHalftone({ src, alt, color = '#0b0d13', className = '', close = 0, head = 0, priority = false }) {
  const canvasRef = useRef(null);
  const [ratio, setRatio] = useState(0.62);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const reduceMotion = prefersReducedMotion();
    const state = { reveal: reduceMotion ? 1 : 0 };

    const ink = document.createElement('canvas');
    const inkContext = ink.getContext('2d');
    const [red, green, blue] = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));

    let image = null;
    let crop = null;
    let field = null;
    let pixels = null;
    let cols = 0;
    let rows = 0;
    let width = 0;
    let height = 0;
    let frameId = 0;
    let tween;
    let seen = null;
    let words = null;
    let disposed = false;
    // Colour in the canvas's little-endian RGBA word, alpha added per level.
    const rgb = (blue << 16) | (green << 8) | red;
    const lut = new Uint32Array(256);

    const build = () => {
      if (!image || !crop) return;
      const scale = INK_SIZE / Math.max(crop.width, crop.height);
      cols = Math.round(crop.width * scale);
      rows = Math.round(crop.height * scale);
      const mask = readMask(image, crop.x, crop.y, crop.width, crop.height, cols, rows);
      // The field takes ~50–100 ms per figure: build it off the main thread, so the headline animation stays smooth.
      buildInk(mask, cols, rows, close, head, priority).then((result) => {
        if (disposed) return;
        // Field as bytes (0 … 1 → 0 … 255): each frame is then one table lookup per pixel.
        field = new Uint8Array(result.length);
        for (let index = 0; index < result.length; index += 1) {
          field[index] = Math.max(0, Math.min(255, Math.round(result[index] * 255)));
        }
        ink.width = cols;
        ink.height = rows;
        pixels = inkContext.createImageData(cols, rows);
        words = new Uint32Array(pixels.data.buffer);
        requestDraw();
        startWhenSeen();
      });
    };

    // Spread the ink only once the figure is on screen (the hero right away, the others when scrolled to).
    const startWhenSeen = () => {
      if (reduceMotion) return;
      seen = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        seen.disconnect();
        tween = gsap.to(state, { reveal: 1, duration: 1.6, delay: 0.2, ease: 'power3.out', onUpdate: requestDraw });
      });
      seen.observe(canvas);
    };

    const draw = () => {
      frameId = 0;
      if (!field || !width) return;
      // Threshold falls as the ink spreads: the core shows first, the limbs follow.
      const edge = lerp(0.95, INK_EDGE, state.reveal);
      for (let level = 0; level < 256; level += 1) {
        const alpha = Math.round(255 * smoothstep(edge, edge + 0.04, level / 255));
        lut[level] = ((alpha << 24) | rgb) >>> 0;
      }
      for (let index = 0; index < field.length; index += 1) words[index] = lut[field[index]];
      inkContext.putImageData(pixels, 0, 0);
      context.clearRect(0, 0, width, height);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.drawImage(ink, 0, 0, width, height);
    };

    const requestDraw = () => {
      if (!frameId) frameId = requestAnimationFrame(draw);
    };

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = box.width;
      height = box.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      requestDraw();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      image = img;
      crop = findCrop(img);
      setRatio(crop.width / crop.height);
      build();
    };
    img.src = src;

    return () => {
      disposed = true;
      observer.disconnect();
      seen?.disconnect();
      tween?.kill();
      cancelAnimationFrame(frameId);
    };
  }, [src, color, close, head, priority]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ aspectRatio: ratio }}
      role="img"
      aria-label={alt}
    />
  );
}
