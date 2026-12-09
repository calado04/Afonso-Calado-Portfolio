/**
 * Shared, mutable background state.
 *
 * `progress` (0 = dotted sky, 1 = soft glow) is read by the background canvas every frame.
 * Every page now sits on the soft glow, so it stays at 1; the white headline covers it on home.
 * A plain object instead of React state means changes never trigger a re-render.
 */
export const signal = {
  progress: 1,
};
