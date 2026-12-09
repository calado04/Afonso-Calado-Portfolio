import { useEffect, useRef } from 'react';

import TalpeyeShowcase from '../components/ui/TalpeyeShowcase';
import { talpeye } from '../data/talpeye';
import { signal } from '../lib/signal';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

import './ProjectTonight.css'; // shared .case page styles
import './ProjectTalpeye.css';

/** Case-study page for the Talpeye website: header, hero, brief, then the site section by section. */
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
        .from('.talpeye__hero', { autoAlpha: 0, y: 48, scale: 0.97, duration: 1.4 }, 0.2);

      gsap.utils.toArray('.case__reveal, .talpeye__shot').forEach((block) => {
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

  return (
    <article ref={rootRef} className="case case--tonight case--talpeye" aria-labelledby="case-title">
      <header className="case__head edge">
        <a className="caps link-underline case__back" href="#work">
          ← All projects
        </a>

        <div className="case__intro">
          <div className="case__title-row">
            <h1 id="case-title" className="case__title">
              <img className="talpeye__mark" src="projects/talpeye/logo.png" alt={talpeye.title} />
            </h1>
          </div>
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

      <div className="edge">
        <img className="talpeye__hero" src={talpeye.hero.src} alt={talpeye.hero.alt} width="1800" height="1632" />
      </div>

      <section className="case__section edge case__reveal">
        <h2 className="caps muted case__label">The brief</h2>
        <p className="case__statement">{talpeye.brief}</p>
      </section>

      <section className="case__section edge" aria-labelledby="talpeye-live">
        <h2 id="talpeye-live" className="caps muted case__label">
          {talpeye.live.title}
        </h2>
        <p className="case__statement talpeye__live-text">{talpeye.live.text}</p>
        <div className="talpeye__live">
          <TalpeyeShowcase />
        </div>
      </section>

      <section className="case__section edge" aria-labelledby="talpeye-site">
        <h2 id="talpeye-site" className="caps muted case__label">The site</h2>
        <div className="talpeye__shots">
          {talpeye.sections.map((shot) => (
            <figure key={shot.src} className="talpeye__shot">
              <img src={shot.src} alt={`Talpeye website: ${shot.title}`} loading="lazy" width="1800" />
              <figcaption>
                <span className="case__phone-title">{shot.title}</span>
                <span className="muted">{shot.text}</span>
              </figcaption>
            </figure>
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
