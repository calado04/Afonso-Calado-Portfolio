import { useRef } from 'react';

import ProjectTile from '../components/ui/ProjectTile';
import { projectGroups } from '../data/projects';
import { signal } from '../lib/signal';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

import './Work.css';

export default function Work() {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      // Background: About (above) stays clean; the dotted sky arrives with the projects
      // and dissolves into the soft glow by the end of the page.
      gsap.to(signal, {
        progress: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: rootRef.current,
          start: 'top 55%',
          end: 'bottom bottom',
          scrub: 0.8,
        },
      });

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
          <h2 id={`work-${group.id}`} className="caps muted work__title">
            {group.title}
          </h2>
          {group.projects.map((project) => (
            <ProjectTile key={project.id} project={project} />
          ))}
        </div>
      ))}
    </section>
  );
}
