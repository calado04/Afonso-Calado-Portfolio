import carve from './carve.png';
import portrait from './portrait.png';
import ride from './ride.png';

/**
 * Pre-rendered ink fields for SubjectHalftone (made by src/lib/ink/makeInkField.js from the snowboard photos).
 * `ratio` is width / height of the PNG, so the canvas has its final size before the image decodes.
 */
export const ink = {
  portrait: { field: portrait, ratio: 457 / 640 },
  carve: { field: carve, ratio: 640 / 602 },
  ride: { field: ride, ratio: 384 / 640 },
};
