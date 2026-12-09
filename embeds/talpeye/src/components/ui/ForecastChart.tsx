"use client";

import { useT } from "@/lib/i18n/client";

import { useRef } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";

// 14 days of oil temperature and a 7-day forecast band. The reading line draws in when it scrolls into view.
const R = [58, 59, 58, 61, 62, 61, 64, 63, 67, 68, 67, 71, 73, 74, 78];
const F = [
  [0, 78, 78, 78],
  [1, 75.4, 76.8, 79.4],
  [2, 77.2, 79.4, 82],
  [3, 77.4, 80.8, 84],
  [4, 75.7, 79.6, 83.7],
  [5, 77.2, 82.2, 86.3],
  [6, 78, 83.4, 88.2],
  [7, 77, 83, 89],
];
const W = 640,
  H = 220,
  L = 38,
  Rr = 14,
  T = 14,
  B = 26,
  LO = 45,
  HI = 95;
const DAYS = R.length - 1 + 7;
const x = (i: number) => L + ((W - L - Rr) * i) / DAYS;
const y = (v: number) => T + (H - T - B) * (1 - (v - LO) / (HI - LO));
const txt = { fontSize: 11, fill: "#555962", fontFamily: "TeX Gyre Heros, Helvetica, Arial" } as const;
const O = R.length - 1;
const line = R.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
const band =
  F.map(([d, , , u], i) => `${i ? "L" : "M"}${x(O + d)},${y(u)}`).join("") +
  [...F]
    .reverse()
    .map(([d, l]) => `L${x(O + d)},${y(l)}`)
    .join("") +
  "Z";
const expected = F.map(([d, , e], i) => `${i ? "L" : "M"}${x(O + d)},${y(e)}`).join("");

export default function ForecastChart() {
  const t = useT();
  const ref = useRef<SVGSVGElement>(null);
  const seen = useInView(ref, 0.4, true);
  const reduce = useReducedMotion();
  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      style={{ display: "block", width: "100%", height: "auto" }}
      aria-label={t("14 days of readings and a 7-day forecast band")}
    >
      {[50, 70, 90].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - Rr} y1={y(v)} y2={y(v)} stroke="#EBEDF0" />
          <text x={L - 8} y={y(v) + 4} textAnchor="end" {...txt}>
            {v}
          </text>
        </g>
      ))}
      <rect x={L} width={W - L - Rr} y={y(64)} height={y(52) - y(64)} fill="#1F9D57" opacity=".07" />
      <line x1={L} x2={W - Rr} y1={y(85)} y2={y(85)} stroke="#D4351C" strokeDasharray="4 4" />
      <text x={L + 8} y={y(85) - 6} {...txt}>
        {t("Act limit 85 °C")}
      </text>
      <text x={L + 8} y={y(52) + 15} {...txt}>
        {t("Normal 52 to 64 °C")}
      </text>
      <line x1={x(6)} x2={x(6)} y1={T} y2={H - B} stroke="#9AA3B2" strokeDasharray="2 4" />
      <text x={x(6) + 6} y={T + 10} {...txt}>
        {t("Left normal, Mon 4")}
      </text>
      <path d={band} fill="#2D5BFF" fillOpacity=".1" />
      <path d={expected} fill="none" stroke="#2D5BFF" strokeWidth="2" strokeDasharray="5 6" />
      <line x1={x(O)} x2={x(O)} y1={T} y2={H - B} stroke="#15171C" strokeDasharray="2 3" opacity=".5" />
      <text x={x(O)} y={H - 8} textAnchor="middle" {...txt}>
        {t("Now")}
      </text>
      <text x={W - Rr} y={H - 8} textAnchor="end" {...txt}>
        {t("+7 days")}
      </text>
      <text x={L} y={H - 8} {...txt}>
        {t("−14 days")}
      </text>
      <path
        d={line}
        fill="none"
        stroke="#15171C"
        strokeWidth="2.2"
        strokeLinejoin="round"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={seen || reduce ? 0 : 1}
        style={{ transition: "stroke-dashoffset 1.6s cubic-bezier(.31,.325,0,.92)" }}
      />
      <circle cx={x(O)} cy={y(78)} r="4.5" fill="#2D5BFF" />
    </svg>
  );
}
