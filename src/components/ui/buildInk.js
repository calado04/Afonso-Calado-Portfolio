import { buildField } from './inkField';
import InkWorker from './inkWorker.js?worker&inline';

/** One shared worker for every figure; falls back to the main thread if workers are unavailable. */
let worker = null;
let failed = false;
let nextId = 0;
const pending = new Map();

const getWorker = () => {
  if (worker || failed) return worker;
  try {
    worker = new InkWorker();
    worker.onmessage = ({ data: { id, field } }) => {
      pending.get(id)?.resolve(field);
      pending.delete(id);
    };
    worker.onerror = () => {
      failed = true;
      worker = null;
      // Finish anything still waiting on the main thread.
      for (const job of pending.values()) job.resolve(buildField(job.mask, job.cols, job.rows, job.close, job.head));
      pending.clear();
    };
  } catch {
    failed = true;
  }
  return worker;
};

/** Resolves with the ink field for a figure mask. */
export const buildInk = (mask, cols, rows, close = 0, head = 0) => {
  const target = getWorker();
  if (!target) return Promise.resolve(buildField(mask, cols, rows, close, head));
  return new Promise((resolve) => {
    const id = nextId++;
    // Keep a copy for the fallback: the worker gets the original buffer.
    pending.set(id, { resolve, mask: mask.slice(), cols, rows, close, head });
    target.postMessage({ id, mask, cols, rows, close, head }, [mask.buffer]);
  });
};
