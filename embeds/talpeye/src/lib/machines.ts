// Three machines drawn as 2D wire mesh, one per traffic-light state.
// Each drawing is a list of SVG shapes plus the points where sensors are mounted.

export type Shape =
  | { t: "line"; x1: number; y1: number; x2: number; y2: number; o: number }
  | { t: "ellipse"; cx: number; cy: number; rx: number; ry: number; o: number }
  | { t: "rect"; x: number; y: number; w: number; h: number; o: number }
  | { t: "circle"; cx: number; cy: number; r: number; o: number }
  | { t: "path"; d: string; o: number };

export type MachineKind = "press" | "bearing" | "motor";

function wire() {
  const S: Shape[] = [];
  const api = {
    S,
    line: (x1: number, y1: number, x2: number, y2: number, o = 1) => S.push({ t: "line", x1, y1, x2, y2, o }),
    ell: (cx: number, cy: number, rx: number, ry: number, o = 1) => S.push({ t: "ellipse", cx, cy, rx, ry, o }),
    rect: (x: number, y: number, w: number, h: number, o = 1) => S.push({ t: "rect", x, y, w, h, o }),
    circ: (cx: number, cy: number, r: number, o = 1) => S.push({ t: "circle", cx, cy, r, o }),
    path: (d: string, o = 1) => S.push({ t: "path", d, o }),
    hcyl(x1: number, x2: number, cy: number, r: number, rings: number, longs: number) {
      for (let i = 0; i <= rings; i++)
        api.ell(x1 + ((x2 - x1) * i) / rings, cy, r * 0.24, r, i === 0 || i === rings ? 1 : 0.5);
      for (let k = 0; k <= longs; k++) {
        const y = cy - r * Math.cos((Math.PI * k) / longs);
        api.line(x1, y, x2, y, 0.55);
      }
    },
    vcyl(cx: number, y1: number, y2: number, r: number, rings: number, longs: number) {
      for (let i = 0; i <= rings; i++)
        api.ell(cx, y1 + ((y2 - y1) * i) / rings, r, r * 0.24, i === 0 || i === rings ? 1 : 0.5);
      for (let k = 0; k <= longs; k++) {
        const x = cx - r * Math.cos((Math.PI * k) / longs);
        api.line(x, y1, x, y2, 0.55);
      }
    },
  };
  return api;
}
type Wire = ReturnType<typeof wire>;

const DRAW: Record<MachineKind, (w: Wire) => [number, number][]> = {
  press(w) {
    // hydraulic press: crown with cylinder, four columns, ram, bolster, base
    w.vcyl(200, 18, 70, 40, 5, 8);
    w.rect(70, 70, 260, 46);
    for (let x = 86; x < 320; x += 24) w.line(x, 74, x, 112, 0.45);
    [92, 132, 268, 308].forEach((x) => {
      w.rect(x - 9, 116, 18, 136, 0.9);
      for (let y = 128; y < 250; y += 16) w.line(x - 9, y, x + 9, y, 0.4);
    });
    w.rect(112, 150, 176, 34);
    for (let x = 124; x < 284; x += 20) w.line(x, 154, x, 180, 0.45);
    w.vcyl(200, 116, 150, 22, 3, 6);
    w.rect(100, 226, 200, 26);
    w.rect(60, 252, 280, 30);
    for (let x = 76; x < 336; x += 26) w.line(x, 256, x, 278, 0.45);
    w.rect(18, 160, 40, 92, 0.8);
    w.line(38, 160, 38, 120, 0.8);
    w.line(38, 120, 70, 120, 0.8);
    w.hcyl(18, 58, 210, 18, 4, 4);
    return [
      [200, 18],
      [230, 70],
    ];
  },
  bearing(w) {
    // pillow-block bearing on a shaft, front view, with its rolling elements
    const cx = 200,
      cy = 140;
    w.rect(70, 214, 260, 36);
    [100, 300].forEach((x) => {
      w.circ(x, 232, 9);
      w.circ(x, 232, 4, 0.6);
    });
    w.path("M110 214 Q110 60 200 52 Q290 60 290 214");
    for (let r = 100; r >= 30; r -= 10) w.circ(cx, cy, r, r === 100 || r === 74 || r === 44 ? 1 : 0.35);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      w.circ(cx + Math.cos(a) * 59, cy + Math.sin(a) * 59, 11, 0.9);
      w.circ(cx + Math.cos(a) * 59, cy + Math.sin(a) * 59, 5, 0.4);
    }
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      w.line(cx + Math.cos(a) * 74, cy + Math.sin(a) * 74, cx + Math.cos(a) * 100, cy + Math.sin(a) * 100, 0.3);
    }
    w.circ(cx, cy, 22);
    w.hcyl(18, 70, cy, 22, 4, 6);
    w.hcyl(330, 382, cy, 22, 4, 6);
    w.rect(186, 28, 28, 24, 0.9);
    return [[200, 28]];
  },
  motor(w) {
    // electric motor, side view: fan cover, finned frame, terminal box, shaft and feet
    w.rect(20, 92, 34, 116);
    for (let y = 104; y < 204; y += 14) w.line(24, y, 50, y, 0.5);
    w.hcyl(54, 300, 150, 74, 16, 10);
    for (let x = 70; x < 296; x += 30) w.rect(x, 70, 7, 160, 0.4);
    w.rect(140, 40, 100, 36);
    w.rect(152, 26, 76, 14, 0.7);
    for (let x = 160; x < 232; x += 14) w.line(x, 46, x, 72, 0.45);
    w.path("M300 92 L326 112 L326 188 L300 208");
    w.hcyl(326, 386, 150, 16, 5, 5);
    w.rect(84, 224, 50, 30);
    w.rect(226, 224, 50, 30);
    w.rect(60, 254, 250, 16, 0.8);
    return [
      [272, 76],
      [96, 76],
    ];
  },
};

export function drawMachine(kind: MachineKind) {
  const w = wire();
  const mounts = DRAW[kind](w);
  return { shapes: w.S, mounts };
}
