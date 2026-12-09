"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Wraps a phone screen (any DOM) in a 3D phone: lib/three/phone.js draws the body in WebGL
// and moves the screen with a matching CSS 3D transform. Without WebGL the screen still
// shows, flat, in a rounded frame.
export default function Phone3D({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let dispose: (() => void) | undefined;
    let dead = false;
    import("@/lib/three/phone")
      .then(({ createPhone }) => {
        if (dead || !box.current || !canvas.current || !screen.current) return;
        dispose = createPhone(box.current, canvas.current, screen.current);
        box.current.classList.add("live");
      })
      .catch(() => {});
    return () => {
      dead = true;
      dispose?.();
    };
  }, []);

  return (
    <div className="phone3d" ref={box}>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="phone3d-screen" ref={screen}>
        {children}
      </div>
    </div>
  );
}
