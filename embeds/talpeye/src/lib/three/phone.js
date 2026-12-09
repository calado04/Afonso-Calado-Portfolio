import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// A 3D phone for the Olly chat. The body (graphite metal frame, black glass front, side
// buttons) is drawn in WebGL; the screen is the real chat DOM laid over the glass with a CSS
// 3D transform that matches the WebGL camera, so the text stays crisp, translatable and
// readable by screen readers. The phone holds still at a slight angle.
//
// Scale: 1 scene unit = 100 CSS px. The camera sits D units away with a field of view set
// from the canvas height, so CSS `perspective: D * 100px` on the container matches it.

const PX = 100;
const D = 14;
const BEZEL = 0.12; // black glass around the screen
const THICK = 0.36;
const BEVEL = 0.07;

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export function createPhone(box, canvas, screen) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  const key = new THREE.DirectionalLight(0xbfd0ff, 1.6);
  key.position.set(-4, 6, 8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x6c8dff, 2.2);
  rim.position.set(6, -2, -4);
  scene.add(rim);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, D);

  // Size the phone around the screen element as it is laid out.
  const sw = screen.offsetWidth / PX;
  const sh = screen.offsetHeight / PX;
  const radius = parseFloat(getComputedStyle(screen).borderTopLeftRadius) / PX || 0.4;
  const W = sw + BEZEL * 2;
  const H = sh + BEZEL * 2;
  const R = radius + BEZEL;

  const phone = new THREE.Group();
  scene.add(phone);

  const metal = new THREE.MeshPhysicalMaterial({ color: 0x3a3f4a, metalness: 1, roughness: 0.28, clearcoat: 0.5, clearcoatRoughness: 0.2 });
  const bodyGeo = new THREE.ExtrudeGeometry(roundedRect(W - BEVEL * 2, H - BEVEL * 2, R - BEVEL), {
    depth: THICK - BEVEL * 2,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 8,
    curveSegments: 24,
  });
  bodyGeo.translate(0, 0, -(THICK - BEVEL * 2) / 2);
  phone.add(new THREE.Mesh(bodyGeo, metal));

  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x07080c, metalness: 0, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 });
  const glass = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(W - 0.05, H - 0.05, R - 0.03), 24), glassMat);
  glass.position.z = THICK / 2 + 0.003;
  phone.add(glass);

  const button = (x, y, h) => {
    const g = new THREE.ExtrudeGeometry(roundedRect(0.05, h, 0.024), { depth: 0.12, bevelEnabled: false, curveSegments: 6 });
    g.translate(0, 0, -0.06);
    const m = new THREE.Mesh(g, metal);
    m.position.set(x, y, 0);
    phone.add(m);
  };
  button(-W / 2 - 0.012, H * 0.3, 0.3);
  button(-W / 2 - 0.012, H * 0.17, 0.55);
  button(-W / 2 - 0.012, H * 0.04, 0.55);
  button(W / 2 + 0.012, H * 0.12, 0.85);

  // Sizing: the canvas is larger than the container (room for the tilt); keep the camera
  // and the CSS perspective in step with its height.
  const resize = () => {
    // Layout size, not on-screen size, so a CSS scale on the box keeps WebGL and DOM in step.
    const r = { width: canvas.clientWidth, height: canvas.clientHeight };
    if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.fov = (2 * Math.atan(r.height / 2 / (D * PX)) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    box.style.perspective = `${D * PX}px`;
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(box);

  // Still pose: a slight turn so the metal edge shows. No motion.
  const RX = 0.04;
  const RY = -0.2;
  const zScreen = (THICK / 2 + 0.006) * PX;
  const draw = () => {
    phone.rotation.set(RX, RY, 0);
    renderer.render(scene, camera);
    screen.style.transform = `rotateX(${(-RX).toFixed(4)}rad) rotateY(${RY.toFixed(4)}rad) translateZ(${zScreen.toFixed(1)}px)`;
  };
  const ro2 = new ResizeObserver(() => draw());
  ro2.observe(box);
  draw();

  return () => {
    ro.disconnect();
    ro2.disconnect();
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
    });
    metal.dispose();
    glassMat.dispose();
    env.dispose();
    pmrem.dispose();
    renderer.dispose();
  };
}
