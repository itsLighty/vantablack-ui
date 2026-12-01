'use client';

import { useEffect, useState } from 'react';

/** The 16 ring cells of the 7×7 Ore spinner, clockwise from the top. */
const RING: Array<[number, number]> = [
  [3, 0], [4, 0], [5, 1], [6, 2], [6, 3], [6, 4], [5, 5], [4, 6],
  [3, 6], [2, 6], [1, 5], [0, 4], [0, 3], [0, 2], [1, 1], [2, 0],
];
/** Ore draws a 4-cell arc that steps one ring cell per frame (16 frames). */
const ARC = 4;

/**
 * True while motion must hold still: live `prefers-reduced-motion: reduce`,
 * or a host page that sets `data-motion-paused` on <html> (the Vantablack UI docs
 * "Pause animations" setting, WCAG 2.2.2).
 */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;
    const read = () => setReduced(Boolean(mq?.matches) || root.hasAttribute('data-motion-paused'));
    read();
    mq?.addEventListener?.('change', read);
    const observer = typeof MutationObserver !== 'undefined' ? new MutationObserver(read) : null;
    observer?.observe(root, { attributes: true, attributeFilter: ['data-motion-paused'] });
    return () => {
      mq?.removeEventListener?.('change', read);
      observer?.disconnect();
    };
  }, []);
  return reduced;
}

export interface OreSpinnerProps {
  /**
   * Cell size in px (one Ore unit = 2px). 2 → 14px inline spinner (fits a
   * 16px text line), 4 → 28px (Ore md), 8 → 56px (Ore lg).
   */
  cell?: 2 | 4 | 6 | 8;
  /** Cell colour. Defaults to currentColor (white on dark Ore surfaces). */
  color?: string;
  className?: string;
  /** Accessible label; when omitted the spinner is decorative. */
  label?: string;
  /** Hold a single frame (also automatic under reduced motion). */
  paused?: boolean;
}

/**
 * Ore UI loading spinner (OreSpinner): a 7×7 pixel ring, a 4-cell arc
 * stepping clockwise through 16 frames, 75 ms each. Hard pixels only; with
 * reduced motion it holds a single frame.
 */
export function OreSpinner({ cell = 2, color = 'currentColor', className, label, paused = false }: OreSpinnerProps) {
  const reduced = usePrefersReducedMotion() || paused;
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setFrame((f) => (f + 1) % RING.length), 75);
    return () => window.clearInterval(id);
  }, [reduced]);
  const size = cell * 7;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 7 7"
      fill={color}
      shapeRendering="crispEdges"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={['inline-block shrink-0 align-middle', className].filter(Boolean).join(' ')}
    >
      {Array.from({ length: ARC }, (_, i) => {
        const [x, y] = RING[(frame + i) % RING.length];
        return <rect key={i} x={x} y={y} width={1} height={1} />;
      })}
    </svg>
  );
}

/**
 * @deprecated Java Edition's LoadingDotsText ("O o o"). Ore UI uses
 * OreSpinner; this now renders the inline 14px OreSpinner so older call
 * sites stay on-style.
 */
export function LoadingDots({ className }: { className?: string }) {
  return <OreSpinner cell={2} className={className} />;
}

/**
 * Ore pagination arrow: the 8×10px stepped chevron measured from the Ore
 * pagination reference (3px ends and tip).
 */
export function OreChevron({ direction, className }: { direction: 'left' | 'right'; className?: string }) {
  // right-pointing, 1px cells (measured from the Ore reference):
  // XXX..... ×2 / ..XXX... / ...XXX.. / .....XXX ×2 / ...XXX.. / ..XXX... / XXX..... ×2
  const d = 'M0 0h3v2H0zM2 2h3v1H2zM3 3h3v1H3zM5 4h3v2H5zM3 6h3v1H3zM2 7h3v1H2zM0 8h3v2H0z';
  return (
    <svg
      width={8}
      height={10}
      viewBox="0 0 8 10"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
      className={['inline-block shrink-0', className].filter(Boolean).join(' ')}
      style={direction === 'left' ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path d={d} />
    </svg>
  );
}
