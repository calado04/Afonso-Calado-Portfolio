import { useEffect, useRef, useState } from 'react';

import { hash2, smoothstep } from '../background/fields';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

/** Dot pitch in CSS px (dots sit on a 45° screen, like print halftone). */
const PITCH = 5;

/** Blur radius on the mask, in probe cells: gives the soft halo of dots around the figure. */
const BLUR = 2;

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
 * The figure from a photo, cut out as a field of round halftone dots with a soft, blurred edge.
 * Bright snow and blue sky drop away, so it sits straight on a white page.
 * Dots grow in from the middle on load.
 */
export default function SubjectHalftone({ src, alt, color = '#0b0d13', className = '' }) {
  const canvasRef = useRef(null);
  const [ratio, setRatio] = useState(0.62);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const reduceMotion = prefersReducedMotion();
    const state = { reveal: reduceMotion ? 1 : 0 };

    let image = null;
    let crop = null;
    let dots = [];
    let width = 0;
    let height = 0;
    let frameId = 0;
    let tween;

    const build = () => {
      if (!image || !crop || !width || !height) return;

      // Mask over the crop at two probe cells per dot, blurred for the halo.
      const cols = Math.max(8, Math.round((width / PITCH) * 2));
      const rows = Math.max(8, Math.round((height / PITCH) * 2));
      const mask = readMask(image, crop.x, crop.y, crop.width, crop.height, cols, rows);
      boxBlur(mask, cols, rows, BLUR);

      // 45° screen: rows of dots, every other row shifted by half a pitch.
      const step = PITCH / Math.SQRT2;
      dots = [];
      for (let row = 0, y = step / 2; y < height; row += 1, y += step) {
        const shift = row % 2 ? step : 0;
        for (let col = 0, x = step / 2 + shift; x < width; col += 1, x += step * 2) {
          const mx = Math.min(cols - 1, Math.floor((x / width) * cols));
          const my = Math.min(rows - 1, Math.floor((y / height) * rows));
          const value = smoothstep(0.04, 0.85, mask[my * cols + mx]);
          if (value < 0.03) continue;
          const dx = x / width - 0.5;
          const dy = y / height - 0.5;
          dots.push({
            x,
            y,
            // Nearest neighbours sit one PITCH apart on the diagonal; full dots just touch.
            radius: (PITCH / 2) * Math.sqrt(value),
            start: Math.min(1, Math.hypot(dx, dy) * 1.3) * 0.75 + hash2(col, row) * 0.25,
          });
        }
      }
    };

    const draw = () => {
      frameId = 0;
      context.clearRect(0, 0, width, height);
      context.fillStyle = color;
      context.beginPath();
      for (let index = 0; index < dots.length; index += 1) {
        const dot = dots[index];
        const open = smoothstep(dot.start * 0.7, dot.start * 0.7 + 0.3, state.reveal);
        const radius = dot.radius * open;
        if (radius < 0.25) continue;
        context.moveTo(dot.x + radius, dot.y);
        context.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
      }
      context.fill();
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
      build();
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
        tween = gsap.to(state, { reveal: 1, duration: 1.8, delay: 0.2, ease: 'power2.out', onUpdate: requestDraw });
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
