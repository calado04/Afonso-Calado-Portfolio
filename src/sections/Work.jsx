import { useRef } from 'react';

import InkTitle from '../components/ui/InkTitle';
import ProjectTile from '../components/ui/ProjectTile';
import { projectGroups } from '../data/projects';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

import carve from '../assets/snowboard-carve.jpg';
import goggles from '../assets/snowboard-goggles.jpg';

import './Work.css';

const figures = {
  carve: { src: carve, alt: 'Me carving on a snowboard, as an ink silhouette' },
  goggles: { src: goggles, alt: 'Me fixing my goggles, as an ink silhouette', close: 0.03, head: 0.3 },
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
          <InkTitle
            id={`work-${group.id}`}
            label={group.title}
            before={group.titleParts[0]}
            after={group.titleParts[1]}
            {...figures[group.figure]}
          />
          {group.projects.map((project) => (
            <ProjectTile key={project.id} project={project} />
          ))}
        </div>
      ))}
    </section>
  );
}
