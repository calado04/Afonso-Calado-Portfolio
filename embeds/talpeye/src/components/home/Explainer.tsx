"use client";

import { MARK_PATH, MARK_VIEWBOX } from "@/lib/brand";
import { useT } from "@/lib/i18n/client";

// Product explainer: what Talpeye takes in, what it does with it, and what the team gets back.
// Next comes the plant section, the same flow on a plant floor, then the platform section.

const INPUTS = [
  "Talpeye sensors",
  "SCADA, PLC and historian data",
  "Repair history from your CMMS",
  "Faults reported in plain words",
  "Stock, skills and shift plans",
];
const CORE = [
  "Learns each machine's normal, zero-shot",
  "Spots drift days or weeks ahead",
  "Weighs parts, people and production windows",
];
const OUTPUTS = [
  "An early warning, with its evidence",
  "A work order ready to approve",
  "A repair slot that costs no output",
  "The job synced to your CMMS",
];

export default function Explainer() {
  const t = useT();

  return (
    <section id="how" className="explain" aria-labelledby="explain-title">
      <div className="wrap">
        <div className="sec">
          <b>{t("How it works")}</b>
          <span>{t("The product in one minute")}</span>
        </div>
        <div className="shead">
          <h2 id="explain-title">{t("One system between your machines and maintenance team")}</h2>
          <p>
            {t(
              "Talpeye listens to what your machines and people already tell you, works out what is coming, and hands your team a repair that is ready to approve.",
            )}
          </p>
        </div>

        <div className="ex-flow">
          <div className="ex-col">
            <span className="ex-label">{t("What goes in")}</span>
            <ul>
              {INPUTS.map((s) => (
                <li key={s}>{t(s)}</li>
              ))}
            </ul>
          </div>

          <div className="ex-link" aria-hidden="true">
            <i />
          </div>

          <div className="ex-core">
            <svg className="ex-mark" viewBox={MARK_VIEWBOX} aria-hidden="true">
              <path d={MARK_PATH} />
            </svg>
            <b>Talpeye</b>
            <ul>
              {CORE.map((s) => (
                <li key={s}>{t(s)}</li>
              ))}
            </ul>
          </div>

          <div className="ex-link" aria-hidden="true">
            <i />
          </div>

          <div className="ex-col">
            <span className="ex-label">{t("What your team gets")}</span>
            <ul>
              {OUTPUTS.map((s) => (
                <li key={s}>{t(s)}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
