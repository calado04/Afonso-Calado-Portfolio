"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useInView, usePageVisible } from "@/lib/hooks";
import { useT } from "@/lib/i18n/client";

// The opening photo hero, as on the live site: full-bleed industrial photos that crossfade
// every 14 s, a large headline bottom-left and the description and call to action bottom-right.
// A slide bar at the bottom names each scene and shows the time left; clicking it jumps there.
// Rotation pauses off screen, in a hidden tab, and for visitors who prefer reduced motion.

type Slide = { name: string; label: string };

const SLIDES: Slide[] = [
  { name: "refinery-blue-hour-v2", label: "Refinery" },
  { name: "wind-farm-blue-dusk", label: "Wind farm" },
  { name: "rail-blue-hour", label: "Rail depot" },
];
const HOLD_MS = 14000;
const FADE_MS = 4200;

export default function Hero() {
  const t = useT();
  const section = useRef<HTMLElement>(null);
  const parallax = useRef<HTMLDivElement>(null);
  const inView = useInView(section, 0);
  const pageVisible = usePageVisible();
  const [reduce, setReduce] = useState(true);
  const [index, setIndex] = useState(0);
  const [cycle, setCycle] = useState(0); // restarts timer and progress after a click
  const [mounted, setMounted] = useState(1); // how many slides are in the DOM
  const rotating = !reduce && inView && pageVisible;

  useEffect(() => setReduce(matchMedia("(prefers-reduced-motion: reduce)").matches), []);

  // Mount the next slide shortly after the current one is showing, so it is loaded before its turn.
  useEffect(() => {
    const id = setTimeout(() => setMounted((m) => Math.min(SLIDES.length, Math.max(m, index + 2))), 1800);
    return () => clearTimeout(id);
  }, [index]);

  // Advance, resuming where a pause left off so the slide bar and the timer stay in step.
  const elapsed = useRef(0);
  useEffect(() => {
    elapsed.current = 0;
  }, [index, cycle]);
  useEffect(() => {
    if (!rotating) return;
    const started = performance.now();
    const id = setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), Math.max(0, HOLD_MS - elapsed.current));
    return () => {
      clearTimeout(id);
      elapsed.current += performance.now() - started;
    };
  }, [rotating, index, cycle]);

  const go = (i: number) => {
    setMounted((m) => Math.max(m, i + 1));
    setIndex(i);
    setCycle((c) => c + 1);
  };

  // On scroll, the photo drifts up slightly (0 to -45px over the first 900px) and the hero
  // dims and lifts away (--hp, 0 to 1) while the brand band slides up over it.
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (parallax.current)
          parallax.current.style.transform = `translate3d(0, ${(-45 * Math.min(1, scrollY / 900)).toFixed(1)}px, 0)`;
        section.current?.style.setProperty("--hp", Math.min(1, Math.max(0, scrollY / (innerHeight * 0.6))).toFixed(3));
      });
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
    };
  }, [reduce]);

  // The headline is set in three fixed lines per language ("|" marks the breaks), never more.
  const lines = t("Keep your|operation|moving").split("|");
  let wordIndex = 0;

  return (
    // The wrapper is taller than the hero, so the hero holds still (sticky) while the next
    // section scrolls up over it.
    <div className="hero-wrap">
      <section
        className={rotating ? "hero-photo rotating" : "hero-photo"}
        id="hero"
        ref={section}
        aria-labelledby="hero-title"
        style={{ "--hold": `${HOLD_MS}ms` } as CSSProperties}
      >
        <div className="hero-bg">
          <div className="hero-bg-parallax" ref={parallax}>
            {SLIDES.slice(0, mounted).map((s, i) => (
              <picture
                key={s.name}
                className={i === index ? "hero-slide on" : "hero-slide"}
                style={{ transitionDuration: reduce ? "0ms" : `${FADE_MS}ms` }}
                aria-hidden="true"
              >
                <source media="(max-width: 760px)" type="image/avif" srcSet={`images/hero/${s.name}-mobile.avif`} />
                <source
                  type="image/avif"
                  srcSet={`images/hero/${s.name}-960.avif 960w, images/hero/${s.name}-1672.avif 1672w`}
                  sizes="max(100vw, calc(177.7vh + 107px))"
                />
                <img
                  src={`images/hero/${s.name}.webp`}
                  width={1672}
                  height={941}
                  alt=""
                  decoding="async"
                  fetchPriority={i === 0 ? "high" : "low"}
                />
              </picture>
            ))}
            <div className="hero-shade" aria-hidden="true" />
          </div>
        </div>

        <div className="wrap hero-layout">
          <div className="hero-copy">
            <h1 id="hero-title" className="hero-title" aria-label={lines.join(" ")}>
              {lines.map((line, li) => {
                const ws = line.split(" ");
                return (
                  <span className="hero-line" key={li} aria-hidden="true">
                    {ws.map((w, i) => {
                      const last = li === lines.length - 1 && i === ws.length - 1;
                      return (
                        <span
                          key={i}
                          className={last ? "hero-word acc" : "hero-word"}
                          style={{ animationDelay: `${120 + wordIndex++ * 90}ms` }}
                        >
                          {w}
                          {i < ws.length - 1 ? " " : ""}
                        </span>
                      );
                    })}
                  </span>
                );
              })}
            </h1>
          </div>
          <div className="hero-support">
            <p>{t("Machine health, spare parts and technician schedules in one maintenance system")}</p>
            <a className="hero-link" href="#how">
              {t("See how it works")}
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 5v14" />
                <path d="m19 12-7 7-7-7" />
              </svg>
            </a>
          </div>
        </div>

        <div className="wrap hero-slidebar" role="group" aria-label={t("Scenes")}>
          {SLIDES.map((s, i) => (
            <button
              key={s.name}
              type="button"
              className={i === index ? "on" : undefined}
              aria-pressed={i === index}
              onClick={() => go(i)}
            >
              <span className="hero-bar">{i === index && !reduce && <i key={`${index}-${cycle}`} />}</span>
              <span className="hero-bar-label">
                <small>{String(i + 1).padStart(2, "0")}</small>
                {t(s.label)}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
