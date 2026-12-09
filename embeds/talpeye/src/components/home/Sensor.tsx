"use client";

import { useT } from "@/lib/i18n/client";

import { useEffect, useRef, useState } from "react";
import { useAutoTabs, useInView, usePageVisible } from "@/lib/hooks";

// The sensor band: four channel tabs beside a 3D stage of a motor with the sensor on it.
const CH = [
  {
    id: "vibration",
    nm: "Vibration, X, Y, Z",
    d: "Three axes. Shows imbalance, misalignment, looseness and bearing wear.",
    base: 2.8,
    unit: "mm/s",
    dg: 1,
    sp: 0.25,
  },
  {
    id: "ultrasound",
    nm: "Ultrasound",
    d: "Hears friction and poor lubrication early, before the vibration changes.",
    base: 41,
    unit: "dBµV",
    dg: 0,
    sp: 1.5,
  },
  {
    id: "flux",
    nm: "Magnetic flux",
    d: "Reads the motor's electrical health and load through the casing.",
    base: 0.42,
    unit: "mT",
    dg: 2,
    sp: 0.02,
  },
  {
    id: "temperature",
    nm: "Temperature",
    d: "Tracks heat in bearings and windings, the slowest and surest sign of trouble.",
    base: 61,
    unit: "°C",
    dg: 0,
    sp: 0.6,
  },
];
const TAB_MS = 6500;

type SensorScene = { setChannel(c: string): void; setRunning(on: boolean): void; dispose(): void };

function reading(k: number, active: number, tick: number) {
  const c = CH[k];
  const drift = c.id === "ultrasound" && k === active ? Math.min(6, tick * 0.08) : 0;
  return (c.base + drift + c.sp * Math.sin(tick * 0.9 + k * 1.7)).toFixed(c.dg);
}

function trace(active: number, tick: number) {
  const N = 48;
  const pts = Array.from({ length: N }, (_, i) => {
    const x = i + tick * 0.6,
      s = active * 2.3 + 1;
    return 0.5 + 0.22 * Math.sin(x * 0.21 + s) + 0.12 * Math.sin(x * 0.67 + s * 2) + 0.06 * Math.sin(x * 1.9 + s * 3);
  });
  return pts.map((v, i) => `${i ? "L" : "M"}${((i / (N - 1)) * 240).toFixed(1)},${((1 - v) * 56).toFixed(1)}`).join("");
}

export default function Sensor() {
  const t = useT();
  const chansRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<SensorScene | null>(null);
  const { i: active, show, onKeyDown, running, barKey } = useAutoTabs(CH.length, TAB_MS, chansRef);
  const inView = useInView(stageRef, 0.2);
  const pageVisible = usePageVisible();
  // null until mounted: still views (reduced motion, phones) get a static stage.
  const [still, setStill] = useState<boolean | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setStill(matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(max-width: 760px)").matches);
  }, []);

  // Latest tab and visibility, for the scene once it has loaded.
  const live = useRef({ active, run: false });
  live.current = { active, run: inView && pageVisible };

  // three.js loads only when this section mounts, never on first paint.
  useEffect(() => {
    if (still === null) return;
    let scene: SensorScene | null = null;
    let cancelled = false;
    import("@/lib/three/sensorScene")
      .then(({ createSensorScene }) => {
        if (cancelled || !canvasRef.current) return;
        scene = createSensorScene(canvasRef.current, { animate: !still });
        sceneRef.current = scene;
        scene.setChannel(CH[live.current.active].id);
        scene.setRunning(live.current.run);
      })
      .catch((e) => console.warn("3D stage unavailable", e));
    return () => {
      cancelled = true;
      scene?.dispose();
      sceneRef.current = null;
    };
  }, [still]);

  useEffect(() => sceneRef.current?.setChannel(CH[active].id), [active]);
  useEffect(() => sceneRef.current?.setRunning(inView && pageVisible), [inView, pageVisible]);

  useEffect(() => {
    if (still !== false || !inView || !pageVisible) return;
    const t = setInterval(() => setTick((n) => n + 1), 260);
    return () => clearInterval(t);
  }, [still, inView, pageVisible]);

  const c = CH[active];
  const line = trace(active, tick);

  return (
    <section id="sensor" className="band">
      <div className="wrap">
        <div className="sec">
          <b>{t("Sensor")}</b>
          <span>{t("Hardware")}</span>
        </div>
        <div className="shead">
          <h2>{t("One sensor, four ways of hearing a machine")}</h2>
          <p>
            {t(
              "For machines that report nothing today. It sits on the motor, bearing or gearbox and reads vibration, ultrasound, magnetic flux and temperature, straight to Talpeye over Wi-Fi with no gateway. Machines already connected through SCADA, a PLC or a historian don't need one.",
            )}
          </p>
        </div>
        <div className="sensor">
          <div
            className="chans"
            role="tablist"
            aria-orientation="vertical"
            aria-label={t("What the sensor measures")}
            id="chans"
            ref={chansRef}
            onKeyDown={onKeyDown}
          >
            {CH.map((ch, k) => (
              <button
                key={ch.id}
                className="chan"
                role="tab"
                id={`ch-${ch.id}`}
                aria-controls="stage"
                aria-selected={k === active}
                tabIndex={k === active ? 0 : -1}
                onClick={() => show(k, true)}
              >
                <span className="r1">
                  <span className="nm">{t(ch.nm)}</span>
                  <span className="v">
                    <span>{reading(k, active, tick)}</span>
                    <small>{ch.unit}</small>
                  </span>
                </span>
                <span className="d">
                  <span>{t(ch.d)}</span>
                </span>
                <i
                  key={barKey}
                  className={running ? "bar run" : "bar"}
                  style={running ? { animationDuration: `${TAB_MS}ms` } : undefined}
                />
              </button>
            ))}
          </div>
          <div className="stage" id="stage" role="tabpanel" ref={stageRef}>
            <canvas id="scene" ref={canvasRef} aria-hidden="true" />
            <div className="hud t">
              <span className="live">
                <i />
                {t("Motor M-1, drive-end bearing, live")}
              </span>
              <span className="alert" hidden={c.id !== "ultrasound"}>
                {t("Friction rising, check lubrication")}
              </span>
            </div>
            <div className="hud b">
              <div className="reading">
                <small>{t(c.nm)}</small>
                <b className="num">
                  <span>{reading(active, active, tick)}</span>
                  <em>{c.unit}</em>
                </b>
              </div>
              <svg className="trace" viewBox="0 0 240 56" preserveAspectRatio="none" aria-hidden="true">
                <path d={line + " L240,56 L0,56 Z"} fill="#7AA3E8" fillOpacity=".1" />
                <path d={line} fill="none" stroke="#7AA3E8" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="note">{t("Illustrative readings. The machine and sensor are drawn in outline.")}</span>
            </div>
          </div>
        </div>
        <ul className="specs">
          <li>
            <b>{t("Wi-Fi")}</b>
            <span>{t("Straight to Talpeye, no gateway")}</span>
          </li>
          <li>
            <b>{t("Up to 5 years")}</b>
            <span>{t("On one battery; we replace units that fail")}</span>
          </li>
          <li>
            <b>{t("ATEX")}</b>
            <span>{t("A version for explosive atmospheres")}</span>
          </li>
          <li>
            <b>{t("Your sensors too")}</b>
            <span>{t("Existing sensors and SCADA feed the same model")}</span>
          </li>
        </ul>
      </div>
    </section>
  );
}
