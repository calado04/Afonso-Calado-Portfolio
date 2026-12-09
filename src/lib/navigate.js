import { lenisRef } from './lenis';

/**
 * Tiny hash router.
 *
 * `#tonight` (any id listed in PROJECT_ROUTES) opens that project's page.
 * Every other `#id` is a section on the home page: we scroll to it smoothly,
 * leaving the project page first if needed. Section links never change the
 * URL, so the browser's own jump never fights the smooth scroll.
 */
export const PROJECT_ROUTES = ['tonight', 'talpeye', 'mls', 'resume'];

let pendingTarget = null;

export const routeFromHash = () => {
  const id = window.location.hash.slice(1);
  return PROJECT_ROUTES.includes(id) ? id : 'home';
};

export function scrollToTarget(id) {
  const lenis = lenisRef.current;
  const element = id ? document.getElementById(id) : null;

  if (!element) {
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (lenis) lenis.scrollTo(element);
  else element.scrollIntoView({ behavior: 'smooth' });
}

export function navigate(href) {
  const id = href.replace(/^#/, '');

  if (PROJECT_ROUTES.includes(id)) {
    window.location.hash = id;
    return;
  }

  // On a project page: go home first, then scroll once the home page has rendered.
  if (routeFromHash() !== 'home') {
    pendingTarget = id;
    window.location.hash = '';
    return;
  }

  scrollToTarget(id);
}

export function takePendingTarget() {
  const target = pendingTarget;
  pendingTarget = null;
  return target;
}
