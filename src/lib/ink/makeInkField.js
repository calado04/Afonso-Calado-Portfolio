import { smoothstep } from '../../components/background/fields';

import { buildField, INK_EDGE } from './inkField';

/**
 * Generator for the ink figures (run by hand, not on the site): photo → ink field PNG in src/assets/ink/.
 * The site only loads those PNGs, so nothing heavy runs on page load and every browser shows the same shape.
 * To add or redo a figure: with `npm run dev` open, run in the browser console
 *   const { makeInkPng } = await import('/src/lib/ink/makeInkField.js');
 *   const url = await makeInkPng('/src/assets/snowboard-portrait.jpg');
 * and save the data URL as a PNG in src/assets/ink/.
 */

/** Largest side of the ink field, in pixels. */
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

/** Ink field for a photo, as a grayscale PNG data URL (field 0 … 1 → 0 … 255). */
export const makeInkPng = async (url, { close = 0, head = 0 } = {}) => {
  const image = new Image();
  image.src = url;
  await image.decode();
  const crop = findCrop(image);
  const scale = INK_SIZE / Math.max(crop.width, crop.height);
  const cols = Math.round(crop.width * scale);
  const rows = Math.round(crop.height * scale);
  const field = buildField(readMask(image, crop.x, crop.y, crop.width, crop.height, cols, rows), cols, rows, close, head);
  const out = document.createElement('canvas');
  out.width = cols;
  out.height = rows;
  const context = out.getContext('2d');
  const pixels = context.createImageData(cols, rows);
  for (let index = 0; index < field.length; index += 1) {
    // Below the final threshold nothing ever shows: store 0 there, so the PNG compresses well.
    const level = field[index] < INK_EDGE - 0.02 ? 0 : Math.max(0, Math.min(255, Math.round(field[index] * 255)));
    pixels.data.set([level, level, level, 255], index * 4);
  }
  context.putImageData(pixels, 0, 0);
  return out.toDataURL('image/png');
};
