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
      busy = false;
      pump();
    };
    worker.onerror = () => {
      failed = true;
      worker = null;
      // Finish anything still waiting on the main thread.
      for (const job of pending.values()) job.resolve(buildField(job.mask, job.cols, job.rows, job.close, job.head));
      pending.clear();
      busy = false;
      pump();
    };
  } catch {
    failed = true;
  }
  return worker;
};

// One job at a time, so a priority figure (the hero) can jump the queue.
const queue = [];
let busy = false;

const pump = () => {
  if (busy || !queue.length) return;
  const job = queue.shift();
  const target = getWorker();
  if (!target) {
    job.resolve(buildField(job.mask, job.cols, job.rows, job.close, job.head));
    pump();
    return;
  }
  busy = true;
  const id = nextId++;
  // Keep a copy for the fallback: the worker gets the original buffer.
  pending.set(id, { ...job, mask: job.mask.slice() });
  target.postMessage({ id, mask: job.mask, cols: job.cols, rows: job.rows, close: job.close, head: job.head }, [job.mask.buffer]);
};

/** Resolves with the ink field for a figure mask. `first` puts it at the front of the queue. */
export const buildInk = (mask, cols, rows, close = 0, head = 0, first = false) =>
  new Promise((resolve) => {
    const job = { resolve, mask, cols, rows, close, head };
    if (first) queue.unshift(job);
    else queue.push(job);
    pump();
  });
