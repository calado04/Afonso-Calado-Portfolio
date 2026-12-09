import { createRoot } from "react-dom/client";
import Hero from "@/components/home/Hero";
import Explainer from "@/components/home/Explainer";
import Loop from "@/components/home/Loop";
import Sensor from "@/components/home/Sensor";
import Research from "@/components/home/Research";
import "./globals.css";
import "./embed.css";

/**
 * Live replicas of key sections of Afonso's Talpeye site, built from his own components
 * (copied from ~/Desktop/Talpeye Website/talpeye-site). One section per page: index.html?s=loop.
 * The portfolio embeds each in an iframe, which keeps the site's global CSS away from the
 * portfolio's. The page reports its height to the parent so the iframe fits the section.
 */
const SECTIONS = { hero: Hero, how: Explainer, loop: Loop, sensor: Sensor, research: Research };
type Key = keyof typeof SECTIONS;

const key = (new URLSearchParams(location.search).get("s") || "how") as Key;
const Section = SECTIONS[key] ?? Explainer;
document.documentElement.dataset.s = key;

createRoot(document.getElementById("root")!).render(
  <main id="top">
    <Section />
  </main>,
);

// Report the height (not for the hero, whose height is set by the iframe itself).
if (key !== "hero" && parent !== window) {
  const main = () => document.querySelector("main");
  let last = 0;
  const send = () => {
    const h = Math.ceil(main()?.getBoundingClientRect().height || 0);
    if (h && h !== last) {
      last = h;
      parent.postMessage({ talpeyeEmbed: key, height: h }, "*");
    }
  };
  new ResizeObserver(send).observe(document.body);
  addEventListener("load", send);
  setInterval(send, 1000);
}

// Scrolling over the section scrolls the portfolio page (it uses Lenis, which can't see
// wheel events inside an iframe). Horizontal scrollers inside the section keep theirs.
if (parent !== window) {
  addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      parent.postMessage({ talpeyeWheel: dy }, "*");
    },
    { passive: false },
  );
}
