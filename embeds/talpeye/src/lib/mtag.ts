// Machine tags: a compact chip (state dot, machine, live value) that opens a full readout card
// on hover or keyboard focus: status, reading against its normal range, a trend line, the next
// step Talpeye has lined up, and where the data came from. Used on the 3D plant floor (HTML string,
// built here for lib/three/cinema.js).

export type MtagState = "ok" | "watch" | "act";

export type MtagData = {
  name: string; // chip label
  title?: string; // card title, defaults to name
  state: MtagState;
  metric: string;
  value: string;
  band: string;
  trend: "flat" | "rising";
  next: string;
  meta: string;
};

export const STATE_LABEL: Record<MtagState, string> = { ok: "Normal", watch: "Watch", act: "Act" };

/** A small illustrative trend: a quiet line, or one that climbs out of its band towards the end. */
export function sparkPath(trend: MtagData["trend"], seed: number) {
  const pts: string[] = [];
  for (let i = 0; i <= 28; i++) {
    const x = (i / 28) * 100;
    const wobble = Math.sin(i * 1.3 + seed) * 2.2 + Math.sin(i * 0.55 + seed * 2) * 1.6;
    const climb = trend === "rising" ? Math.pow(Math.max(0, (i - 14) / 14), 1.7) * 18 : 0;
    pts.push(`${i ? "L" : "M"}${x.toFixed(1)},${(20 + wobble - climb).toFixed(1)}`);
  }
  return pts.join("");
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const CHEVRON =
  '<svg class="mtag-more" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M3.5 2 6.5 5 3.5 8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** Inner HTML of a tag (chip + card), already translated with `t`. */
export function mtagHtml(d: MtagData, t: (s: string) => string, seed = 0) {
  return (
    `<span class="mtag-chip" tabindex="0"><i class="mtag-dot"></i><b>${esc(t(d.name))}</b>` +
    `<span class="mtag-val">${esc(t(d.value))}</span>${CHEVRON}</span>` +
    `<span class="mtag-card" role="tooltip">` +
    `<span class="mtag-top"><b>${esc(t(d.title ?? d.name))}</b><em>${esc(t(STATE_LABEL[d.state]))}</em></span>` +
    `<span class="mtag-read"><span><small>${esc(t(d.metric))}</small><strong>${esc(t(d.value))}</strong><small>${esc(t(d.band))}</small></span>` +
    `<svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="14" width="100" height="12" class="mtag-band"/><path d="${sparkPath(d.trend, seed)}" class="mtag-spark"/></svg></span>` +
    `<span class="mtag-next"><span>${esc(t(d.next))}</span><small>${esc(t(d.meta))}</small></span>` +
    `</span>`
  );
}
