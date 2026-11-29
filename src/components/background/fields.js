/**
 * Pure math for the background — no DOM.
 * `cloudDensity` maps a point to 0 (inside a cloud) … 1 (open sky).
 */

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export const lerp = (a, b, t) => a + (b - a) * t;

export const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/** Integer hash → [0, 1). */
export const hash2 = (x, y) => {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Smooth 2D value noise. */
const valueNoise = (x, y) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);

  return lerp(lerp(a, b, u), lerp(c, d, u), v);
};

/** Fractal noise, 4 octaves, normalised to ~[0, 1]. */
const fbm = (x, y) => {
  let sum = 0;
  let amplitude = 0.5;
  let frequency = 1;

  for (let octave = 0; octave < 4; octave += 1) {
    sum += amplitude * valueNoise(x * frequency, y * frequency);
    frequency *= 2.03;
    amplitude *= 0.5;
  }

  return sum / 0.9375;
};

/**
 * Sky vs clouds, inspired by the dotted-sky reference.
 * Clouds gather along the bottom and peek in at the top.
 */
export const cloudDensity = (x, y, width, height, time) => {
  const yNorm = y / height;
  const bias = smoothstep(0.55, 1.05, yNorm) * 0.3 + (1 - smoothstep(0, 0.22, yNorm)) * 0.18;

  const shape = fbm(x * 0.0032 + time * 0.02, y * 0.006 - time * 0.006) + bias;
  const cloud = smoothstep(0.56, 0.68, shape);

  // A little shading keeps some small dots inside the clouds.
  const shade = fbm(x * 0.011 + 11.7, y * 0.011 - time * 0.03);
  const inside = 0.35 * smoothstep(0.45, 0.8, shade) * (1 - smoothstep(0.68, 0.9, shape));

  return lerp(1, inside, cloud);
};
