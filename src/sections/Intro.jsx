import { useCallback, useRef, useState } from 'react';

import SubjectHalftone from '../components/ui/SubjectHalftone';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

import me from '../assets/snowboard-portrait.jpg';

import './Intro.css';

// Page ready: fonts and the window load, capped so a slow file never blocks the intro.
const pageReady = () =>
  Promise.race([
    Promise.all([
      document.fonts?.ready,
      document.readyState === 'complete'
        ? null
        : new Promise((resolve) => window.addEventListener('load', resolve, { once: true })),
    ]),
    new Promise((resolve) => setTimeout(resolve, 4000)),
  ]);

/**
 * Opening headline on a white page (after a printed-portfolio reference):
 * a small label and the year above a huge name with me cut out in ink between the two words.
 */
export default function Intro() {
  const rootRef = useRef(null);

  // Section change: the glow (with About on it) slides up over the white hero, rounded at the top.
  useGSAP(
    () => {
      const root = document.documentElement;
      const about = document.getElementById('about');
      if (!about) return;
      const setEdge = (progress) => {
        root.style.setProperty('--glow-top', `${(1 - progress) * window.innerHeight}px`);
        root.style.setProperty('--glow-round', `${Math.min(1, (1 - progress) * 4) * 32}px`);
      };
      setEdge(0);
      gsap.timeline({
        scrollTrigger: {
          trigger: about,
          start: 'top bottom',
          end: 'top top',
          scrub: true,
          onUpdate: (self) => setEdge(self.progress),
          onRefresh: (self) => setEdge(self.progress),
        },
      }).to('.hero__block', { scale: 0.92, autoAlpha: 0.35, ease: 'none' });
      return () => {
        root.style.removeProperty('--glow-top');
        root.style.removeProperty('--glow-round');
      };
    },
    { scope: rootRef }
  );

  // Loading: the figure fills with ink from the bottom up while the page loads; the name follows once it is full.
  const [ready] = useState(pageReady);
  const playedRef = useRef(false);
  const introRef = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.set(['.hero__word', '.hero__label'], { autoAlpha: 0 });
      introRef.current = gsap
        .timeline({ paused: true, defaults: { ease: 'expo.out' } })
        .fromTo('.hero__word', { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.4, stagger: 0.12 })
        .fromTo('.hero__label', { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.08 }, 0.5);
      // Safety net: show the name even if the figure never finishes.
      const fallback = gsap.delayedCall(7, () => play());
      return () => fallback.kill();
    },
    { scope: rootRef }
  );

  const play = useCallback(() => {
    if (playedRef.current) return;
    playedRef.current = true;
    introRef.current?.play();
  }, []);

  return (
    <section ref={rootRef} id="intro" className="hero edge">
      <div className="hero__block">
        <div className="hero__labels">
          <p className="hero__label caps">UI / Motion designer</p>
          <p className="hero__label caps">Portfolio 2026</p>
        </div>

        <h1 className="hero__title" aria-label="Afonso Calado">
          <span className="hero__word" aria-hidden="true">
            Afonso
          </span>
          <span className="hero__me">
            <SubjectHalftone
              className="hero__figure"
              src={me}
              alt="Me on a snowboard, as an ink silhouette"
              wait={ready}
              onFilled={play}
              priority
            />
          </span>
          <span className="hero__word" aria-hidden="true">
            Calado
          </span>
        </h1>
      </div>
    </section>
  );
}
