import { useEffect, useRef, useState } from 'react';

import TalpeyeLive from '../components/ui/TalpeyeLive';
import TalpeyeShowcase from '../components/ui/TalpeyeShowcase';
import { talpeye } from '../data/talpeye';
import { signal } from '../lib/signal';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

import './ProjectTonight.css'; // shared .case page styles
import './ProjectTalpeye.css';

/**
 * Case-study page for the Talpeye website. The live 3D showcase leads (his focus);
 * The site's hero and key sections are shown big; less important sections sit in a small gallery.
 */
export default function ProjectTalpeye() {
  const rootRef = useRef(null);
  const [openShot, setOpenShot] = useState(0);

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
            View the prototype ↗︎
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

      {/* ---------- The site's headline ---------- */}
      <figure className="talpeye__big edge case__reveal">
        <TalpeyeLive section="hero" title="Hero" fixedHeight />
        <figcaption className="muted">{talpeye.hero.caption}</figcaption>
      </figure>

      {/* ---------- Brief ---------- */}
      <section className="case__section edge case__reveal">
        <h2 className="caps muted case__label">The brief</h2>
        <p className="case__statement">{talpeye.brief}</p>
      </section>

      {/* ---------- The highlight: the single-object 3D showcase, live ---------- */}
      <section className="talpeye__feature edge" aria-labelledby="talpeye-live">
        <div className="case__section talpeye__feature-head">
          <h2 id="talpeye-live" className="caps muted case__label">
            {live.label}
          </h2>
          <p className="case__statement">{live.statement}</p>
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

      {/* ---------- Key sections, full width ---------- */}
      <section className="case__section edge" aria-labelledby="talpeye-key">
        <h2 id="talpeye-key" className="caps muted case__label">
          Key sections, live
        </h2>
        <div className="talpeye__keys">
          {talpeye.key.map((shot) => (
            <figure key={shot.src} className="talpeye__big case__reveal">
              <TalpeyeLive section={shot.section} title={shot.title} />
              <figcaption>
                <b>{shot.title}</b> <span className="muted">{shot.text}</span>
              </figcaption>
            </figure>
          ))}
        </div>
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
          More of the site
        </h2>
        <div className="talpeye__gallery">
          <figure className="talpeye__open" key={talpeye.more[openShot].src}>
            <img
              src={talpeye.more[openShot].src}
              alt={`Talpeye website: ${talpeye.more[openShot].title}`}
              width="1800"
            />
            <figcaption>{talpeye.more[openShot].title}</figcaption>
          </figure>
          <div className="talpeye__standby" role="group" aria-label="Other sections">
            {talpeye.more.map((shot, i) => (
              <button
                key={shot.src}
                type="button"
                className="talpeye__thumb"
                aria-pressed={i === openShot}
                onClick={() => setOpenShot(i)}
              >
                <img src={shot.src} alt="" loading="lazy" width="1800" />
                <span>{shot.title}</span>
              </button>
            ))}
          </div>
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
