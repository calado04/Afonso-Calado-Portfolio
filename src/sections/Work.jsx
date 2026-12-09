import { useRef } from 'react';

import Carousel from '../components/ui/Carousel';
import ProjectTile from '../components/ui/ProjectTile';
import SubjectHalftone from '../components/ui/SubjectHalftone';
import { projectGroups } from '../data/projects';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

import carve from '../assets/snowboard-carve.jpg';
import ride from '../assets/snowboard-ride.jpg';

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
          <div className="work__folder">
            <Carousel label={group.title}>
              {group.projects.map((project) => (
                <ProjectTile key={project.id} project={project} />
              ))}
            </Carousel>
          </div>
        </div>
      ))}
    </section>
  );
}
