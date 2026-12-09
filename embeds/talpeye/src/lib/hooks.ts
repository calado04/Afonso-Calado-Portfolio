"use client";

import { useEffect, useState, type RefObject } from "react";

/** True when the visitor asked for reduced motion. False during server render. */
export function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduce;
}

/** Tracks whether an element is on screen. With `once`, stays true after the first sighting. */
export function useInView(ref: RefObject<Element | null>, threshold = 0, once = false) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (once && e.isIntersecting) io.disconnect();
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold, once]);
  return inView;
}

/** True while the tab is visible. */
export function usePageVisible() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const on = () => setVisible(!document.hidden);
    on();
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
  return visible;
}

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Tabs that advance on their own every `ms` while on screen, until the visitor picks one.
 * Each tab's progress bar restarts on every change (keyed by `cycle`).
 */
export function useAutoTabs(count: number, ms: number, root: RefObject<Element | null>) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(false);
  const [cycle, setCycle] = useState(0);
  const reduce = useReducedMotion();
  const visible = useInView(root, 0.3);
  const running = !picked && !reduce && visible;

  const show = (n: number, byUser = false) => {
    if (byUser) setPicked(true);
    setI(n);
    setCycle((c) => c + 1);
  };

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => {
      setI((n) => (n + 1) % count);
      setCycle((c) => c + 1);
    }, ms);
    return () => clearTimeout(t);
  }, [running, i, cycle, count, ms]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const d = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
    if (!d) return;
    e.preventDefault();
    const n = (i + d + count) % count;
    show(n, true);
    (e.currentTarget.querySelectorAll('[role="tab"]')[n] as HTMLElement | undefined)?.focus();
  };

  return { i, show, onKeyDown, running, barKey: `${cycle}-${running}` };
}
