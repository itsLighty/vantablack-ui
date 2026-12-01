import { openModalLayers } from './modal-stack';

export interface RouteFocusOptions {
  /** Give up looking for the heading after this long (ms). */
  timeoutMs?: number;
  /**
   * Modal layers that were open when the navigation started (the dialog that
   * triggered it, about to close). Focus waits until they have closed and
   * released their inert background. Any other modal open meanwhile means a
   * new dialog was opened, and route focus stands down.
   */
  waitFor?: readonly object[];
  /** Called once, when focus has moved, the attempt gave up or was cancelled. */
  onDone?: () => void;
}

/**
 * After a client-side navigation (2.4.3), move focus to the new page's main
 * heading, so the next Tab continues in the page that was just opened instead
 * of in the footer or header link that opened it.
 *
 * The <h1> inside <main> is made programmatically focusable (tabindex=-1)
 * and gets the site's `focus-ring` class: no ring on programmatic focus, the
 * ivory ring when the browser decides it is :focus-visible (keyboard users).
 * When the page has no visible <h1>, <main> itself takes focus.
 *
 * Lazy pages render a Suspense fallback first, so this waits (one frame at a
 * time, up to `timeoutMs`) for the real heading. A navigation started from a
 * modal (search, phone menu, a drawer) waits for that modal to close first;
 * a modal opened meanwhile makes it stand down. Focus never scrolls the page;
 * scroll reset stays with the navigation handlers. Returns a cancel function.
 */
export function focusMainHeading({ timeoutMs = 4000, waitFor = [], onDone }: RouteFocusOptions = {}): () => void {
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    onDone?.();
  };
  if (typeof window === 'undefined') {
    finish();
    return () => {};
  }
  const start = performance.now();
  let raf = 0;
  let cancelled = false;

  const visible = (el: Element) => el.getClientRects().length > 0;

  const tick = () => {
    if (cancelled) return;
    const timedOut = performance.now() - start > timeoutMs;
    const open = openModalLayers();
    // A dialog opened after the navigation owns focus now.
    if (open.some((layer) => !waitFor.includes(layer))) return finish();
    // The dialog that navigated is still closing: wait for it.
    if (open.length > 0) {
      if (timedOut) return finish();
      raf = requestAnimationFrame(tick);
      return;
    }
    const main = Array.from(document.querySelectorAll<HTMLElement>('main')).find(
      (m) => m.getAttribute('aria-busy') !== 'true' && visible(m),
    );
    const heading = main?.querySelector<HTMLElement>('h1');
    const target = heading && visible(heading) ? heading : timedOut ? main : undefined;
    if (target) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.classList.add('focus-ring');
      target.focus({ preventScroll: true });
      if (document.activeElement === target) return finish();
    }
    if (timedOut) return finish();
    raf = requestAnimationFrame(tick);
  };

  raf = requestAnimationFrame(tick);
  return () => {
    cancelled = true;
    cancelAnimationFrame(raf);
    finish();
  };
}
