"use client";

import { useT } from "@/lib/i18n/client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";

// The platform carousel: the stepper, sideways scrolling and the arrow keys all move the
// same track. It advances every 7 s while on screen, until the visitor takes over.
export default function Carousel({ steps, children }: { steps: string[]; children: ReactNode }) {
  const t = useT();
  const car = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(0); // fractional slide position, follows the scroll
  const [user, setUser] = useState(false);
  const visible = useInView(car, 0.4);
  const reduce = useReducedMotion();
  const idx = Math.round(pos);
  const n = steps.length;

  const go = useCallback(
    (k: number, byUser: boolean) => {
      const t = track.current;
      if (!t) return;
      if (byUser) setUser(true);
      const next = (k + n) % n;
      t.scrollTo({ left: next * t.clientWidth, behavior: reduce ? "auto" : "smooth" });
    },
    [n, reduce],
  );

  useEffect(() => {
    const t = track.current;
    if (!t) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setPos(t.scrollLeft / t.clientWidth));
    };
    const onResize = () => t.scrollTo({ left: Math.round(t.scrollLeft / t.clientWidth) * t.clientWidth });
    t.addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      t.removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    if (user || !visible || reduce) return;
    const timer = setTimeout(() => go(idx + 1, false), 7000);
    return () => clearTimeout(timer);
  }, [user, visible, reduce, idx, go]);

  return (
    <div className="car" id="car" ref={car}>
      <div className="stepper" role="tablist" aria-label={t("The loop")}>
        {steps.map((label, k) => (
          <button
            key={label}
            className="stp"
            role="tab"
            aria-selected={k === idx}
            aria-controls={`slide-${k}`}
            tabIndex={k === idx ? 0 : -1}
            style={{ "--f": Math.max(0, Math.min(1, pos - k + 1)).toFixed(3) } as CSSProperties}
            onClick={() => go(k, true)}
          >
            <b>{label}</b>
            <i className="stp-fill" />
          </button>
        ))}
      </div>
      <div
        className="track"
        id="track"
        ref={track}
        tabIndex={0}
        aria-label={t("Steps of the loop, scroll sideways")}
        onPointerDown={() => setUser(true)}
        onKeyDown={(e) => {
          const d = ({ ArrowRight: 1, ArrowLeft: -1 } as Record<string, number>)[e.key];
          if (d) {
            e.preventDefault();
            go(idx + d, true);
          }
        }}
      >
        {children}
      </div>
    </div>
  );
}
