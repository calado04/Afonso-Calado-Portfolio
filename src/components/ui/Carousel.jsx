import { Children, useCallback, useEffect, useRef, useState } from 'react';

import { prefersReducedMotion } from '../../lib/gsap';

import './Carousel.css';

/**
 * A row of same-size cards you slide through (swipe, trackpad, arrows, dots, or a click on a side card).
 * The card on the left is the one in focus: full size and bright, the others shrink and dim.
 * `--focus` (0 … 1) on each slide drives the look in CSS and updates every frame while sliding.
 */
export default function Carousel({ label, children }) {
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);
  const items = Children.toArray(children);

  useEffect(() => {
    const track = trackRef.current;
    const slides = [...track.children];
    let frame = 0;

    const update = () => {
      frame = 0;
      // Focus point: the start of the track's content (cards line up on the left).
      const anchor = track.getBoundingClientRect().left + parseFloat(getComputedStyle(track).paddingLeft);
      let best = 0;
      let bestDistance = Infinity;
      slides.forEach((slide, index) => {
        const rect = slide.getBoundingClientRect();
        const distance = Math.abs(rect.left - anchor);
        const focus = Math.max(0, 1 - distance / rect.width);
        slide.style.setProperty('--focus', focus.toFixed(3));
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });
      setActive(best);
    };

    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    track.addEventListener('scroll', request, { passive: true });
    const observer = new ResizeObserver(request);
    observer.observe(track);
    return () => {
      track.removeEventListener('scroll', request);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [items.length]);

  const goTo = useCallback((index) => {
    const track = trackRef.current;
    const slide = track.children[Math.max(0, Math.min(track.children.length - 1, index))];
    if (!slide) return;
    track.scrollTo({
      left: slide.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, []);

  return (
    <div className="carousel" role="region" aria-roledescription="carousel" aria-label={label}>
      <div ref={trackRef} className="carousel__track">
        {items.map((item, index) => (
          <div
            key={item.key ?? index}
            className={`carousel__slide${index === active ? ' is-active' : ''}`}
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${items.length}`}
            // A side card first slides into focus; only the card in focus opens its project.
            onClickCapture={(event) => {
              if (index === active) return;
              event.preventDefault();
              event.stopPropagation();
              goTo(index);
            }}
          >
            <div className="carousel__card">{item}</div>
          </div>
        ))}
      </div>

      <div className="carousel__controls">
        <span className="carousel__count">
          {String(active + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
        </span>
        <div className="carousel__dots">
          {items.map((item, index) => (
            <button
              key={item.key ?? index}
              type="button"
              className={`carousel__dot${index === active ? ' is-active' : ''}`}
              aria-label={`Show project ${index + 1}`}
              aria-current={index === active}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
        <div className="carousel__arrows">
          <button type="button" className="carousel__arrow" aria-label="Previous project" disabled={active === 0} onClick={() => goTo(active - 1)}>
            ←
          </button>
          <button
            type="button"
            className="carousel__arrow"
            aria-label="Next project"
            disabled={active === items.length - 1}
            onClick={() => goTo(active + 1)}
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
}
