// @ts-nocheck
import * as THREE from "three";

// The sensor section's 3D stage: a motor drawn in outline with the Talpeye
// sensor mounted over its drive-end bearing. Everything is line work built in
// code: the hardware is not final, so the sensor is an abstraction of the
// white body and electric cap, never a render of a specific unit. Each of the
// four channels has its own visual: vibration travels along the casing,
// ultrasound rings out of the bearing, magnetic flux loops around the stator,
// heat gathers in the bearing. Readings rise off the cap the whole time.
//
// Loaded with a dynamic import so three.js never sits on the first paint.

const CHANNELS = ["vibration", "ultrasound", "flux", "temperature"];

// Brand palette (Talpeye/brand tokens.css).
const COL = {
  cream: 0xf4f1ea,
  steel: 0x9aa3b2,
  steel200: 0xd1d6dc,
  electric: 0x2d5bff,
  electric300: 0x6c8dff,
  sky: 0x7aa3e8,
  sky200: 0xc3d6f5,
  signal: 0xffd400,
  ink: 0x15171c,
};

// Collects line segments into one geometry, so a whole part is one draw call.
class Lines {
  p = [];
  seg(a, b) { this.p.push(...a, ...b); }
  loop(pts) { pts.forEach((a, i) => this.seg(a, pts[(i + 1) % pts.length])); }
  path(pts) { for (let i = 1; i < pts.length; i++) this.seg(pts[i - 1], pts[i]); }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    return g;
  }
}

// A circle around the X axis (the motor's axis) at x, radius r.
const ringX = (x, r, n = 64) =>
  Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [x, r * Math.cos(a), r * Math.sin(a)]; });
// A circle around the Y axis (the sensor's axis) at height y.
const ringY = (y, r, n = 48) =>
  Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [r * Math.cos(a), y, r * Math.sin(a)]; });

const lineMat = (color, opacity) =>
  new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });

function dotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const g = c.getContext("2d") ;
  const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.45, "rgba(255,255,255,.85)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
}

export function createSensorScene(canvas, opts) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(COL.ink, 9, 17);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  const target = new THREE.Vector3(0.45, 0.85, 0);

  const disposables = [];
  const keep =                                (x) => { disposables.push(x); return x; };
  const dot = keep(dotTexture());

  // ── Motor ────────────────────────────────────────────────────────────────
  const R = 1.15, X0 = -1.3, X1 = 1.3;
  const machine = new THREE.Group();
  scene.add(machine);

  const housing = new Lines();
  for (let i = 0; i <= 22; i++) {
    const x = X0 + (i * (X1 - X0)) / 22;
    housing.loop(ringX(x, i % 2 ? R : R + 0.07));
  }
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    housing.seg([X0, R * Math.cos(a), R * Math.sin(a)], [X1, R * Math.cos(a), R * Math.sin(a)]);
  }
  // Drive-end bell, narrowing to the shaft.
  const bell = [[1.3, R], [1.42, 0.95], [1.5, 0.72], [1.56, 0.5]]         ;
  bell.forEach(([x, r]) => housing.loop(ringX(x, r)));
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    housing.path(bell.map(([x, r]) => [x, r * Math.cos(a), r * Math.sin(a)]));
  }
  // Fan cover at the non-drive end, with its grille.
  [-1.3, -1.55, -1.82].forEach((x) => housing.loop(ringX(x, R * 0.97)));
  [0.22, 0.44, 0.66, 0.88].forEach((r) => housing.loop(ringX(-1.86, r, 48)));
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    housing.seg([-1.86, 0.22 * Math.cos(a), 0.22 * Math.sin(a)], [-1.86, R * 0.97 * Math.cos(a), R * 0.97 * Math.sin(a)]);
  }
  // Feet and base plate.
  const yb = -R - 0.22;
  housing.loop([[-1.55, yb, -0.95], [1.55, yb, -0.95], [1.55, yb, 0.95], [-1.55, yb, 0.95]]);
  [-0.85, 0.85].forEach((x) => {
    housing.path([[x - 0.25, yb, -0.75], [x - 0.12, -R * 0.82, -0.62]]);
    housing.path([[x + 0.25, yb, -0.75], [x + 0.12, -R * 0.82, -0.62]]);
    housing.path([[x - 0.25, yb, 0.75], [x - 0.12, -R * 0.82, 0.62]]);
    housing.path([[x + 0.25, yb, 0.75], [x + 0.12, -R * 0.82, 0.62]]);
    housing.seg([x - 0.25, yb, -0.75], [x + 0.25, yb, -0.75]);
    housing.seg([x - 0.25, yb, 0.75], [x + 0.25, yb, 0.75]);
  });
  // Terminal box on the far side.
  const tb = [[-0.55, 0.62, -R - 0.02], [0.15, 0.62, -R - 0.02], [0.15, 0.62, -R - 0.3], [-0.55, 0.62, -R - 0.3]];
  housing.loop(tb);
  housing.loop(tb.map(([x, , z]) => [x, 0.12, z]));
  tb.forEach(([x, , z]) => housing.seg([x, 0.62, z], [x, 0.12, z]));

  const housingMat = keep(lineMat(COL.steel, 0.3));
  machine.add(new THREE.LineSegments(keep(housing.build()), housingMat));

  // Shaft and coupling, turning.
  const rotor = new THREE.Group();
  machine.add(rotor);
  const shaft = new Lines();
  [1.56, 2.1, 2.62].forEach((x) => shaft.loop(ringX(x, 0.14, 32)));
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    shaft.seg([1.56, 0.14 * Math.cos(a), 0.14 * Math.sin(a)], [2.62, 0.14 * Math.cos(a), 0.14 * Math.sin(a)]);
  }
  [2.62, 2.72, 2.98].forEach((x) => shaft.loop(ringX(x, 0.38, 48)));
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    shaft.seg([2.62, 0.3 * Math.cos(a), 0.3 * Math.sin(a)], [2.98, 0.3 * Math.cos(a), 0.3 * Math.sin(a)]);
  }
  rotor.add(new THREE.LineSegments(keep(shaft.build()), keep(lineMat(COL.cream, 0.42))));

  // Drive-end bearing, visible through the bell: rings and a turning cage of balls.
  const BX = 1.44;
  const bearing = new Lines();
  [0.5, 0.45, 0.23, 0.18].forEach((r) => bearing.loop(ringX(BX, r, 56)));
  machine.add(new THREE.LineSegments(keep(bearing.build()), keep(lineMat(COL.cream, 0.5))));
  const cage = new THREE.Group();
  cage.position.x = BX;
  machine.add(cage);
  const balls = new Lines();
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2, cy = 0.34 * Math.cos(a), cz = 0.34 * Math.sin(a);
    balls.loop(Array.from({ length: 14 }, (_, i) => {
      const b = (i / 14) * Math.PI * 2;
      return [0.065 * Math.cos(b), cy + 0.065 * Math.sin(b) * Math.cos(a), cz + 0.065 * Math.sin(b) * Math.sin(a)]      ;
    }));
  }
  const ballMat = keep(lineMat(COL.cream, 0.75));
  cage.add(new THREE.LineSegments(keep(balls.build()), ballMat));

  // ── The sensor, on a pad above the drive-end bearing ────────────────────
  const SX = 0.95;
  const sensor = new THREE.Group();
  sensor.position.set(SX, R + 0.07, 0);
  sensor.scale.setScalar(0.85);
  machine.add(sensor);

  const stud = new Lines();
  [0, 0.1].forEach((y) => stud.loop(ringY(y, 0.2)));
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    stud.seg([0.2 * Math.cos(a), 0, 0.2 * Math.sin(a)], [0.2 * Math.cos(a), 0.1, 0.2 * Math.sin(a)]);
  }
  sensor.add(new THREE.LineSegments(keep(stud.build()), keep(lineMat(COL.steel200, 0.85))));

  const BODY0 = 0.1, BODY1 = 0.86, BR = 0.27;
  const bodyShell = new THREE.Mesh(
    keep(new THREE.CylinderGeometry(BR, BR, BODY1 - BODY0, 48, 1, true)),
    keep(new THREE.MeshBasicMaterial({ color: COL.cream, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false })),
  );
  bodyShell.position.y = (BODY0 + BODY1) / 2;
  sensor.add(bodyShell);
  const body = new Lines();
  body.loop(ringY(BODY0, BR));
  body.loop(ringY(BODY1, BR));
  const bodyFaint = new Lines();
  for (let y = BODY0 + 0.14; y < BODY1 - 0.05; y += 0.14) bodyFaint.loop(ringY(y, BR));
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * Math.PI * 2;
    (k % 7 ? bodyFaint : body).seg([BR * Math.cos(a), BODY0, BR * Math.sin(a)], [BR * Math.cos(a), BODY1, BR * Math.sin(a)]);
  }
  // The connector port near the base, facing the viewer.
  body.loop(Array.from({ length: 16 }, (_, i) => {
    const b = (i / 16) * Math.PI * 2;
    return [0.035 * Math.cos(b), 0.2 + 0.035 * Math.sin(b), BR + 0.002]      ;
  }));
  sensor.add(new THREE.LineSegments(keep(body.build()), keep(lineMat(COL.cream, 0.95))));
  sensor.add(new THREE.LineSegments(keep(bodyFaint.build()), keep(lineMat(COL.cream, 0.22))));

  // The electric cap: the one solid colour on the stage.
  const cap = new THREE.Mesh(
    keep(new THREE.CylinderGeometry(BR + 0.012, BR + 0.012, 0.2, 48)),
    keep(new THREE.MeshBasicMaterial({ color: COL.electric, transparent: true, opacity: 0.94 })),
  );
  cap.position.y = BODY1 + 0.1;
  sensor.add(cap);
  const capEdge = new Lines();
  capEdge.loop(ringY(BODY1, BR + 0.014));
  capEdge.loop(ringY(BODY1 + 0.2, BR + 0.014));
  capEdge.loop(ringY(BODY1 + 0.21, BR - 0.03));
  sensor.add(new THREE.LineSegments(keep(capEdge.build()), keep(lineMat(COL.electric300, 1))));

  // X, Y, Z: the three vibration axes, out of the sensor's centre.
  const axes = new Lines();
  const arrow = (dir, len) => {
    const end = [dir[0] * len, 0.48 + dir[1] * len, dir[2] * len];
    axes.seg([0, 0.48, 0], end);
    const side = dir[1] ? [1, 0, 0] : [0, 1, 0];
    const back = (s) => [end[0] - dir[0] * 0.1 + side[0] * 0.05 * s, end[1] - dir[1] * 0.1 + side[1] * 0.05 * s, end[2] - dir[2] * 0.1 + side[2] * 0.05 * s];
    axes.seg(end, back(1));
    axes.seg(end, back(-1));
  };
  arrow([1, 0, 0], 0.85);
  arrow([0, 1, 0], 1.05);
  arrow([0, 0, 1], 0.85);
  const axesMat = keep(lineMat(COL.sky, 0));
  const axesObj = new THREE.LineSegments(keep(axes.build()), axesMat);
  sensor.add(axesObj);

  // ── Channel effects ─────────────────────────────────────────────────────
  const unit = new Lines();
  unit.loop(ringX(0, 1, 72));
  const unitRing = keep(unit.build());
  const ringSet = (n, color) =>
    Array.from({ length: n }, () => {
      const m = keep(lineMat(color, 0));
      const o = new THREE.LineSegments(unitRing, m);
      machine.add(o);
      return o;
    });
  // Vibration: rings travelling along the casing, both ways from the sensor.
  const vibRings = ringSet(6, COL.sky);
  // Ultrasound: fast rings opening out of the bearing.
  const usRings = ringSet(7, COL.sky200);
  // Temperature: isotherms held around the bearing.
  const heatRings = ringSet(3, COL.signal);

  // Magnetic flux: arcs over the stator with particles running along them.
  const fluxArcs = [];
  const fluxLines = new Lines();
  for (let k = 0; k < 7; k++) {
    const phi = (k / 7) * Math.PI * 2 + 0.3;
    const lift = 0.32 + 0.22 * (k % 3);
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const t = (i / 48) * Math.PI;
      const x = 1.55 * Math.cos(t);
      const r = R + 0.12 + lift * Math.sin(t);
      pts.push(new THREE.Vector3(x, r * Math.cos(phi), r * Math.sin(phi)));
    }
    fluxArcs.push(pts);
    fluxLines.path(pts.map((v) => [v.x, v.y, v.z]));
  }
  const fluxMat = keep(lineMat(COL.sky, 0));
  machine.add(new THREE.LineSegments(keep(fluxLines.build()), fluxMat));
  const FLUX_N = 70;
  const fluxGeo = keep(new THREE.BufferGeometry());
  fluxGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(FLUX_N * 3), 3));
  const fluxPtsMat = keep(new THREE.PointsMaterial({ color: COL.sky, size: 4 * dpr, sizeAttenuation: false, map: dot, transparent: true, opacity: 0, depthWrite: false }));
  machine.add(new THREE.Points(fluxGeo, fluxPtsMat));
  const fluxSeed = Array.from({ length: FLUX_N }, (_, i) => ({ arc: i % fluxArcs.length, off: Math.random() }));

  // Heat: a cloud of points gathering in the bearing.
  const HEAT_N = 160;
  const heatGeo = keep(new THREE.BufferGeometry());
  const heatPos = new Float32Array(HEAT_N * 3);
  for (let i = 0; i < HEAT_N; i++) {
    const a = Math.random() * Math.PI * 2, r = 0.15 + Math.random() * 0.5;
    heatPos.set([BX - 0.25 + Math.random() * 0.4, r * Math.cos(a), r * Math.sin(a)], i * 3);
  }
  heatGeo.setAttribute("position", new THREE.Float32BufferAttribute(heatPos, 3));
  const heatMat = keep(new THREE.PointsMaterial({ color: COL.signal, size: 3 * dpr, sizeAttenuation: false, map: dot, transparent: true, opacity: 0, depthWrite: false }));
  machine.add(new THREE.Points(heatGeo, heatMat));

  // Readings leaving the cap for Talpeye, always on.
  const UP_N = 46;
  const upGeo = keep(new THREE.BufferGeometry());
  upGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(UP_N * 3), 3));
  const upMat = keep(new THREE.PointsMaterial({ color: COL.sky, size: 3.2 * dpr, sizeAttenuation: false, map: dot, transparent: true, opacity: 0.85, depthWrite: false }));
  const uplink = new THREE.Points(upGeo, upMat);
  uplink.position.set(SX, R + 0.07 + (BODY1 + 0.25) * 0.85, 0);
  machine.add(uplink);
  const upSeed = Array.from({ length: UP_N }, () => ({ off: Math.random(), a: Math.random() * Math.PI * 2, r: 0.05 + Math.random() * 0.22 }));

  // ── State and loop ───────────────────────────────────────────────────────
  let channel = "vibration";
  const weight = { vibration: 1, ultrasound: 0, flux: 0, temperature: 0 };
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let running = false, raf = 0, last = 0, clock = 1.6;

  const onPointer = (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  };
  if (opts.animate) window.addEventListener("pointermove", onPointer, { passive: true });

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Narrow stages pull the camera back so the coupling stays in frame.
    camera.fov = w / h < 1 ? 42 : 30;
    camera.updateProjectionMatrix();
    if (!running) draw(0);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  function frame(t, dt) {
    for (const c of CHANNELS) weight[c] += ((c === channel ? 1 : 0) - weight[c]) * Math.min(1, dt * 3.2);
    const w = weight;

    // Camera: a slow drift around the machine, nudged by the pointer.
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 2);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 2);
    const az = 0.82 + Math.sin(t * 0.11) * 0.28 + pointer.x * 0.22;
    const dist = camera.fov > 35 ? 13.4 : 11.6;
    camera.position.set(target.x + Math.sin(az) * dist, 3.1 + pointer.y * -0.5 + Math.sin(t * 0.07) * 0.2, target.z + Math.cos(az) * dist);
    camera.lookAt(target);

    const spin = t * 5.5;
    rotor.rotation.x = spin;
    cage.rotation.x = spin * 0.42;

    // Vibration shakes the whole machine a little, and the axes breathe.
    machine.position.y = Math.sin(t * 61) * 0.006 * w.vibration;
    machine.position.z = Math.sin(t * 47 + 1) * 0.004 * w.vibration;
    axesMat.opacity = 0.9 * w.vibration;
    axesObj.scale.setScalar(1 + Math.sin(t * 6) * 0.05 * w.vibration);
    vibRings.forEach((o, i) => {
      const dir = i % 2 ? 1 : -1;
      const p = (t * 0.55 + Math.floor(i / 2) / 3) % 1;
      const x = SX + dir * p * (dir > 0 ? X1 + 0.25 - SX : SX - X0 + 0.25);
      o.position.x = x;
      o.scale.setScalar(R + 0.1);
      (o.material).opacity = 0.75 * (1 - p) * w.vibration;
    });

    usRings.forEach((o, i) => {
      const p = (t * 1.15 + i / usRings.length) % 1;
      o.position.x = BX;
      o.scale.setScalar(0.5 + p * 1.3);
      (o.material).opacity = (1 - p) ** 1.3 * w.ultrasound;
    });

    fluxMat.opacity = 0.2 * w.flux;
    fluxPtsMat.opacity = 0.95 * w.flux;
    const fp = fluxGeo.attributes.position                         ;
    fluxSeed.forEach((s, i) => {
      const arc = fluxArcs[s.arc];
      const u = (s.off + t * 0.16) % 1;
      const f = u * (arc.length - 1), k = Math.floor(f), r = f - k;
      const a = arc[k], b = arc[Math.min(k + 1, arc.length - 1)];
      fp.setXYZ(i, a.x + (b.x - a.x) * r, a.y + (b.y - a.y) * r, a.z + (b.z - a.z) * r);
    });
    fp.needsUpdate = true;
    housingMat.opacity = 0.3 + 0.12 * w.flux;

    const pulse = 0.7 + 0.3 * Math.sin(t * 2.4);
    heatMat.opacity = 0.9 * pulse * w.temperature;
    heatRings.forEach((o, i) => {
      o.position.x = BX;
      o.scale.setScalar(0.62 + i * 0.16 + Math.sin(t * 1.6 + i) * 0.02);
      (o.material).opacity = (0.5 - i * 0.13) * pulse * w.temperature;
    });
    // The balls warm toward the alert colour while ultrasound or heat is on screen.
    const alert = Math.max(w.ultrasound, w.temperature);
    ballMat.color.setHex(COL.cream).lerp(new THREE.Color(COL.signal), alert);

    const up = upGeo.attributes.position                         ;
    upSeed.forEach((s, i) => {
      const u = (s.off + t * 0.32) % 1;
      const a = s.a + u * 2.2;
      up.setXYZ(i, Math.cos(a) * s.r * (1 - u * 0.5), u * 2.6, Math.sin(a) * s.r * (1 - u * 0.5));
    });
    up.needsUpdate = true;
  }

  function draw(dt) {
    frame(clock, dt);
    renderer.render(scene, camera);
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    clock += dt;
    draw(dt);
    raf = requestAnimationFrame(loop);
  }

  // Static views settle straight into the chosen channel.
  const settle = () => { for (const c of CHANNELS) weight[c] = c === channel ? 1 : 0; };

  resize();
  draw(0);

  return {
    setChannel(c) {
      channel = c;
      if (!running) { settle(); draw(0); }
    },
    setRunning(on) {
      on = on && opts.animate;
      if (on === running) return;
      running = on;
      if (on) { last = performance.now(); raf = requestAnimationFrame(loop); }
      else cancelAnimationFrame(raf);
    },
    dispose() {
      cancelAnimationFrame(raf);
      running = false;
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
