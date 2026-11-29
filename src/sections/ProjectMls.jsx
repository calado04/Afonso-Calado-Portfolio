import { useEffect, useRef } from 'react';

import MlsBoard from '../components/ui/MlsBoard';
import { mls } from '../data/mls';
import { signal } from '../lib/signal';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

import './ProjectTonight.css';
import './ProjectMls.css';

/** Case-study page for the MLS scoreboard redesign. Shares the Tonight page's layout styles. */
export default function ProjectMls() {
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
        .from('.case__mark', { autoAlpha: 0, y: 24, duration: 1.2 })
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
    },
    { scope: rootRef }
  );

  return (
    <article ref={rootRef} className="case case--mls" aria-labelledby="case-title">
      {/* ---------- Header ---------- */}
      <header className="case__head edge">
        <a className="caps link-underline case__back" href="#work">
          ← All projects
        </a>

        <div className="case__intro">
          <MlsBoard className="case__mark mls__mark" />
          <h1 id="case-title" className="case__title">
            {mls.title}
          </h1>
          <p className="caps muted">{mls.tagline}</p>
          <p className="case__lede">{mls.oneLine}</p>
        </div>

        <dl className="case__meta">
          {mls.meta.map((item) => (
            <div key={item.label} className="case__meta-item">
              <dt className="caps muted">{item.label}</dt>
              <dd className={item.value ? '' : 'case__placeholder'}>{item.value ?? item.placeholder}</dd>
            </div>
          ))}
        </dl>
      </header>

      {/* ---------- Live scoreboard ---------- */}
      <figure className="case__hero edge mls__live">
        <iframe className="mls__frame" src={mls.scoreboard.src} title={mls.scoreboard.title} loading="lazy" />
        <figcaption className="muted mls__hint">{mls.scoreboard.hint}</figcaption>
      </figure>

      {/* ---------- Goal scorer card ---------- */}
      <section className="case__section edge case__reveal">
        <h2 className="caps muted case__label">{mls.scorer.label}</h2>

        <div className="case__body">
          <p className="case__statement mls__statement">{mls.scorer.text}</p>
          <iframe className="mls__frame" src={mls.scorer.src} title={mls.scorer.title} loading="lazy" />
        </div>
      </section>

      {/* ---------- Goal update ---------- */}
      <section className="case__section edge case__reveal">
        <h2 className="caps muted case__label">The goal update</h2>

        <div className="case__body">
          <ul className="case__decisions">
            {mls.goalUpdate.map((item) => (
              <li key={item.title}>
                <h3 className="case__item-title">{item.title}</h3>
                <p className="muted">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Replay transition ---------- */}
      <section className="case__section edge case__reveal">
        <h2 className="caps muted case__label">{mls.replay.title}</h2>

        <div className="case__body">
          <p className="case__statement mls__statement">{mls.replay.text}</p>

          <figure className="mls__replay">
            <iframe
              className="mls__replay-frame"
              src={mls.replay.src}
              title="Replay transition: the MLS crest wipes diagonally across the screen, then a REPLAY bug appears in the corner"
              loading="lazy"
            />
            <figcaption className="caps muted">{mls.replay.note}</figcaption>
          </figure>
        </div>
      </section>

      <footer className="case__end edge">
        <a className="case__end-link link-underline" href="#work">
          ← Back to all projects
        </a>
        <p className="muted mls__disclaimer">{mls.disclaimer}</p>
      </footer>
    </article>
  );
}
