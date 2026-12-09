import { useEffect, useRef, useState } from 'react';

import { hash2, lerp, smoothstep } from '../background/fields';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

/** Largest side of the ink mask, in pixels (it is drawn scaled to the canvas). */
const INK_SIZE = 640;

/** Blur on the mask, as a share of its width: rounds the figure into a fat, blobby shape. */
const SOFTEN = 0.012;

/** Final ink threshold on the field (lower = fatter figure). */
const INK_EDGE = 0.42;

/**
 * Cleans the ink shape: drops loose specks (snow spray) and fills small holes, so it reads as one figure.
 * Works on the field in place, using 4-connected regions of the final threshold.
 */
const tidy = (field, cols, rows) => {
  const labels = new Int32Array(cols * rows).fill(-1);
  const stack = new Int32Array(cols * rows);
  const regions = [];
  for (let seed = 0; seed < field.length; seed += 1) {
    if (labels[seed] !== -1) continue;
    const inside = field[seed] >= INK_EDGE;
    const id = regions.length;
    let size = 0;
    let border = false;
    let top = 0;
    stack[top++] = seed;
    labels[seed] = id;
    while (top) {
      const at = stack[--top];
      size += 1;
      const x = at % cols;
      const y = (at - x) / cols;
      if (x === 0 || y === 0 || x === cols - 1 || y === rows - 1) border = true;
      const near = [x > 0 ? at - 1 : -1, x < cols - 1 ? at + 1 : -1, y > 0 ? at - cols : -1, y < rows - 1 ? at + cols : -1];
      for (const next of near) {
        if (next < 0 || labels[next] !== -1 || field[next] >= INK_EDGE !== inside) continue;
        labels[next] = id;
        stack[top++] = next;
      }
    }
    regions.push({ inside, size, border });
  }
  const biggest = Math.max(...regions.filter((region) => region.inside).map((region) => region.size));
  for (let index = 0; index < field.length; index += 1) {
    const region = regions[labels[index]];
    if (region.inside && region.size < biggest * 0.06) field[index] = 0;
    if (!region.inside && !region.border && region.size < biggest * 0.04) field[index] = 1;
  }
};

/** Board band: from this share of the height down, and how far the fill reaches (share of the width). */
const BOARD_TOP = 0.8;
const BOARD_REACH = 0.025;

/** Smooth value noise in 0 … 1, for the rough, stamped edge. */
const noise = (x, y) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), u), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), u), v);
};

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

/** Separable box blur, in place, `passes` times. */
const boxBlur = (values, cols, rows, radius, passes = 2) => {
  const temp = new Float32Array(values.length);
  for (let pass = 0; pass < passes; pass += 1) {
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        let sum = 0;
        let count = 0;
        for (let k = -radius; k <= radius; k += 1) {
          const xx = x + k;
          if (xx >= 0 && xx < cols) {
            sum += values[y * cols + xx];
            count += 1;
          }
        }
        temp[y * cols + x] = sum / count;
      }
    }
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        let sum = 0;
        let count = 0;
        for (let k = -radius; k <= radius; k += 1) {
          const yy = y + k;
          if (yy >= 0 && yy < rows) {
            sum += temp[yy * cols + x];
            count += 1;
          }
        }
        values[y * cols + x] = sum / count;
      }
    }
  }
};

/** Reads an image region into a mask grid of `cols` × `rows`. */
const readMask = (image, sx, sy, sw, sh, cols, rows) => {
  const probe = document.createElement('canvas');
  probe.width = cols;
  probe.height = rows;
  const context = probe.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, sx, sy, sw, sh, 0, 0, cols, rows);
  const { data } = context.getImageData(0, 0, cols, rows);
  const mask = new Float32Array(cols * rows);
  for (let index = 0; index < mask.length; index += 1) {
    mask[index] = figureMask(data[index * 4], data[index * 4 + 1], data[index * 4 + 2]);
  }
  return mask;
};

/** Box around most of the figure's mass (ignores small far-away people), padded. */
const findCrop = (image) => {
  const cols = FIND_WIDTH;
  const rows = Math.round((FIND_WIDTH * image.naturalHeight) / image.naturalWidth);
  const mask = readMask(image, 0, 0, image.naturalWidth, image.naturalHeight, cols, rows);

  const colMass = new Float32Array(cols);
  const rowMass = new Float32Array(rows);
  let total = 0;
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const value = mask[y * cols + x] > 0.5 ? 1 : 0;
      colMass[x] += value;
      rowMass[y] += value;
      total += value;
    }
  }

  const range = (mass, low, high) => {
    let sum = 0;
    let start = 0;
    let end = mass.length - 1;
    for (let index = 0; index < mass.length; index += 1) {
      sum += mass[index];
      if (sum < total * low) start = index;
      if (sum <= total * high) end = index;
    }
    return [start, end];
  };

  const [x0, x1] = range(colMass, 0.01, 0.995);
  const [y0, y1] = range(rowMass, 0.005, 0.995);
  const padX = (x1 - x0) * 0.14;
  const padY = (y1 - y0) * 0.08;
  const scale = image.naturalWidth / cols;
  const left = Math.max(0, (x0 - padX) * scale);
  const top = Math.max(0, (y0 - padY) * scale);
  const right = Math.min(image.naturalWidth, (x1 + padX) * scale);
  const bottom = Math.min(image.naturalHeight, (y1 + padY) * scale);
  return { x: left, y: top, width: right - left, height: bottom - top };
};

/**
 * The figure from a photo, cut out as one solid ink silhouette with a rough, stamped edge
 * (after his ink-figure references). Bright snow and blue sky drop away, so it sits on a white page.
 * The ink spreads out from the body on load.
 */
export default function SubjectHalftone({ src, alt, color = '#0b0d13', className = '' }) {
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

    const build = () => {
      if (!image || !crop) return;
      const scale = INK_SIZE / Math.max(crop.width, crop.height);
      cols = Math.round(crop.width * scale);
      rows = Math.round(crop.height * scale);
      const mask = readMask(image, crop.x, crop.y, crop.width, crop.height, cols, rows);
      boxBlur(mask, cols, rows, Math.max(1, Math.round(cols * SOFTEN)), 3);

      // Ink field: the blurred mask, nudged by noise at two scales so the edge comes out torn.
      field = new Float32Array(cols * rows);
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          // Only broad wobble: fine grain left white specks along the edge.
          const rough = (noise(x / 26, y / 26) - 0.5) * 0.2 + (noise(x / 9, y / 9) - 0.5) * 0.06;
          field[y * cols + x] = mask[y * cols + x] + rough;
        }
      }
      tidy(field, cols, rows);

      // Fill the notch where the gap between the legs meets the board, so the board reads as one solid bar
      // (as it did in the halftone). Grow the shape, then shrink it back, only in the board's band.
      const closed = new Float32Array(cols * rows);
      for (let index = 0; index < closed.length; index += 1) closed[index] = field[index] >= INK_EDGE ? 1 : 0;
      const reach = Math.max(1, Math.round(cols * BOARD_REACH));
      boxBlur(closed, cols, rows, reach, 2);
      for (let index = 0; index < closed.length; index += 1) closed[index] = closed[index] > 0.12 ? 1 : 0;
      boxBlur(closed, cols, rows, reach, 2);
      for (let y = Math.floor(rows * BOARD_TOP); y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          const index = y * cols + x;
          if (closed[index] > 0.88) field[index] = Math.max(field[index], INK_EDGE + 0.05);
        }
      }

      ink.width = cols;
      ink.height = rows;
      pixels = inkContext.createImageData(cols, rows);
    };

    const draw = () => {
      frameId = 0;
      if (!field || !width) return;
      // Threshold falls as the ink spreads: the core shows first, the limbs follow.
      const edge = lerp(0.95, INK_EDGE, state.reveal);
      const { data } = pixels;
      for (let index = 0; index < field.length; index += 1) {
        const at = index * 4;
        data[at] = red;
        data[at + 1] = green;
        data[at + 2] = blue;
        data[at + 3] = 255 * smoothstep(edge, edge + 0.04, field[index]);
      }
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
      requestDraw();
      if (!reduceMotion) {
        tween = gsap.to(state, { reveal: 1, duration: 1.6, delay: 0.2, ease: 'power3.out', onUpdate: requestDraw });
      }
    };
    img.src = src;

    return () => {
      observer.disconnect();
      tween?.kill();
      cancelAnimationFrame(frameId);
    };
  }, [src, color]);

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
