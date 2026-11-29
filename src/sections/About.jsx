import { useRef } from 'react';

import ToolDock from '../components/ui/ToolDock';
import { about, contact, toolGroups } from '../data/profile';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

import portrait from '../assets/snowboard-portrait.jpg';
import carve from '../assets/snowboard-carve.jpg';

import './About.css';

export default function About() {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      // Both photos open upwards from the bottom edge, keeping their rounded corners.
      gsap.from('.about__photo', {
        clipPath: 'inset(100% 0% 0% 0% round 24px)',
        duration: 1.6,
        ease: 'expo.out',
        stagger: 0.2,
        scrollTrigger: { trigger: '.about__photos', start: 'top 80%' },
      });

      gsap.from('.about__photo img', {
        scale: 1.3,
        duration: 2,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.about__photos', start: 'top 80%' },
      });

      gsap.to('.about__photo--side', {
        yPercent: -20,
        ease: 'none',
        scrollTrigger: { trigger: '.about__photos', start: 'top bottom', end: 'bottom top', scrub: true },
      });

      gsap.from('.about__reveal', {
        autoAlpha: 0,
        y: 20,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.08,
        scrollTrigger: { trigger: '.about__text', start: 'top 80%' },
      });
    },
    { scope: rootRef }
  );

  return (
    <section ref={rootRef} id="about" className="about edge">
      <div className="about__text">
        <p className="about__hello about__reveal">Hey there,</p>

        {about.map((line) => (
          <p key={line} className="about__line about__reveal">
            {line}
          </p>
        ))}

        <ToolDock groups={toolGroups} />

        <div id="contact" className="about__contact about__reveal">
          <a className="link-underline" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
          <span className="about__links">
            <a className="caps link-underline" href={contact.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a className="caps link-underline" href={contact.resume} target="_blank" rel="noreferrer">
              Resume
            </a>
          </span>
        </div>
      </div>

      <div className="about__photos">
        <figure className="about__photo about__photo--main">
          <img src={portrait} alt="Afonso snowboarding towards the camera in all-black gear" loading="lazy" />
        </figure>
        <figure className="about__photo about__photo--side">
          <img src={carve} alt="Afonso carving down a groomed slope" loading="lazy" />
        </figure>
      </div>
    </section>
  );
}
