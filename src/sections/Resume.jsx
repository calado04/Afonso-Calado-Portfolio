import { useEffect, useRef, useState } from 'react';

import { certificates, contact } from '../data/profile';
import { signal } from '../lib/signal';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

import './Resume.css';

/** Resume page (#resume): the CV as an image (EN / PT switch), then certificates, with a link to the PDF at the end. */
// Page labels per language; the CV image and PDF switch with them.
const LANG = {
  en: {
    image: contact.resumeImage,
    pdf: contact.resumePdf,
    alt: "Afonso Calado's resume: summary, design projects, skills, experience, education and languages.",
    title: 'Resume',
    certs: 'Certificates',
    view: 'View',
    open: 'Open as PDF',
  },
  pt: {
    image: contact.resumeImagePt,
    pdf: contact.resumePdfPt,
    alt: 'Currículo de Afonso Calado: resumo, projetos de design, competências, experiência, educação e idiomas.',
    title: 'Currículo',
    certs: 'Certificados',
    view: 'Ver',
    open: 'Abrir em PDF',
  },
};

export default function Resume() {
  const rootRef = useRef(null);
  const [lang, setLang] = useState('en');
  const t = LANG[lang];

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
          {t.title}
        </h1>
        <div className="resume__lang" role="group" aria-label="Language">
          {['en', 'pt'].map((l) => (
            <button key={l} type="button" className="caps" aria-pressed={lang === l} onClick={() => setLang(l)}>
              {l}
            </button>
          ))}
        </div>
      </header>

      <img
        className="resume__sheet"
        key={lang}
        src={t.image}
        width="1696"
        height="2400"
        alt={t.alt}
      />

      <section className="resume__certs" aria-labelledby="resume-certs">
        <h2 id="resume-certs" className="caps muted resume__certs-title">
          {t.certs}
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
                {t.view} ↗︎
              </a>
            </li>
          ))}
        </ul>
      </section>

      <footer className="resume__end">
        <a className="resume__pdf link-underline" href={t.pdf} target="_blank" rel="noreferrer">
          {t.open} ↗︎
        </a>
      </footer>
    </article>
  );
}
