'use client';

import { useSyncExternalStore } from 'react';

/**
 * useMotionHold: true while an animated component must hold a still frame.
 *
 * Holds when any of these is true, and follows each one live:
 * - the component's own `paused` prop;
 * - the OS asks for reduced motion (`prefers-reduced-motion: reduce`);
 * - the host page sets `data-motion-paused` on <html> (a site-wide
 *   "Pause animations" control, WCAG 2.2.2 Pause, Stop, Hide).
 *
 * Dependency-free so it can ship with each component. During SSR and
 * hydration it reports only the `paused` prop.
 */
const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';
const ATTR = 'data-motion-paused';

function getSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  const reduced = typeof window.matchMedia === 'function' && window.matchMedia(REDUCE_QUERY).matches;
  return reduced || document.documentElement.hasAttribute(ATTR);
}

function subscribe(onChange: () => void) {
  if (typeof window === 'undefined') return () => {};
  const mq = typeof window.matchMedia === 'function' ? window.matchMedia(REDUCE_QUERY) : null;
  mq?.addEventListener?.('change', onChange);
  const observer = typeof MutationObserver !== 'undefined' ? new MutationObserver(onChange) : null;
  observer?.observe(document.documentElement, { attributes: true, attributeFilter: [ATTR] });
  return () => {
    mq?.removeEventListener?.('change', onChange);
    observer?.disconnect();
  };
}

const getServerSnapshot = () => false;

export function useMotionHold(paused = false): boolean {
  const external = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return paused || external;
}
