// Copied from Afonso's Talpeye site (talpeye-site/lib/three/showcase.js); keep in step with it.
import * as THREE from "three";
import { disposeObject } from "./dispose";
import { MARK_SVG } from "./mark";

// ── The product showcase: one object at a time on the light page, like a product page.
// 01 Talpeye: the brain, large, turning slowly.
// 02 Machine: a motor and gearbox on a white plinth, its status ring on watch.
// 03 Sensor: the Talpeye sensor drops onto the gearbox and vibration rings spread from it.
// 04 Platform: the reading travels as small Talpeye marks up a line into the brain.
// 05 Plan: a "repair planned" badge pops up under the machine and its ring turns green.
// progress(p) moves the camera between the steps (0 to 1, a fifth per step, see Cine.tsx).

export function createCinema(canvas, _labels, opts) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
  R.setClearColor(0, 0);
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  if ("outputColorSpace" in R) R.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(35, 1, .1, 200);
  const tr = opts.t || ((x) => x);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xdcd8d0, 1.35));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-5, 9, 7); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 });
  key.shadow.bias = -0.0006; key.shadow.radius = 5;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xdfe6ff, .6); rim.position.set(6, 4, -6); scene.add(rim);

  const M = (c, r = .6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const mat = { white: M(0xf6f5f1, .5), grey: M(0xd6d9df, .55, .1), dark: M(0x2a2e36, .5, .3), steel: M(0xb9c0cb, .3, .7), blue: M(0x2d5bff, .4), base: M(0x5b6270, .6, .3) };
  const box = (w, h, d, m, x, y, z, parent) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const cylX = (r, len, m, x, y, z, parent, seg = 40) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), m); o.rotation.z = Math.PI / 2; o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const cylY = (r, h, m, x, y, z, parent, seg = 40) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x, w, h); const tx = new THREE.CanvasTexture(c); if ("colorSpace" in tx) tx.colorSpace = THREE.SRGBColorSpace; return { tx, c, x }; };
  const markImage = (color, cb) => { const img = new Image(); img.onload = () => cb(img); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(MARK_SVG.replace(/#2D5BFF/gi, color)); };
  const MARK_AR = 460.32 / 535.93; // mark height / width

  // ── The stage: a low white plinth with a thin status ring and a soft contact shadow.
  const stage = new THREE.Group(); scene.add(stage);
  const plinth = cylY(3.1, .22, M(0xffffff, .7), 0, .11, 0, stage, 96); plinth.castShadow = false;
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd400, transparent: true, opacity: .9 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.12, .025, 8, 160), ringMat); ring.rotation.x = Math.PI / 2; ring.position.y = .22; stage.add(ring);
  const shadowTex = canvasTex(256, 256, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, "rgba(21,23,28,.16)"); g.addColorStop(1, "rgba(21,23,28,0)"); x.fillStyle = g; x.fillRect(0, 0, w, w); });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: shadowTex.tx, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .001; stage.add(shadow);

  // ── The machine: an electric motor driving a gearbox, on a steel skid. x runs along it.
  const machine = new THREE.Group(); machine.position.y = .22; machine.rotation.y = -.35; stage.add(machine);
  box(4.4, .22, 1.5, mat.base, 0, .11, 0, machine);
  [-1.6, 1.6].forEach((x) => box(.5, .06, 1.6, mat.dark, x, .25, 0, machine));
  // motor: finned body, fan cowl, terminal box and feet
  box(1.1, .36, 1, mat.grey, -1.15, .4, 0, machine);
  cylX(.56, 1.5, mat.white, -1.15, 1.02, 0, machine);
  for (let i = 0; i < 11; i++) cylX(.6, .035, mat.grey, -1.8 + i * .13, 1.02, 0, machine);
  cylX(.5, .28, mat.dark, -2.05, 1.02, 0, machine);
  box(.42, .26, .38, mat.grey, -1.05, 1.66, 0, machine);
  // coupling guard in Talpeye blue
  box(.5, .62, .7, mat.blue, -.12, 1.02, 0, machine);
  // gearbox: housing, ribs, inspection cover and breather
  const gearbox = box(1.35, 1.45, 1.25, mat.white, .85, 1.0, 0, machine);
  [-.45, 0, .45].forEach((z) => box(1.37, 1.2, .05, mat.grey, .85, .95, z, machine));
  box(.7, .05, .7, mat.grey, .85, 1.75, 0, machine);
  cylY(.06, .18, mat.dark, .55, 1.84, -.3, machine, 16);
  // output shaft and drum
  cylX(.14, .7, mat.steel, 1.85, .9, 0, machine);
  cylX(.46, .38, mat.dark, 2.25, .9, 0, machine);
  cylX(.48, .05, mat.steel, 2.06, .9, 0, machine);
  // where the sensor sits: the centre of the inspection cover on the gearbox top
  const mount = new THREE.Vector3(.85, 1.775, 0);
  cylY(.13, .02, mat.steel, mount.x, mount.y + .01, mount.z, machine, 24);

  // ── The Talpeye sensor: body, blue band, cap and a status light.
  const sensor = new THREE.Group(); machine.add(sensor);
  cylY(.12, .06, mat.steel, 0, .03, 0, sensor, 24);
  cylY(.2, .46, M(0xffffff, .35), 0, .29, 0, sensor);
  cylY(.205, .08, mat.blue, 0, .44, 0, sensor);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M(0xffffff, .35)); cap.position.y = .52; cap.castShadow = true; sensor.add(cap);
  const ledMat = new THREE.MeshBasicMaterial({ color: 0x2d5bff });
  const led = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8), ledMat); led.position.set(0, .3, .2); sensor.add(led);
  // vibration rings spreading from the bearing
  const waves = Array.from({ length: 4 }, () => { const r = new THREE.Mesh(new THREE.TorusGeometry(.32, .012, 8, 64), new THREE.MeshBasicMaterial({ color: 0x2d5bff, transparent: true, opacity: 0, depthWrite: false })); r.rotation.x = Math.PI / 2; r.position.copy(mount); machine.add(r); return r; });

  // ── The brain: a dark navy orb with the white Talpeye mark turning inside, ringed by a live
  // mesh of nodes, as on the research page; a soft blue glow behind.
  const B = new THREE.Vector3(-.6, 5.6, -3.2);
  const brain = new THREE.Group(); brain.position.copy(B); scene.add(brain);
  const ORB = 3.2;
  const glowTex = canvasTex(256, 256, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, "rgba(45,91,255,.5)"); g.addColorStop(.4, "rgba(45,91,255,.18)"); g.addColorStop(.85, "rgba(45,91,255,0)"); x.fillStyle = g; x.fillRect(0, 0, w, w); });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex.tx, transparent: true, depthWrite: false, depthTest: false })); glow.renderOrder = 4; glow.scale.setScalar(5.4); brain.add(glow);
  const over = (map) => new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest: false });
  const orbTex = canvasTex(512, 512, (x, w) => {
    const c = w / 2, r = w * .47, g = x.createRadialGradient(c, c * .55, 0, c, c, r);
    g.addColorStop(0, "#34478E"); g.addColorStop(.45, "#18203A"); g.addColorStop(1, "#0E1016");
    x.fillStyle = g; x.beginPath(); x.arc(c, c, r, 0, 7); x.fill();
    x.strokeStyle = "rgba(108,141,255,.55)"; x.lineWidth = 5; x.beginPath(); x.arc(c, c, r - 2.5, 0, 7); x.stroke();
    x.strokeStyle = "rgba(255,255,255,.08)"; x.lineWidth = 2; x.beginPath(); x.arc(c, c, r - 14, 0, 7); x.stroke();
  });
  const orb = new THREE.Sprite(over(orbTex.tx)); orb.scale.setScalar(ORB); orb.renderOrder = 5; brain.add(orb);
  const markTex = canvasTex(256, 256, () => {});
  markImage("#ffffff", (img) => { const x = markTex.x, mw = 150, mh = mw * MARK_AR; x.shadowColor = "rgba(108,141,255,.9)"; x.shadowBlur = 18; x.drawImage(img, 128 - mw / 2, 128 - mh * .57, mw, mh); markTex.tx.needsUpdate = true; redraw(); });
  const mark = new THREE.Sprite(over(markTex.tx)); mark.scale.setScalar(ORB * .7); mark.renderOrder = 7; brain.add(mark);
  const mesh = new THREE.Group(); brain.add(mesh);
  const NN = 22;
  const nodes = Array.from({ length: NN }, (_, i) => ({ a: (i / NN) * Math.PI * 2 + (Math.random() - .5) * .22, r: ORB * (.31 + Math.random() * .09), p: Math.random() * 6 }));
  nodes.forEach((n) => { n.nb = nodes.map((m, i) => [i, Math.min(Math.abs(m.a - n.a), 6.283 - Math.abs(m.a - n.a)) + Math.abs(m.r - n.r) / ORB]).sort((a, b) => a[1] - b[1]).slice(1, 3).map((e) => e[0]); });
  const links = nodes.flatMap((n, i) => n.nb.map((j) => [i, j]));
  const linkGeo = new THREE.BufferGeometry(); linkGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(links.length * 6), 3));
  const linkMat = new THREE.LineBasicMaterial({ color: 0xb4c4ff, transparent: true, opacity: .6, depthTest: false, depthWrite: false });
  const linkLines = new THREE.LineSegments(linkGeo, linkMat); linkLines.renderOrder = 6; mesh.add(linkLines);
  const dotTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d"); const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.5, "rgba(214,224,255,.9)"); g.addColorStop(1, "rgba(214,224,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const nodeGeo = new THREE.BufferGeometry(); nodeGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(NN * 3), 3));
  const nodeDots = new THREE.Points(nodeGeo, new THREE.PointsMaterial({ color: 0xd6e0ff, size: 4.5 * Math.min(2, devicePixelRatio || 1), sizeAttenuation: false, map: dotTex, transparent: true, depthTest: false, depthWrite: false }));
  nodeDots.renderOrder = 6; mesh.add(nodeDots);
  function brainFrame(t, boost) {
    const spin = -t * .06, np = nodeGeo.attributes.position, lp = linkGeo.attributes.position;
    const xy = nodes.map((n) => { const r = n.r * (1 + .02 * Math.sin(t * 1.3 + n.p)); return [Math.cos(n.a + spin) * r, Math.sin(n.a + spin) * r]; });
    xy.forEach(([x, y], i) => np.setXYZ(i, x, y, 0));
    links.forEach(([i, j], k) => { lp.setXYZ(k * 2, xy[i][0], xy[i][1], 0); lp.setXYZ(k * 2 + 1, xy[j][0], xy[j][1], 0); });
    np.needsUpdate = lp.needsUpdate = true;
    mesh.quaternion.copy(cam.quaternion);
    mark.material.rotation = -t * (Math.PI * 2 / 24);
    linkMat.opacity = .5 + .18 * Math.sin(t * 1.5) + .2 * boost;
    // kept tight round the orb so it never reaches the section's edges
    glow.scale.setScalar(5.4 + Math.sin(t * 1.6) * .25 + boost * 1);
  }

  // ── The reading: a line from the sensor up into the brain, with small dark Talpeye marks
  // travelling along it, slowly and well apart.
  const mountW = new THREE.Vector3(); machine.updateMatrixWorld(true); mountW.copy(mount).add(new THREE.Vector3(0, .62, 0)).applyMatrix4(machine.matrixWorld);
  const mid = mountW.clone().lerp(B, .5); mid.y += 1.6; mid.x += 1.4;
  const path = new THREE.QuadraticBezierCurve3(mountW, mid, B);
  const pathMat = new THREE.MeshBasicMaterial({ color: 0x8095cf, transparent: true, opacity: 0, depthWrite: false });
  const pathLine = new THREE.Mesh(new THREE.TubeGeometry(path, 80, .02, 5), pathMat); scene.add(pathLine);
  const sigTex = canvasTex(128, 128, () => {});
  markImage("#1A2547", (img) => { const x = sigTex.x, mw = 92, mh = mw * MARK_AR; x.shadowColor = "rgba(45,91,255,.55)"; x.shadowBlur = 10; x.drawImage(img, 64 - mw / 2, 64 - mh * .57, mw, mh); sigTex.tx.needsUpdate = true; });
  const signals = Array.from({ length: 3 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sigTex.tx, transparent: true, depthWrite: false })); s.scale.setScalar(.55); s.renderOrder = 3; s.visible = false; scene.add(s); return s; });

  // ── The plan: a badge that pops up under the machine once the repair is booked. It is real
  // HTML laid over the canvas (crisp, readable text), centred on the plinth and just under its
  // lowest edge on screen.
  // It lives outside the canvas layer, which fades at the bottom. On narrow screens the info
  // panel covers the space under the plinth, so there it sits above the machine instead.
  const plinthRim = Array.from({ length: 24 }, (_, i) => new THREE.Vector3(Math.cos(i / 24 * Math.PI * 2) * 3.1, 0, Math.sin(i / 24 * Math.PI * 2) * 3.1)), badgeAbove = new THREE.Vector3(.2, 2.55, 0);
  const badgeEl = document.createElement("div");
  badgeEl.className = "cine-badge";
  badgeEl.setAttribute("aria-hidden", "true");
  badgeEl.innerHTML = '<i></i><span></span>';
  badgeEl.querySelector("span").textContent = tr("Bearing swap planned Mon 06:00");
  const media = canvas.parentElement || document.body;
  (media.parentElement || media).appendChild(badgeEl);
  const scr = new THREE.Vector3();
  function placeBadge(plan, pop) {
    const on = plan > .01;
    badgeEl.style.visibility = on ? "visible" : "hidden";
    if (!on) return;
    const below = W > 980;
    cam.updateMatrixWorld();
    let sxN, syN;
    if (below) {
      // centre: the plinth's centre; height: the lowest point of its rim on screen
      scr.set(0, 0, 0).project(cam); sxN = scr.x; syN = 1;
      plinthRim.forEach((v) => { scr.copy(v).project(cam); syN = Math.min(syN, scr.y); });
    } else { scr.copy(badgeAbove).project(cam); sxN = scr.x; syN = scr.y; }
    const x = media.offsetLeft + canvas.offsetLeft + (sxN * .5 + .5) * W, y = media.offsetTop + canvas.offsetTop + (-syN * .5 + .5) * H;
    badgeEl.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${pop.toFixed(3)}) translate(-50%, ${below ? "14px" : "-100%"})`;
    badgeEl.style.opacity = Math.min(1, plan * 2).toFixed(3);
  }

  // ── Camera: one shot per step, at the progress the page sets for it (Cine.tsx STEP_AT).
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const S = mountW.clone().add(V(0, -.3, 0));
  const K = [
    [0, V(-.6, 6.4, 8.6), B.clone(), 36],
    [.08, V(-.6, 6.4, 8.6), B.clone(), 36],
    [.3, V(7, 5.2, 12.2), V(.1, 1.2, 0), 36],
    [.5, S.clone().add(V(3.6, 2.6, 5.6)), S.clone().add(V(-.1, -.45, 0)), 36],
    [.7, V(5.4, 6, 15.5), V(.1, 3.3, -1.4), 42],
    [.92, V(5.4, 5.8, 17.5), V(-.2, 3, -.8), 42],
    [1, V(5.4, 5.8, 17.5), V(-.2, 3, -.8), 42],
  ];
  const posCurve = new THREE.CatmullRomCurve3(K.map((k) => k[1]), false, "centripetal");
  const lookCurve = new THREE.CatmullRomCurve3(K.map((k) => k[2]), false, "centripetal");
  const sm = (t) => t * t * (3 - 2 * t);
  const pos = new THREE.Vector3(), look = new THREE.Vector3();
  let sx = 0;
  function measureGap() {
    const [l, r] = opts.frame || [];
    sx = 0;
    if (!l || !r || W <= 980) return;
    const c = canvas.getBoundingClientRect(), a = l.getBoundingClientRect(), b = r.getBoundingClientRect();
    if (!a.width || !b.width) return;
    sx = Math.round(W / 2 - ((a.right + b.left) / 2 - c.left));
  }
  let W = 1, H = 1, p = 0, pTarget = 0, running = false, raf = 0, last = 0, clock = 0;
  function cameraAt(q) {
    let i = 0; while (i < K.length - 2 && q > K[i + 1][0]) i++;
    const [a, , , fa] = K[i], [b, , , fb] = K[i + 1];
    const local = Math.min(1, Math.max(0, (q - a) / (b - a)));
    const u = (i + local) / (K.length - 1);
    posCurve.getPoint(u, pos); lookCurve.getPoint(u, look);
    if (opts.animate) { pos.x += Math.sin(clock * .21) * .12; pos.y += Math.sin(clock * .17) * .06; }
    cam.position.copy(pos); cam.lookAt(look);
    cam.fov = fa + (fb - fa) * sm(local); cam.aspect = W / H;
    if (W / H < 1) cam.fov *= 1.5;
    // The object sits in the middle of the gap between the step menu and the info panel
    // (opts.frame: [left panel, right panel]), not the middle of the canvas.
    if (sx) cam.setViewOffset(W, H, sx, 0, W, H); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }

  const ramp = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const watch = new THREE.Color(0xffd400), ok = new THREE.Color(0x1f9d57);
  const tmp = new THREE.Vector3();
  function frame(t) {
    p = pTarget;
    cameraAt(p);
    // the machine turns slowly on its plinth while it is the subject
    machine.rotation.y = -.35 + Math.sin(t * .15) * .12;
    // 03: the sensor drops onto the gearbox and settles
    const fit = ramp(p, .36, .48), drop = 1 - ease(fit);
    sensor.visible = fit > 0;
    sensor.position.set(mount.x, mount.y + .02 + drop * 1.6, mount.z);
    sensor.rotation.y = drop * 2.5;
    ledMat.color.setHex(Math.sin(t * 4) > 0 ? 0x2d5bff : 0x9db5ff);
    const vib = ramp(p, .42, .48) * (1 - ramp(p, .6, .66));
    waves.forEach((w, i) => { const u = (t * .6 + i / waves.length) % 1; w.scale.setScalar(1 + u * 4); w.material.opacity = vib * (1 - u) * .8; });
    // 04: the reading travels to the brain; it keeps flowing through the plan step
    const flow = ramp(p, .56, .66);
    pathMat.opacity = .7 * flow;
    signals.forEach((s, k) => {
      const u = (t * .12 + k / signals.length) % 1;
      s.visible = flow > .02;
      if (!s.visible) return;
      path.getPoint(u * u * (3 - 2 * u), s.position);
      s.material.opacity = flow * Math.min(1, u * 8, (1 - u) * 6);
      s.material.rotation = -u * 1.4;
    });
    // the brain steps out of the machine and sensor shots, and comes back for the platform
    const bv = 1 - ramp(p, .12, .2) + ramp(p, .56, .64);
    brain.visible = bv > .01;
    [orb.material, mark.material, glow.material, nodeDots.material].forEach((m) => { m.opacity = bv; });
    brainFrame(t, ramp(p, .58, .66) * (1 - ramp(p, .8, .86)));
    linkMat.opacity *= bv;
    // 05: the repair is booked: the badge pops up and the ring turns green
    const plan = ramp(p, .82, .92), pop = plan < 1 ? ease(plan) * (1 + .12 * Math.sin(plan * Math.PI)) : 1;
    placeBadge(plan, pop);
    ringMat.color.copy(watch).lerp(ok, ramp(p, .86, .92));
    ringMat.opacity = .55 + .35 * (.5 + .5 * Math.sin(t * 3)) * (1 - ramp(p, .86, .92)) + .3 * ramp(p, .86, .92);
  }
  const redraw = () => { if (!running && W > 1) { frame(clock); R.render(scene, cam); } };
  const resize = () => { W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return; R.setSize(W, H, false); measureGap(); redraw(); };
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  (opts.frame || []).forEach((el) => el && ro.observe(el));
  function loop(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt; frame(clock); R.render(scene, cam); raf = requestAnimationFrame(loop); }
  resize();
  return {
    progress(v) { pTarget = v; redraw(); },
    run(on) { on = on && opts.animate; if (on === running) return; running = on; if (on) { last = performance.now(); raf = requestAnimationFrame(loop); } else cancelAnimationFrame(raf); },
    dispose() { cancelAnimationFrame(raf); running = false; ro.disconnect(); badgeEl.remove(); disposeObject(scene); R.dispose(); },
  };
}
