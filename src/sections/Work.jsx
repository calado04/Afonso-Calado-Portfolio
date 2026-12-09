import { useRef } from 'react';

import ProjectTile from '../components/ui/ProjectTile';
import SubjectHalftone from '../components/ui/SubjectHalftone';
import { contact } from '../data/profile';
import { projectGroups } from '../data/projects';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

import carve from '../assets/snowboard-carve.jpg';
import ride from '../assets/snowboard-ride.jpg';
import me from '../assets/snowboard-portrait.jpg';

import './Work.css';

const figures = {
  carve: { src: carve, alt: 'Me carving on a snowboard, as an ink silhouette' },
  ride: { src: ride, alt: 'Me riding a snowboard, as an ink silhouette' },
};

export default function Work() {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.utils.toArray('.tile').forEach((tile) => {
        gsap.from(tile, {
          autoAlpha: 0,
          y: 80,
          scale: 0.94,
          duration: 1.4,
          ease: 'expo.out',
          scrollTrigger: { trigger: tile, start: 'top 92%' },
        });
      });
    },
    { scope: rootRef }
  );

  return (
    <section ref={rootRef} id="work" className="work edge" aria-label="Projects">
      {projectGroups.map((group) => (
        <div key={group.id} className="work__group" aria-labelledby={`work-${group.id}`}>
          <h2 id={`work-${group.id}`} className="work__title">
            <span>{group.title}</span>
            <SubjectHalftone className="work__figure" {...figures[group.figure]} />
          </h2>
          <div className="work__grid" data-count={Math.min(group.projects.length, 3)}>
            {group.projects.map((project) => (
              <ProjectTile key={project.id} project={project} />
            ))}
          </div>
        </div>
      ))}

      {/* Closing: my name with the hero figure, and how to reach me. */}
      <footer className="work__sign">
        <div className="work__sign-left">
          <p className="work__sign-name" aria-label="Afonso Calado">
            <span aria-hidden="true">Afonso Calado</span>
            <SubjectHalftone className="work__sign-figure" src={me} alt="" />
          </p>
        </div>
        <div className="work__sign-info">
          <ul className="work__sign-links">
            <li>
              <span className="caps">Email</span>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </li>
            <li>
              <span className="caps">LinkedIn</span>
              <a href={contact.linkedin} target="_blank" rel="noreferrer">
                Afonso Calado ↗︎
              </a>
            </li>
            <li>
              <span className="caps">Resume</span>
              <a href={contact.resume} target="_blank" rel="noreferrer">
                View resume ↗︎
              </a>
            </li>
          </ul>
        </div>
      </footer>
    </section>
  );
}
