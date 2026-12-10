import { hash2, lerp } from '../../components/background/fields';

/** Ink field for SubjectHalftone: turns the figure mask into the blobby, torn-edged ink shape.
 * Pure maths, no DOM: it runs inside inkWorker.js (and on the main thread if workers are missing). */

/** Blur on the mask, as a share of its width: rounds the figure into a fat, blobby shape. */
export const SOFTEN = 0.012;

/** Final ink threshold on the field (lower = fatter figure). */
export const INK_EDGE = 0.42;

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
    // Specks are about 1% of the body. Keep bigger pieces: Safari can split the helmet off at the goggle band (about 3%).
    if (region.inside && region.size < biggest * 0.02) field[index] = 0;
    if (!region.inside && !region.border && region.size < biggest * 0.04) field[index] = 1;
  }
  // Ink next to a filled hole sits just above the threshold, which drew a faint outline of the old hole.
  // Push everything within a few pixels of a filled hole to full ink.
  const filled = new Float32Array(cols * rows);
  for (let index = 0; index < field.length; index += 1) {
    const region = regions[labels[index]];
    filled[index] = !region.inside && !region.border && region.size < biggest * 0.04 ? 1 : 0;
  }
  boxBlur(filled, cols, rows, 3, 1);
  for (let index = 0; index < field.length; index += 1) {
    if (filled[index] > 0 && field[index] >= INK_EDGE - 0.1) field[index] = 1;
  }
};

/** Fills each row and column solid between its first and last ink, in the top `share` of the figure (closes gaps in the head). */
const fillHead = (field, cols, rows, share) => {
  let first = -1;
  let last = -1;
  for (let y = 0; y < rows && first < 0; y += 1) {
    for (let x = 0; x < cols; x += 1) if (field[y * cols + x] >= INK_EDGE) { first = y; break; }
  }
  for (let y = rows - 1; y >= 0 && last < 0; y -= 1) {
    for (let x = 0; x < cols; x += 1) if (field[y * cols + x] >= INK_EDGE) { last = y; break; }
  }
  if (first < 0) return;
  const end = Math.min(rows, first + Math.round((last - first) * share));
  for (let y = first; y < end; y += 1) {
    let left = -1;
    let right = -1;
    for (let x = 0; x < cols; x += 1) {
      if (field[y * cols + x] < INK_EDGE) continue;
      if (left < 0) left = x;
      right = x;
    }
    for (let x = left + 1; x < right; x += 1) field[y * cols + x] = Math.max(field[y * cols + x], INK_EDGE + 0.06);
  }
  // Same down each column (a bit past the band), for bites that open sideways.
  const bottom = Math.min(rows, end + Math.round((last - first) * 0.1));
  for (let x = 0; x < cols; x += 1) {
    let top = -1;
    let low = -1;
    for (let y = first; y < bottom; y += 1) {
      if (field[y * cols + x] < INK_EDGE) continue;
      if (top < 0) top = y;
      low = y;
    }
    for (let y = top + 1; y < low; y += 1) field[y * cols + x] = Math.max(field[y * cols + x], INK_EDGE + 0.06);
  }
};

/** Grows the ink shape, then shrinks it back: closes notches and gaps narrower than `reach` (share of the width). */
const closeGaps = (field, cols, rows, reach) => {
  const closed = new Float32Array(cols * rows);
  for (let index = 0; index < closed.length; index += 1) closed[index] = field[index] >= INK_EDGE ? 1 : 0;
  const radius = Math.max(1, Math.round(cols * reach));
  boxBlur(closed, cols, rows, radius, 2);
  for (let index = 0; index < closed.length; index += 1) closed[index] = closed[index] > 0.1 ? 1 : 0;
  boxBlur(closed, cols, rows, radius, 2);
  for (let index = 0; index < closed.length; index += 1) {
    if (closed[index] > 0.9) field[index] = Math.max(field[index], INK_EDGE + 0.06);
  }
};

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

/** Builds the ink field from a figure mask (0 … 1 per pixel). */
export const buildField = (mask, cols, rows, close = 0, head = 0) => {
  boxBlur(mask, cols, rows, Math.max(1, Math.round(cols * SOFTEN)), 3);

  // Ink field: the blurred mask, nudged by noise at two scales so the edge comes out torn.
  const field = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      // Only broad wobble: fine grain left white specks along the edge.
      const rough = (noise(x / 26, y / 26) - 0.5) * 0.2 + (noise(x / 9, y / 9) - 0.5) * 0.06;
      field[y * cols + x] = mask[y * cols + x] + rough;
    }
  }
  tidy(field, cols, rows);
  // Optional: close gaps (e.g. between head and hand), then tidy again for any new holes.
  if (close > 0) closeGaps(field, cols, rows, close);
  if (head > 0) {
    fillHead(field, cols, rows, head);
    // Round off the straight edges the fill leaves.
    boxBlur(field, cols, rows, Math.max(1, Math.round(cols * 0.012)), 2);
  }
  if (close > 0 || head > 0) tidy(field, cols, rows);

  return field;
};
