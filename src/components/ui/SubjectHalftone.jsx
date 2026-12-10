import { useEffect, useRef } from 'react';

import { lerp, smoothstep } from '../background/fields';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import { INK_EDGE } from '../../lib/ink/inkField';

/** How wide the soft edge of the ink is, in field units. */
const SOFT = 0.04;

/** Threshold before the ink spreads: only the core of the body shows. */
const START_EDGE = 0.95;

const VERTEX = `
attribute vec2 p;
varying vec2 uv;
void main() {
  uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAGMENT = `
precision mediump float;
uniform sampler2D field;
uniform float edge;
uniform vec3 ink;
varying vec2 uv;
void main() {
  float a = smoothstep(edge, edge + ${SOFT.toFixed(3)}, texture2D(field, uv).r);
  gl_FragColor = vec4(ink * a, a);
}`;

/** WebGL drawer: the threshold runs on the GPU, so a frame costs next to nothing. Null if WebGL is missing. */
const glDrawer = (canvas, image, color) => {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;
  const shader = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  // Linear filtering smooths the field when it is drawn larger than its pixels: clean edges at any size.
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const edgeAt = gl.getUniformLocation(program, 'edge');
  gl.uniform3f(gl.getUniformLocation(program, 'ink'), ...color.map((c) => c / 255));

  return (edge) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(edgeAt, edge);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
};

/** 2D fallback: one table lookup per field pixel. */
const canvasDrawer = (canvas, image, [red, green, blue]) => {
  const context = canvas.getContext('2d');
  const cols = image.naturalWidth;
  const rows = image.naturalHeight;
  const ink = document.createElement('canvas');
  ink.width = cols;
  ink.height = rows;
  const inkContext = ink.getContext('2d', { willReadFrequently: true });
  inkContext.drawImage(image, 0, 0);
  const source = inkContext.getImageData(0, 0, cols, rows).data;
  const field = new Uint8Array(cols * rows);
  for (let index = 0; index < field.length; index += 1) field[index] = source[index * 4];
  const pixels = inkContext.createImageData(cols, rows);
  const words = new Uint32Array(pixels.data.buffer);
  const lut = new Uint32Array(256);
  const rgb = (blue << 16) | (green << 8) | red;
  return (edge) => {
    for (let level = 0; level < 256; level += 1) {
      lut[level] = ((Math.round(255 * smoothstep(edge, edge + SOFT, level / 255)) << 24) | rgb) >>> 0;
    }
    for (let index = 0; index < field.length; index += 1) words[index] = lut[field[index]];
    inkContext.putImageData(pixels, 0, 0);
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(ink, 0, 0, canvas.width, canvas.height);
  };
};

/**
 * Me as one solid ink silhouette with a rough, stamped edge (after his ink-figure references).
 * `field` and `ratio` come from src/assets/ink (pre-rendered from a photo by lib/ink/makeInkField.js).
 * The ink spreads out from the body as soon as the figure is on screen: the core first, the limbs after.
 */
export default function SubjectHalftone({ field, ratio, alt, color = '#0b0d13', className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const reduceMotion = prefersReducedMotion();
    const state = { reveal: reduceMotion ? 1 : 0 };
    const rgb = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));

    let draw = null;
    let frameId = 0;
    let tween;
    let seen;
    let disposed = false;

    const frame = () => {
      frameId = 0;
      draw?.(lerp(START_EDGE, INK_EDGE, state.reveal));
    };
    const requestDraw = () => {
      if (!frameId) frameId = requestAnimationFrame(frame);
    };

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.max(1, Math.round(box.width * dpr));
      canvas.height = Math.max(1, Math.round(box.height * dpr));
      requestDraw();
    };
    const observer = new ResizeObserver(resize);

    const image = new Image();
    image.src = field;
    image
      .decode()
      .then(() => {
        if (disposed) return;
        draw = glDrawer(canvas, image, rgb) ?? canvasDrawer(canvas, image, rgb);
        observer.observe(canvas);
        if (reduceMotion) return;
        // Start when on screen: the hero right away, the lower figures when scrolled to.
        seen = new IntersectionObserver((entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          seen.disconnect();
          tween = gsap.to(state, { reveal: 1, duration: 1.6, ease: 'power3.out', onUpdate: requestDraw });
        });
        seen.observe(canvas);
      })
      .catch(() => {});

    return () => {
      disposed = true;
      observer.disconnect();
      seen?.disconnect();
      tween?.kill();
      cancelAnimationFrame(frameId);
    };
  }, [field, color]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ aspectRatio: ratio }}
      role="img"
      aria-label={alt}
    />
  );
}
