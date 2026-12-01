'use client';

import React, { useLayoutEffect, useRef, useState } from 'react';
import { Zap } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useMotionHold } from '../../lib/motion-hold';

export interface NeonEdgeButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  /** Laps of the travelling edge light per 3 seconds (1 = one lap in 3s). */
  speed?: number;
  /** Draw the pixel-stepped gold glow outside the edge. */
  glow?: boolean;
  /** Hold the travelling light still (also held by reduced motion and the site-wide Pause animations setting). */
  paused?: boolean;
}

/** Length of the travelling light, in CSS px (12 Ore units). */
const SEGMENT = 24;

/*
 * Ore UI "neon edge": the button is a dark Ore control (outline, bevel,
 * stroke, ledge) set in a hard-edged gold frame:
 * - a 1-unit (2px) bright gold edge right outside the dark outline
 *   (#e1be7b, #ebcd92 on hover);
 * - with `glow`, three more 1-unit rings of gold at falling opacity
 *   (about 50%, 30% and 15% after compositing): a stepped glow, no blur;
 * - a 12-unit light that runs round the edge in whole 2px steps: an ivory
 *   core on the edge ring plus a bright gold flare on the two glow rings
 *   outside it (80% and 35%).
 * The frame is box-shadow on a wrapper, so it never changes layout. The
 * button keeps the Ore focus ring (ivory, 1 unit, just outside the gold
 * edge) and the pressed sink (the gap above a sunk face shows the #120c10
 * frame).
 */
export const NeonEdgeButton: React.FC<NeonEdgeButtonProps> = ({
  children = 'Deploy preview',
  speed = 1,
  glow = true,
  paused = false,
  className,
  type = 'button',
  ...props
}) => {
  const hold = useMotionHold(paused);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      setBox((b) => (b && b.w === w && b.h === h ? b : { w, h }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const laps = Math.max(0.05, speed);
  const duration = 3 / laps;
  // edge ring centre line: 1 unit outside the button box
  const perimeter = box ? 2 * (box.w + 2 + box.h + 2) : 0;
  const steps = Math.max(1, Math.round(perimeter / 2)); // one step = one GUI pixel (2px)

  const run: React.CSSProperties = {
    strokeDasharray: `${SEGMENT} ${Math.max(0, perimeter - SEGMENT)}`,
    animation: `vantablack-neon-run ${duration}s steps(${steps}) infinite`,
    animationPlayState: hold ? 'paused' : 'running',
    ['--neon-run' as string]: `${-perimeter}px`,
  };

  return (
    <span
      ref={wrapRef}
      className={cn(
        'group/neon relative inline-flex bg-[#120c10] [--neon-edge:#e1be7b] hover:[--neon-edge:#ebcd92] has-[:active]:[--neon-edge:#ebcd92]',
        glow
          ? 'shadow-[0_0_0_2px_var(--neon-edge),0_0_0_4px_rgb(225_190_123/0.29),0_0_0_6px_rgb(225_190_123/0.18),0_0_0_8px_rgb(225_190_123/0.15)]'
          : 'shadow-[0_0_0_2px_var(--neon-edge)]',
        className
      )}
    >
      <style>{'@keyframes vantablack-neon-run { from { stroke-dashoffset: 0px; } to { stroke-dashoffset: var(--neon-run); } }'}</style>

      {/* Travelling light: under the button, so the focus ring covers the
          core while the flare stays visible outside it. */}
      {box && perimeter > SEGMENT && (
        <svg
          aria-hidden="true"
          width={box.w + 8}
          height={box.h + 8}
          shapeRendering="crispEdges"
          className="pointer-events-none absolute -top-[4px] -left-[4px] z-0 overflow-visible"
        >
          {glow && (
            <>
              {/* flare: two units of bright gold over the first glow rings */}
              <rect
                x={-1}
                y={-1}
                width={box.w + 10}
                height={box.h + 10}
                pathLength={perimeter}
                fill="none"
                stroke="rgb(235 205 146 / 0.35)"
                strokeWidth={2}
                style={run}
              />
              <rect
                x={1}
                y={1}
                width={box.w + 6}
                height={box.h + 6}
                pathLength={perimeter}
                fill="none"
                stroke="rgb(235 205 146 / 0.8)"
                strokeWidth={2}
                style={run}
              />
            </>
          )}
          <rect
            x={3}
            y={3}
            width={box.w + 2}
            height={box.h + 2}
            pathLength={perimeter}
            fill="none"
            stroke="#fbf9de"
            strokeWidth={2}
            style={run}
          />
        </svg>
      )}

      <button
        type={type}
        className={cn(
          // Ore default (dark) button: 52px tall, 10px side padding, 8px icon gap.
          'mc-button relative z-[1] inline-flex h-[52px] flex-1 items-center justify-center gap-[8px] px-[10px] text-base leading-[20px] text-mc-50 whitespace-nowrap select-none',
          // keyboard focus: the 1-unit ivory ring sits just outside the gold
          // edge (over the first glow ring), so focus reads as a new ring
          // rather than a gold-to-ivory recolour of the edge
          'focus-visible:outline-offset-[2px]! focus-visible:[clip-path:none]!'
        )}
        {...props}
      >
        <Zap aria-hidden="true" className="size-6 shrink-0 text-[#ebcd92]" />
        <span>{children}</span>
      </button>
    </span>
  );
};
