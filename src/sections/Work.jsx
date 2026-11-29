import { useRef } from 'react';

import ProjectTile from '../components/ui/ProjectTile';
import { projects } from '../data/projects';
import { signal } from '../lib/signal';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

import './Work.css';

export default function Work() {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      // Background: scrolling through the work fades the dotted sky into the soft glow.
      gsap.to(signal, {
        progress: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: rootRef.current,
          start: 'top 25%', // stays empty until you actually scroll
          endTrigger: document.getElementById('about'), // element, not selector: lives outside this scope
          end: 'top 30%',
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
      {projects.map((project) => (
        <ProjectTile key={project.id} project={project} />
      ))}
    </section>
  );
}
