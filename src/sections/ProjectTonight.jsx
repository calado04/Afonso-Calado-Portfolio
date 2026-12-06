import { useEffect, useRef } from 'react';

import TonightLogo from '../components/ui/TonightLogo';
import { tonight } from '../data/tonight';
import { signal } from '../lib/signal';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

import './ProjectTonight.css';

/** Case-study page for Tonight, in the kit's order: hero, problem, screens, decisions, build, promo. */
export default function ProjectTonight() {
  const rootRef = useRef(null);
  const reduceMotion = prefersReducedMotion();

  // Background: the soft blue glow only (progress 1 = halftone fully dissolved).
  useEffect(() => {
    signal.progress = 1;
  }, []);

  useGSAP(
    () => {
      if (reduceMotion) return;

      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .from('.case__mark', { autoAlpha: 0, y: 24, scale: 0.9, duration: 1.2 })
        .from('.case__intro > *', { autoAlpha: 0, y: 20, duration: 1, stagger: 0.08 }, 0.15)
        .from('.case__hero', { autoAlpha: 0, y: 48, scale: 0.97, duration: 1.4 }, 0.3);

      gsap.utils.toArray('.case__reveal').forEach((block) => {
        gsap.from(block, {
          autoAlpha: 0,
          y: 40,
          duration: 1.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: block, start: 'top 85%' },
        });
      });

      gsap.from('.case__phone', {
        autoAlpha: 0,
        y: 80,
        duration: 1.3,
        ease: 'expo.out',
        stagger: 0.1,
        scrollTrigger: { trigger: '.case__screens', start: 'top 80%' },
      });
    },
    { scope: rootRef }
  );

  return (
    <article ref={rootRef} className="case case--tonight" aria-labelledby="case-title">
      {/* ---------- Header ---------- */}
      <header className="case__head edge">
        <a className="caps link-underline case__back" href="#work">
          ← All projects
        </a>

        <div className="case__intro">
          <div className="case__title-row">
            <h1 id="case-title" className="case__title">
              {tonight.title}
            </h1>
            <TonightLogo className="case__mark" withWordmark={false} />
          </div>
          <p className="caps muted">{tonight.tagline}</p>
          <p className="case__lede">{tonight.oneLine}</p>
        </div>

        <dl className="case__meta">
          {tonight.meta.map((item) => (
            <div key={item.label} className="case__meta-item">
              <dt className="caps muted">{item.label}</dt>
              <dd className={item.value ? '' : 'case__placeholder'}>{item.value ?? item.placeholder}</dd>
            </div>
          ))}
        </dl>
      </header>

      {/* ---------- Hero loop ---------- */}
      <div className="case__hero edge">
        <video
          className="case__hero-video"
          src={tonight.heroVideo.src}
          poster={tonight.heroVideo.poster}
          autoPlay={!reduceMotion}
          controls={reduceMotion}
          muted
          loop
          playsInline
          preload="auto"
          aria-label="Tonight running on a floating 3D phone: map, venue sheet, feed, What's On Tonight, a profile and a chat"
        />
      </div>

      {/* ---------- Problem ---------- */}
      <section className="case__section edge case__reveal">
        <h2 className="caps muted case__label">The problem</h2>
        <p className="case__statement">{tonight.problem}</p>
      </section>

      {/* ---------- Screens ---------- */}
      <section className="case__screens edge" aria-label="App screens">
        {tonight.screens.map((screen) => (
          <figure key={screen.src} className="case__phone">
            <img src={screen.src} alt={`Tonight: ${screen.title}`} loading="lazy" width="720" height="1566" />
            <figcaption>
              <span className="case__phone-title">{screen.title}</span>
              <span className="muted">{screen.text}</span>
            </figcaption>
          </figure>
        ))}
      </section>

      {/* ---------- Design decisions ---------- */}
      <section className="case__section edge case__reveal">
        <h2 className="caps muted case__label">Design decisions</h2>

        <div className="case__body">
          <ul className="case__decisions">
            {tonight.decisions.map((item) => (
              <li key={item.title}>
                <h3 className="case__item-title">{item.title}</h3>
                <p className="muted">{item.text}</p>
              </li>
            ))}
          </ul>

          <ul className="case__chips" aria-label="Comfort details">
            {tonight.comfort.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Build ---------- */}
      <section className="case__section edge case__reveal">
        <h2 className="caps muted case__label">Build</h2>

        <div className="case__body case__build">
          <ul className="case__rows">
            {tonight.build.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <p className="case__stat">
            <span className="case__stat-number">{tonight.tests.count}</span>
            <span className="muted">{tonight.tests.label}</span>
          </p>
        </div>
      </section>

      {/* ---------- Vertical promo ---------- */}
      <section className="case__section edge case__reveal">
        <h2 className="caps muted case__label">Promo</h2>

        <figure className="case__promo">
          <video
            src={tonight.promoVideo.src}
            poster={tonight.promoVideo.poster}
            controls
            playsInline
            preload="metadata"
          />
          <figcaption className="caps muted">{tonight.promoVideo.note}</figcaption>
        </figure>
      </section>

      <footer className="case__end edge">
        <a className="case__end-link link-underline" href="#work">
          ← Back to all projects
        </a>
      </footer>
    </article>
  );
}
