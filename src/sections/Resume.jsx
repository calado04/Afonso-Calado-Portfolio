import { useEffect, useRef } from 'react';

import { certificates, contact } from '../data/profile';
import { signal } from '../lib/signal';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

import './Resume.css';

/** Resume page (#resume): the CV as an image, then certificates, with a link to the PDF at the end. */
export default function Resume() {
  const rootRef = useRef(null);

  // Same soft blue glow as the project pages.
  useEffect(() => {
    signal.progress = 1;
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from('.resume__sheet', { autoAlpha: 0, y: 40, duration: 1.2, ease: 'expo.out' });
    },
    { scope: rootRef }
  );

  return (
    <article ref={rootRef} className="resume edge" aria-labelledby="resume-title">
      <header className="resume__head">
        <a className="caps link-underline" href="#work">
          ← All projects
        </a>
        <h1 id="resume-title" className="caps muted resume__title">
          Resume
        </h1>
      </header>

      <img
        className="resume__sheet"
        src={contact.resumeImage}
        width="1696"
        height="2400"
        alt="Afonso Calado's resume: design projects, experience, education, summary, skills and languages."
      />

      <section className="resume__certs" aria-labelledby="resume-certs">
        <h2 id="resume-certs" className="caps muted resume__certs-title">
          Certificates
        </h2>
        <ul className="resume__cert-list">
          {certificates.map((c) => (
            <li key={c.file} className="resume__cert">
              <div>
                <b>{c.title}</b>
                <span className="muted">{c.detail}</span>
              </div>
              <span className="muted resume__cert-date">{c.date}</span>
              <a className="resume__cert-link" href={c.file} target="_blank" rel="noreferrer">
                View ↗
              </a>
            </li>
          ))}
        </ul>
      </section>

      <footer className="resume__end">
        <a className="resume__pdf link-underline" href={contact.resumePdf} target="_blank" rel="noreferrer">
          Open as PDF ↗
        </a>
      </footer>
    </article>
  );
}
