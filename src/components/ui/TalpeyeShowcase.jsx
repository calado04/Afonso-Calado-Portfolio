import { useEffect, useRef, useState } from 'react';

import './TalpeyeShowcase.css';

/*
 * The "See it work" 3D showcase from Afonso's Talpeye site, running live: the brain, the machine,
 * the sensor dropping onto it, the reading travelling up and the planned repair. The scene itself
 * is his code (lib/talpeye/showcase.js, three.js, loaded only when this mounts). The step menu
 * and panel are a light rebuild of his, in the same order and words.
 */
const STEPS = [
  {
    label: 'Talpeye',
    title: 'One brain for every machine',
    text: 'Talpeye connects to your machines, sensors and systems, learns what normal looks like for each one, and plans the repair before anything stops.',
  },
  { label: 'Machine', title: 'It starts at the machine', text: "Ironer 2's gearbox has been drifting since Sunday. Nobody on the floor has noticed yet." },
  {
    label: 'Sensor',
    title: 'The signal shows up first',
    text: 'From a Talpeye sensor, your SCADA or a historian: vibration, ultrasound, magnetic flux and temperature, every few minutes.',
  },
  {
    label: 'Platform',
    title: 'Talpeye sees where it is going',
    text: "The model knows Ironer 2's normal, shows the drift with its evidence, and tells you how long you have.",
  },
  {
    label: 'Plan',
    title: 'And plans the repair before it stops',
    text: 'Part, technician and production window checked together. Your team approves; the machine never stops unplanned.',
  },
];
// Where the scene sits for each step (its timeline runs 0 to 1, a fifth per step).
const STEP_AT = [0.08, 0.3, 0.5, 0.7, 0.92];

const pad = (n) => String(n).padStart(2, '0');

export default function TalpeyeShowcase() {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const railRef = useRef(null);
  const infoRef = useRef(null);
  const target = useRef(STEP_AT[0]);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cine = null;
    let cancelled = false;
    let p = target.current;
    let raf = 0;
    let last = performance.now();

    // Ease the scene towards the chosen step.
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const d = target.current - p;
      if (Math.abs(d) > 0.00002) {
        p += reduce ? d : d * (1 - Math.exp(-dt * 3.2));
        cine?.progress(p);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const io = new IntersectionObserver(([e]) => cine?.run(e.isIntersecting && !document.hidden), { threshold: 0 });
    import('../../lib/talpeye/showcase')
      .then(({ createCinema }) => {
        if (cancelled || !canvasRef.current) return;
        cine = createCinema(canvasRef.current, null, {
          animate: !reduce,
          frame: [railRef.current, infoRef.current],
        });
        cine.progress(p);
        io.observe(rootRef.current);
      })
      .catch((error) => console.warn('Talpeye showcase unavailable', error));

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      cine?.dispose();
    };
  }, []);

  const go = (k) => {
    const n = (k + STEPS.length) % STEPS.length;
    target.current = STEP_AT[n];
    setStep(n);
  };

  return (
    <div ref={rootRef} className="tshow" role="group" aria-label="Talpeye 3D showcase, live">
      <div className="tshow__media">
        <canvas
          ref={canvasRef}
          className="tshow__canvas"
          aria-label="The Talpeye brain, then a motor and gearbox, the Talpeye sensor fitted to it, its readings travelling into the brain, and the planned repair."
        />
      </div>

      <nav ref={railRef} className="tshow__rail" aria-label="Steps">
        <p className="tshow__rail-head">
          <span className="tshow__live">
            <i /> Live
          </span>
          Choose a step
        </p>
        <ol>
          {STEPS.map((s, k) => (
            <li key={s.label}>
              <button
                type="button"
                className={k === step ? 'is-on' : undefined}
                aria-current={k === step ? 'step' : undefined}
                onClick={() => go(k)}
              >
                <small>{pad(k + 1)}</small>
                {s.label}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <aside ref={infoRef} className="tshow__info" aria-live="polite">
        <div className="tshow__info-top">
          <span className="tshow__count">
            <b>{pad(step + 1)}</b> / {pad(STEPS.length)}
            <span>{STEPS[step].label}</span>
          </span>
          <span className="tshow__arrows">
            <button type="button" onClick={() => go(step - 1)} aria-label="Previous step">
              ‹
            </button>
            <button type="button" onClick={() => go(step + 1)} aria-label="Next step">
              ›
            </button>
          </span>
        </div>
        <h3 key={`t${step}`} className="tshow__title">
          {STEPS[step].title}
        </h3>
        <p key={`p${step}`} className="tshow__text">
          {STEPS[step].text}
        </p>
      </aside>
    </div>
  );
}
