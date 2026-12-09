import { useEffect, useRef } from 'react';

import TalpeyeShowcase from '../components/ui/TalpeyeShowcase';
import { talpeye } from '../data/talpeye';
import { signal } from '../lib/signal';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

import './ProjectTonight.css'; // shared .case page styles
import './ProjectTalpeye.css';

/**
 * Case-study page for the Talpeye website. The live 3D showcase leads (his focus);
 * brief, design and build follow; the rest of the site is a small, quiet gallery.
 */
export default function ProjectTalpeye() {
  const rootRef = useRef(null);

  // Background: the soft blue glow only.
  useEffect(() => {
    signal.progress = 1;
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .from('.case__intro > *', { autoAlpha: 0, y: 20, duration: 1, stagger: 0.08 })
        .from('.talpeye__feature', { autoAlpha: 0, y: 48, scale: 0.98, duration: 1.4 }, 0.25);

      gsap.utils.toArray('.case__reveal').forEach((block) => {
        gsap.from(block, {
          autoAlpha: 0,
          y: 40,
          duration: 1.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: block, start: 'top 88%' },
        });
      });
    },
    { scope: rootRef }
  );

  const { live, design } = talpeye;

  return (
    <article ref={rootRef} className="case case--tonight case--talpeye" aria-labelledby="case-title">
      <header className="case__head edge">
        <a className="caps link-underline case__back" href="#work">
          ← All projects
        </a>

        <div className="case__intro">
          <h1 id="case-title" className="case__title">
            <img className="talpeye__mark" src="projects/talpeye/logo.png" alt={talpeye.title} />
          </h1>
          <p className="caps muted">{talpeye.tagline}</p>
          <p className="case__lede">{talpeye.oneLine}</p>
          <a className="talpeye__visit" href={talpeye.prototype} target="_blank" rel="noreferrer">
            View the prototype ↗
          </a>
        </div>

        <dl className="case__meta">
          {talpeye.meta.map((item) => (
            <div key={item.label} className="case__meta-item">
              <dt className="caps muted">{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      {/* ---------- The highlight: the single-object 3D showcase, live ---------- */}
      <section className="talpeye__feature edge" aria-labelledby="talpeye-live">
        <div className="talpeye__feature-head">
          <h2 id="talpeye-live" className="talpeye__feature-title">
            {live.label}
          </h2>
          <p className="talpeye__feature-text">{live.statement}</p>
        </div>

        <TalpeyeShowcase />

        <ol className="talpeye__objects">
          {live.objects.map((o) => (
            <li key={o.n}>
              <span className="muted">{o.n}</span>
              <b>{o.name}</b>
              <span className="muted">{o.text}</span>
            </li>
          ))}
        </ol>
        <p className="caps muted talpeye__note">{live.note}</p>
      </section>

      {/* ---------- Brief ---------- */}
      <section className="case__section edge case__reveal">
        <h2 className="caps muted case__label">The brief</h2>
        <p className="case__statement">{talpeye.brief}</p>
      </section>

      {/* ---------- Design language ---------- */}
      <section className="case__section edge case__reveal">
        <h2 className="caps muted case__label">Design language</h2>
        <div className="case__body">
          <ul className="talpeye__swatches" aria-label="Colours">
            {design.colours.map((c) => (
              <li key={c.hex}>
                <span className="talpeye__swatch" style={{ background: c.hex }} />
                <b>{c.name}</b>
                <span className="muted">{c.hex}</span>
              </li>
            ))}
          </ul>
          <ul className="case__rows">
            {design.notes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Build ---------- */}
      <section className="case__section edge case__reveal">
        <h2 className="caps muted case__label">Build</h2>
        <div className="case__body">
          <ul className="case__rows">
            {talpeye.build.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- The rest of the site, quietly ---------- */}
      <section className="case__section edge case__reveal" aria-labelledby="talpeye-rest">
        <h2 id="talpeye-rest" className="caps muted case__label">
          The rest of the site
        </h2>
        <div className="talpeye__gallery">
          {talpeye.gallery.map((shot) => (
            <a key={shot.src} className="talpeye__thumb" href={shot.src} target="_blank" rel="noreferrer">
              <img src={shot.src} alt={`Talpeye website: ${shot.title}`} loading="lazy" />
              <span className="muted">{shot.title}</span>
            </a>
          ))}
        </div>
      </section>

      <footer className="case__end edge">
        <a className="case__end-link link-underline" href="#work">
          ← Back to all projects
        </a>
      </footer>
    </article>
  );
}
