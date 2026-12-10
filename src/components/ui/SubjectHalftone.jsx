import { useEffect, useRef, useState } from 'react';

import { smoothstep } from '../background/fields';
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
 * On load the ink fills the figure from the bottom up, over a faint ghost of the shape.
 * `wait` (a promise) holds the fill just short of the top until it resolves; `onFilled` runs when it is full.
 * `priority` builds this figure before the others (the hero).
 */
export default function SubjectHalftone({
  src,
  alt,
  color = '#0b0d13',
  className = '',
  close = 0,
  head = 0,
  wait = null,
  onFilled = null,
  priority = false,
}) {
  const canvasRef = useRef(null);
  const [ratio, setRatio] = useState(0.62);
  // Latest callback without restarting the effect.
  const filledRef = useRef(onFilled);
  filledRef.current = onFilled;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const reduceMotion = prefersReducedMotion();
    const state = { fill: reduceMotion ? 1 : 0 };

    const ink = document.createElement('canvas');
    const inkContext = ink.getContext('2d');
    const [red, green, blue] = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));

    let image = null;
    let crop = null;
    let ready = false;
    let cols = 0;
    let rows = 0;
    let width = 0;
    let height = 0;
    let frameId = 0;
    let tween;
    let disposed = false;
    let waiting = Boolean(wait);
    wait?.then(() => {
      waiting = false;
      if (tween?.paused()) tween.resume();
    });

    const filled = () => filledRef.current?.();

    const build = () => {
      if (!image || !crop) return;
      const scale = INK_SIZE / Math.max(crop.width, crop.height);
      cols = Math.round(crop.width * scale);
      rows = Math.round(crop.height * scale);
      const mask = readMask(image, crop.x, crop.y, crop.width, crop.height, cols, rows);
      // The field takes ~50–100 ms per figure: build it off the main thread, so the page stays smooth.
      buildInk(mask, cols, rows, close, head, priority).then((field) => {
        if (disposed) return;
        // Paint the ink shape once; the fill only changes how much of it is drawn.
        ink.width = cols;
        ink.height = rows;
        const pixels = inkContext.createImageData(cols, rows);
        const { data } = pixels;
        for (let index = 0; index < field.length; index += 1) {
          const at = index * 4;
          data[at] = red;
          data[at + 1] = green;
          data[at + 2] = blue;
          data[at + 3] = 255 * smoothstep(INK_EDGE, INK_EDGE + 0.04, field[index]);
        }
        inkContext.putImageData(pixels, 0, 0);
        ready = true;
        requestDraw();
        if (reduceMotion) {
          filled();
          return;
        }
        tween = gsap.to(state, {
          fill: 1,
          duration: 1.5,
          ease: 'power1.inOut',
          onUpdate: () => {
            // Loading: stop just short of the top until the page is ready.
            if (waiting && state.fill >= 0.9) tween.pause();
            requestDraw();
          },
          onComplete: filled,
        });
      });
    };

    const draw = () => {
      frameId = 0;
      if (!ready || !width) return;
      context.clearRect(0, 0, width, height);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      // Ghost of the whole figure, then the ink from the bottom up to the fill line.
      if (state.fill < 1) {
        context.globalAlpha = 0.1;
        context.drawImage(ink, 0, 0, width, height);
        context.globalAlpha = 1;
      }
      const share = state.fill;
      if (share <= 0) return;
      const sourceTop = rows * (1 - share);
      context.drawImage(ink, 0, sourceTop, cols, rows - sourceTop, 0, height * (1 - share), width, height * share);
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
    // Never leave the page waiting on a figure that cannot load.
    img.onerror = filled;
    img.src = src;

    return () => {
      disposed = true;
      observer.disconnect();
      tween?.kill();
      cancelAnimationFrame(frameId);
    };
  }, [src, color, close, head, wait, priority]);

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
