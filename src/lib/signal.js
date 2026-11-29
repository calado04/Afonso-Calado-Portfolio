/**
 * Shared, mutable background state.
 *
 * GSAP ScrollTrigger WRITES `progress` (0 = dotted sky, 1 = soft glow);
 * the background canvas READS it every frame. A plain object instead of
 * React state means scrolling never triggers a re-render.
 */
export const signal = {
  progress: 0,
};
