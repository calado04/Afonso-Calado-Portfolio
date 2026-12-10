import { buildField } from './inkField';

/** Builds SubjectHalftone ink fields off the main thread. */
self.onmessage = ({ data: { id, mask, cols, rows, close, head } }) => {
  const field = buildField(mask, cols, rows, close, head);
  self.postMessage({ id, field }, [field.buffer]);
};
