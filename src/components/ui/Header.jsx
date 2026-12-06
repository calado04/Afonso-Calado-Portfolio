import { useRef } from 'react';

import { contact } from '../../data/profile';
import { gsap, useGSAP } from '../../lib/gsap';

import './Header.css';

const LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Contacts', href: '#contact' },
  { label: 'LinkedIn', href: contact.linkedin },
  // Opens the resume page in a new tab. Hidden on phones (no room); the About contact row links it there.
  { label: 'Resume', href: contact.resume, newTab: true, wideOnly: true },
];

/**
 * Fixed top bar. On the home page the name stays hidden while the intro
 * paragraph is on screen and fades in once it scrolls away — the same hand-off
 * as the reference. On a project page it is always shown.
 */
export default function Header({ route }) {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      if (route !== 'home') {
        gsap.set('.header__name', { autoAlpha: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        '.header__name',
        { autoAlpha: 0, y: 8 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          ease: 'expo.out',
          scrollTrigger: {
            // Pass the element itself: a selector string would be looked up inside this header only.
            trigger: document.getElementById('intro'),
            start: 'bottom 80px',
            end: 'max',
            toggleActions: 'play none none reverse',
          },
        }
      );
    },
    { scope: rootRef, dependencies: [route], revertOnUpdate: true }
  );

  return (
    <header ref={rootRef} className="header edge">
      <a className="header__name" href="#intro">
        Afonso Calado
      </a>

      <nav aria-label="Main">
        <ul className="header__links">
          {LINKS.map((link) => (
            <li key={link.label} className={link.wideOnly ? 'header__link--wide' : undefined}>
              <a
                className="caps link-underline"
                href={link.href}
                {...((link.newTab || link.href.startsWith('http')) && { target: '_blank', rel: 'noreferrer' })}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
