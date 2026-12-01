'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { OreSpinner } from '../../lib/mc';
import { useMotionHold } from '../../lib/motion-hold';

export interface LoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Size of the loader in pixels. Default is 32. */
  size?: number;
  /** Visual animation style variant. Default is 'arc'. */
  variant?: 'arc' | 'dots' | 'line' | 'rings';
  /** Optional accessible text label. */
  label?: string;
  /**
   * Hold a single still frame. It also holds under prefers-reduced-motion
   * or when the page sets `data-motion-paused` on <html>.
   */
  reduceMotion?: boolean;
  /** Custom stroke / fill color. Default inherits or neutral. */
  color?: string;
}

/* Ore UI loading indicators, all on the 2px Ore grid:
 *   arc   → OreSpinner: a 7×7-cell pixel ring, a 4-cell arc stepping
 *           clockwise through 16 frames (75 ms each). 28px by default (Ore md),
 *           never smaller than 28px, 42px / 56px (Ore lg) for bigger sizes.
 *   dots  → three 3-unit cells lit in sequence
 *   line  → Ore loading bar: 2-unit frame, 2-unit gap, white block sweeping
 *           across the track (indeterminate)
 *   rings → square 1-unit outlines stepping out from a centre block */

/** Frame 1 of the Ore spinner (the 4-cell arc at the top right), held when
 *  motion is reduced. */
const STILL_ARC: Array<[number, number]> = [[3, 0], [4, 0], [5, 1], [6, 2]];

const snap = (n: number) => Math.max(2, Math.round(n / 2) * 2);
/** An easing that only lands on whole 2px steps across `px` pixels. */
const steppedEase = (px: number, base: (t: number) => number = (t) => t) => {
  const n = Math.max(1, Math.round(px / 2));
  return (t: number) => Math.round(base(t) * n) / n;
};
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function useFrame(count: number, ms: number, active: boolean) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setFrame((f) => (f + 1) % count), ms);
    return () => window.clearInterval(id);
  }, [count, ms, active]);
  return frame;
}

export const Loader: React.FC<LoaderProps> = ({
  size = 32,
  variant = 'arc',
  label = 'Loading...',
  reduceMotion: reduceMotionProp = false,
  color = 'currentColor',
  className,
  ...props
}) => {
  // Every variant (spinner, dots, sweep, rings) holds one frame while held.
  const reduceMotion = useMotionHold(reduceMotionProp);
  const fill = color;

  const dotFrame = useFrame(4, 300, variant === 'dots' && !reduceMotion);

  // Ore spinner cell, snapped to the nearest preset: 4px → 28px (Ore md, the
  // default), 6px → 42px, 8px → 56px (Ore lg). Never the 14px inline speck.
  const cell: 4 | 6 | 8 = size >= 49 ? 8 : size >= 35 ? 6 : 4;
  // Dots keep their own small cell scale.
  const dotCell = Math.max(2, Math.round(size / 7 / 2) * 2);

  // Ore loading bar (md): 2-unit frame + 2-unit gap at 2px units; 4px units from 48px.
  const unit = size >= 48 ? 4 : 2;
  const frameW = 2 * unit;
  const barW = snap(Math.max(96, size * 6));
  const barH = 16 * unit;
  const trackW = barW - 4 * frameW;
  const block = snap(trackW * 0.32);

  const ringMax = snap(size);
  const ringMin = ringMax - Math.round(ringMax / 8) * 4;

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={cn('inline-flex flex-col items-center justify-center gap-2 text-mc-50', className)}
      {...props}
    >
      {/* 1. Ore spinner (default) */}
      {variant === 'arc' &&
        (reduceMotion ? (
          <svg
            aria-hidden="true"
            width={cell * 7}
            height={cell * 7}
            viewBox="0 0 7 7"
            shapeRendering="crispEdges"
            fill={fill}
            className="shrink-0"
          >
            {STILL_ARC.map(([x, y]) => (
              <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
            ))}
          </svg>
        ) : (
          <OreSpinner cell={cell} color={fill} />
        ))}

      {/* 2. Three cells lit in sequence */}
      {variant === 'dots' && (
        <span aria-hidden="true" className="inline-flex items-center" style={{ gap: dotCell * 2 }}>
          {[0, 1, 2].map((i) => {
            const lit = reduceMotion ? i === 1 : [0, 1, 2, 1][dotFrame] === i;
            return (
              <span
                key={i}
                style={{
                  width: dotCell * 2,
                  height: dotCell * 2,
                  backgroundColor: lit ? fill : '#6e5c66',
                }}
              />
            );
          })}
        </span>
      )}

      {/* 3. Ore loading bar, indeterminate sweep */}
      {variant === 'line' && (
        <div
          aria-hidden="true"
          className="relative overflow-hidden"
          style={{
            width: barW,
            maxWidth: '100%',
            height: barH,
            border: `${frameW}px solid ${fill === 'currentColor' ? '#fbf9de' : fill}`,
            padding: frameW,
          }}
        >
          <div className="relative h-full w-full overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0"
              style={{ width: block, backgroundColor: fill === 'currentColor' ? '#fbf9de' : fill }}
              initial={{ x: reduceMotion ? snap((trackW - block) / 2) : -block }}
              animate={reduceMotion ? { x: snap((trackW - block) / 2) } : { x: [-block, trackW] }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 1.4, repeat: Infinity, ease: steppedEase(trackW + block, easeInOut) }
              }
            />
          </div>
        </div>
      )}

      {/* 4. Square outlines stepping out from a centre block */}
      {variant === 'rings' && (
        <div style={{ width: ringMax, height: ringMax }} className="relative flex items-center justify-center">
          {[0, 1].map((i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className="absolute border-2"
              style={{ borderColor: fill === 'currentColor' ? '#fbf9de' : fill }}
              animate={
                reduceMotion
                  ? { width: ringMax, height: ringMax, opacity: 0.6 }
                  : { width: [ringMin, ringMax], height: [ringMin, ringMax], opacity: [1, 0] }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : {
                      duration: 1.6,
                      repeat: Infinity,
                      delay: i * 0.8,
                      // grow 2px per side per step so both edges stay on the grid
                      ease: steppedEase((ringMax - ringMin) / 2),
                    }
              }
            />
          ))}
          <span
            aria-hidden="true"
            style={{ width: snap(Math.max(4, size * 0.2)), height: snap(Math.max(4, size * 0.2)), backgroundColor: fill }}
          />
        </div>
      )}

      {label && <span className="sr-only">{label}</span>}
    </div>
  );
};
