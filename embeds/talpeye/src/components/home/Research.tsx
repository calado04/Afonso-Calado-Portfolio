"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useInView, usePageVisible } from "@/lib/hooks";
import { useT } from "@/lib/i18n/client";
import { MARK_PATH, MARK_VIEWBOX } from "@/lib/brand";

// Proof as a slideshow: one company at a time. Left, who it is, what failed and the lead
// time; right, a chart of that machine's signal on a time axis of days before the confirmed
// failure. The signal holds inside its normal band, Talpeye's warning (the brain mark) lands,
// then the signal climbs to the failure at the right edge; the shaded window is the time the
// team had to act. Company tabs below switch slides and show the autoplay progress.
// Each slide plays back like live data: the signal arrives, the warning fires, the failure lands.
// Autoplay pauses on hover or focus, off screen, in a hidden tab and for reduced motion.
// Traces are illustrative; lead times are the published results.

type Case = {
  org: string;
  logo: string;
  logoH: number;
  sector: string;
  days: number; // lead time used for the chart position
  value: number; // number shown
  unit: "days" | "weeks";
  approx?: boolean;
  median?: boolean;
  seed: number;
  kind: "cycles" | "vibration" | "regimes" | "wear";
  signal: string;
  what: string;
  data: string;
};

const CASES: Case[] = [
  {
    org: "Metro do Porto",
    kind: "cycles",
    signal: "Compressor readings",
    seed: 3,
    logo: "images/logo-metro-do-porto.svg",
    logoH: 30,
    sector: "Rail",
    days: 10,
    value: 10,
    unit: "days",
    what: "Oil leak in a metro-train air compressor",
    data: "MetroPT-3, metro-train compressors",
  },
  {
    org: "EDP",
    kind: "vibration",
    signal: "Bearing vibration",
    seed: 7,
    logo: "images/logo-edp.svg",
    logoH: 26,
    sector: "Wind energy",
    days: 28,
    value: 4,
    unit: "weeks",
    approx: true,
    what: "Bearing failures in wind turbines",
    data: "Onshore wind farm",
  },
  {
    org: "Petrobras",
    kind: "regimes",
    signal: "Well pressure",
    seed: 11,
    logo: "images/logo-petrobras.svg",
    logoH: 18,
    sector: "Oil & gas",
    days: 14,
    value: 2,
    unit: "weeks",
    approx: true,
    what: "Faults in subsea oil wells",
    data: "3W, offshore wells",
  },
  {
    org: "Scania",
    kind: "wear",
    signal: "Wear indicator",
    seed: 5,
    logo: "images/logo-scania.svg",
    logoH: 16,
    sector: "Truck fleets",
    days: 114,
    value: 114,
    unit: "days",
    median: true,
    what: "Median warning of component wear on trucks",
    data: "Component X, truck fleet",
  },
];

const HOLD_MS = 9000;

// Chart geometry (SVG units). All companies share one time axis: days before the confirmed
// failure on a log scale (150 days to 0), so each warning lands where it really came, from
// Scania's 114 days at the far left to Metro do Porto's 10 days past the middle.
const W = 640;
const H = 270;
const TOP = 52;
const BASE = 180; // centre of the normal band
const AX = 222; // axis line
const PLAY_MS = 1400; // the playback: cursor runs from left to right in this time
const LOGMAX = Math.log(151);
const xAt = (d: number) => W * (1 - Math.log(d + 1) / LOGMAX);
const TICKS = [120, 60, 30, 14, 7];

/** Illustrative signal for each kind of failure: steady inside the normal band, then the
 *  pattern that kind of fault shows as it develops, from the warning to the failure. */
function series(c: Case) {
  const xw = xAt(c.days);
  const N = 96;
  let r = c.seed * 9301 + 49297;
  const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280 - 0.5;
  const rise = BASE - TOP - 14;
  const pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const x = (i / N) * W;
    const u = x <= xw ? 0 : (x - xw) / (W - xw); // 0 at the warning, 1 at the failure
    let y = BASE + rnd() * 10 + Math.sin(i * 0.8 + c.seed) * 3;
    if (c.kind === "cycles") {
      // compressor cycles: spikes that grow taller and more frequent
      y -=
        u * rise * 0.45 +
        (i % 6 === 0 ? u * rise * 0.55 : 0) +
        Math.pow(u, 3) * rise * 0.2;
    } else if (c.kind === "vibration") {
      // bearing vibration: oscillation whose amplitude keeps widening
      y -= Math.pow(u, 1.4) * rise * 0.6 + Math.sin(i * 1.9) * u * rise * 0.32;
    } else if (c.kind === "regimes") {
      // well pressure: steps between regimes, then a sharp final climb
      y -= Math.floor(u * 3.99) * rise * 0.18 + Math.pow(u, 6) * rise * 0.42;
    } else {
      // wear: a slow, steady drift over a long time
      y -= u * rise * 0.85 + rnd() * u * 10;
    }
    pts.push([x, Math.max(TOP - 6, y)]);
  }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += ` Q${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L${last[0].toFixed(1)},${last[1].toFixed(1)}`;
  return { line: d, area: `${d} L${W},${AX} L0,${AX} Z`, xw };
}

// Playback: the axis draws in and a "now" cursor sweeps left to right revealing the signal,
// the baseline band and each day mark as it arrives. When it
// reaches the warning point the brain fires and the window starts filling behind the cursor;
// when it reaches the right edge the failure lands.
function Chart({ c }: { c: Case }) {
  const t = useT();
  const { line, area, xw } = series(c);
  const at = (xw / W) * PLAY_MS;
  const gid = `rs-g-${c.seed}`;
  const cid = `rs-c-${c.seed}`;
  return (
    <svg
      className="rs-chart"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${t(c.what)}: ${c.value} ${t(c.unit)} ${t("early")}`}
      style={
        {
          "--play": `${PLAY_MS}ms`,
          "--at": `${at}ms`,
          "--rest": `${PLAY_MS - at}ms`,
        } as CSSProperties
      }
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6C8DFF" stopOpacity=".35" />
          <stop offset="1" stopColor="#6C8DFF" stopOpacity="0" />
        </linearGradient>
        <clipPath id={cid}>
          <rect className="rs-reveal" x={0} y={0} width={W} height={H} />
        </clipPath>
      </defs>
      <text className="rs-sig" x={W} y={14}>
        {t(c.signal)}
      </text>
      <rect
        className="rs-window"
        x={xw}
        y={TOP - 10}
        width={W - xw}
        height={AX - TOP + 10}
      />
      <rect className="rs-band" x={0} y={BASE - 14} width={xw} height={28} />
      <g clipPath={`url(#${cid})`}>
        <path className="rs-area" d={area} fill={`url(#${gid})`} />
        <path className="rs-line" d={line} />
      </g>
      <line className="rs-axis" x1={0} y1={AX} x2={W} y2={AX} />
      {TICKS.map((d, k) => (
        <g
          key={d}
          className={`rs-tick t${k}`}
          style={{ "--d": `${(xAt(d) / W) * PLAY_MS}ms` } as CSSProperties}
        >
          <line x1={xAt(d)} y1={AX} x2={xAt(d)} y2={AX + 5} />
          <text x={xAt(d)} y={AX + 22}>
            −{d}
            {d === 120 ? ` ${t("days")}` : ""}
          </text>
        </g>
      ))}
      <line className="rs-now" x1={0} y1={TOP - 10} x2={0} y2={AX} />
      <line className="rs-fail" x1={W - 1} y1={TOP - 10} x2={W - 1} y2={AX} />
      <text className="rs-fail-t" x={W - 1} y={AX + 22}>
        {t("Failure")}
      </text>
      <line className="rs-warn" x1={xw} y1={TOP} x2={xw} y2={AX} />
      <g className="rs-brain" transform={`translate(${xw} ${TOP})`}>
        <circle className="rs-ping" r={15} />
        <circle r={15} />
        <svg x={-9.5} y={-8} width={19} height={16} viewBox={MARK_VIEWBOX}>
          <path d={MARK_PATH} />
        </svg>
        <text
          y={-24}
          x={xw < W * 0.15 ? -15 : 0}
          className={xw < W * 0.15 ? "start" : undefined}
        >
          {t("Talpeye warning")}
        </text>
      </g>
    </svg>
  );
}

/** Counts up to `to` whenever `key` changes. */
function useCount(to: number, key: number) {
  const [v, setV] = useState(to);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setV(to);
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      // Clamp at 0 too: a throttled frame can carry a timestamp older than t0, which sent the count negative.
      const p = Math.min(1, Math.max(0, (now - t0) / 1100));
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, key]);
  return v;
}

export default function Research() {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, 0.3);
  const pageVisible = usePageVisible();
  const [i, setI] = useState(0);
  const [tick, setTick] = useState(0); // bumps on every slide change, restarts animations
  const [hold, setHold] = useState(false);
  const [reduce, setReduce] = useState(true);
  useEffect(
    () => setReduce(matchMedia("(prefers-reduced-motion: reduce)").matches),
    [],
  );
  const playing = inView && pageVisible && !hold && !reduce;
  // Replay the current slide the first time the panel comes into view, so the playback is seen.
  const shown = useRef(false);
  useEffect(() => {
    if (inView && !shown.current) {
      shown.current = true;
      setTick((k) => k + 1);
    }
  }, [inView]);

  const go = (n: number) => {
    setI((n + CASES.length) % CASES.length);
    setTick((k) => k + 1);
  };
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => go(i + 1), HOLD_MS);
    return () => clearTimeout(id);
  }, [playing, i, tick]);

  const c = CASES[i];
  const n = useCount(c.value, tick);

  return (
    <section id="research" className="band fmband">
      <div className="wrap">
        <div className="sec">
          <b>{t("Research")}</b>
          <span>{t("Tested on real failures")}</span>
        </div>
        <div className="shead">
          <h2>
            {t(
              "We tested our model on the machine data of four industrial companies",
            )}
          </h2>
          <p>
            {t(
              "Metro do Porto, EDP, Petrobras and Scania each published sensor data with confirmed failures. These are the warning times our zero-shot model found in it, without training on those machines first.",
            )}
          </p>
        </div>

        <div
          className={playing ? "rs playing" : "rs"}
          ref={box}
          onMouseEnter={() => setHold(true)}
          onMouseLeave={() => setHold(false)}
          onFocus={() => setHold(true)}
          onBlur={() => setHold(false)}
          style={{ "--hold": `${HOLD_MS}ms` } as CSSProperties}
          aria-roledescription="carousel"
          aria-label={t("Research results")}
        >
          <div className="rs-slide" key={tick} aria-live="polite">
            <div className="rs-info">
              <div className="rs-who">
                <img
                  src={c.logo}
                  alt={c.org}
                  style={{ height: c.logoH * 1.15 }}
                />
                <span>{t(c.sector)}</span>
              </div>
              <div className="rs-num">
                <b>
                  {c.approx && "~"}
                  {n}
                </b>
                <span>
                  {t(c.unit)} {t("early")}
                  {c.median && <small>{t("median")}</small>}
                </span>
              </div>
              <p className="rs-what">
                {t(c.what)}
                <small>{t(c.data)}</small>
              </p>
            </div>
            <Chart c={c} />
          </div>

          <div className="rs-nav">
            <div className="rs-tabs" role="tablist" aria-label={t("Companies")}>
              {CASES.map((k, j) => (
                <button
                  key={k.org}
                  type="button"
                  role="tab"
                  aria-selected={j === i}
                  className={j === i ? "on" : undefined}
                  onClick={() => go(j)}
                >
                  <img
                    src={k.logo}
                    alt={k.org}
                    style={{ height: k.logoH * 0.8 }}
                  />
                  <i>{j === i && <em key={tick} />}</i>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="pr-note">
          {t(
            "These organisations published the data under CC-BY 4.0; they are not customers. Your own numbers come from a pilot on your data.",
          )}{" "}
          {t(
            "Signal traces are illustrative; warning times are the published results.",
          )}
        </p>

        <Link className="btn ghost-dark" href={t.href("/research")}>
          {t("How the model works")} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
