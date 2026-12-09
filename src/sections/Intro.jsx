import { useRef } from 'react';

import SubjectHalftone from '../components/ui/SubjectHalftone';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

import me from '../assets/snowboard-portrait.jpg';

import './Intro.css';

/**
 * Opening headline on a white page (after a printed-portfolio reference):
 * a small label and the year above a huge name, with me cut out as a halftone between the two words.
 */
export default function Intro() {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .from('.hero__word', { yPercent: 60, autoAlpha: 0, duration: 1.4, stagger: 0.12 })
        .from('.hero__label, .hero__note', { autoAlpha: 0, y: 10, duration: 1, stagger: 0.08 }, 0.5);
    },
    { scope: rootRef }
  );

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
            <SubjectHalftone className="hero__figure" src={me} alt="Me on a snowboard, drawn as halftone dots" />
            <span className="hero__note" aria-hidden="true">
              <svg className="hero__arrow" viewBox="0 0 40 40" fill="none">
                <path d="M34 36 C 20 34, 10 26, 8 8 M3 14 L8 7 L13 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              That's me
            </span>
          </span>
          <span className="hero__word" aria-hidden="true">
            Calado
          </span>
        </h1>
      </div>
    </section>
  );
}
