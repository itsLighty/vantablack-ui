import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useAnimationFrame, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { useMotionHold } from '../../lib/motion-hold';

export interface OrbitalLoadingRingProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: number;
  speed?: number;
  variant?: 'default' | 'dense' | 'minimal';
  label?: string;
  /**
   * Hold the first frame. It also holds under prefers-reduced-motion or when
   * the page sets `data-motion-paused` on <html>.
   */
  paused?: boolean;
}

/* Ore UI edition: a scaled-up OreSpinner. Every mark is a whole 2px cell in
   ONE crisp-edged SVG (no translated sprites, so nothing can land on a
   sub-pixel and blur):
   - two stepped 1-cell rings on the 2px grid (outer dashed #392a32, inner
     solid #6e5c66);
   - on each ring an Ore-spinner arc (a quarter of the ring's cells) that
     steps one cell at a time — outer clockwise and linear, inner
     counter-clockwise and eased per turn;
   - a 6×6-cell core that blinks white / #dcd1bc in hard steps.
   `dense` adds a second, opposite arc on both rings; `minimal` keeps only the
   outer ring and the core. Reduced motion holds the first frame. */

const GP = 2; // one Ore unit in CSS px

type Cell = [number, number];

/** Cells of a 1-cell-thick stepped circle, clockwise from 12 o'clock. */
function ringCells(n: number, r: number): Cell[] {
  const c = n / 2;
  const withAngle: Array<{ cell: Cell; a: number }> = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dx = x + 0.5 - c;
      const dy = y + 0.5 - c;
      if (Math.abs(Math.hypot(dx, dy) - r) >= 0.5) continue;
      // 0 at 12 o'clock, growing clockwise
      const a = (Math.atan2(dx, -dy) + Math.PI * 2) % (Math.PI * 2);
      withAngle.push({ cell: [x, y], a });
    }
  }
  withAngle.sort((p, q) => p.a - q.a);
  return withAngle.map((p) => p.cell);
}

/** Every other run of cells, for the dashed outer track (12 dashes). */
function dashed(cells: Cell[], dashes = 12): Cell[] {
  const len = cells.length;
  return cells.filter((_, i) => Math.floor((i / len) * dashes * 2) % 2 === 0);
}

/** `count` consecutive ring indices ending at `head` (wrapping). */
function arc(head: number, count: number, len: number): number[] {
  const out: number[] = [];
  for (let k = 0; k < count; k++) out.push((((head - k) % len) + len) % len);
  return out;
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export const OrbitalLoadingRing: React.FC<OrbitalLoadingRingProps> = ({
  size = 72,
  speed = 1,
  variant = 'default',
  label = 'Loading',
  paused = false,
  className,
  style,
  ...props
}) => {
  const systemReduce = useReducedMotion();
  const hold = useMotionHold(paused);
  const reduce = Boolean(systemReduce) || hold;
  const safeSpeed = speed > 0 ? speed : 1;
  const durationOuter = 2400 / safeSpeed;
  const durationInner = 1600 / safeSpeed;
  const durationCore = `${1.2 / safeSpeed}s`;

  // The drawing is an even number of cells, so its box is a whole multiple
  // of 4px and centres on whole pixels.
  const n = Math.max(16, Math.round(size / GP / 2) * 2);
  const px = n * GP;
  const rOuter = Math.round(n * 0.44);
  const rInner = Math.round(n * 0.28);

  const outer = useMemo(() => ringCells(n, rOuter), [n, rOuter]);
  const inner = useMemo(() => ringCells(n, rInner), [n, rInner]);
  const outerTrack = useMemo(() => dashed(outer), [outer]);

  // Ring positions (cell indices) of the two arc heads. Only re-render when a
  // head moves to the next cell.
  const [heads, setHeads] = useState<[number, number]>([0, 0]);
  const last = useRef<[number, number]>([0, 0]);
  useAnimationFrame((t) => {
    if (reduce) return;
    const o = Math.floor(((t % durationOuter) / durationOuter) * outer.length) % outer.length;
    // counter-clockwise: walk the clockwise list backwards
    const e = easeInOut((t % durationInner) / durationInner);
    const i = (inner.length - (Math.floor(e * inner.length) % inner.length)) % inner.length;
    if (o !== last.current[0] || i !== last.current[1]) {
      last.current = [o, i];
      setHeads([o, i]);
    }
  });
  useEffect(() => {
    if (reduce) setHeads([0, 0]);
  }, [reduce]);

  const outerArcLen = Math.max(4, Math.round(outer.length / 4));
  const innerArcLen = Math.max(4, Math.round(inner.length / 4));
  const outerArc = arc(heads[0], outerArcLen, outer.length);
  const innerArc = arc(heads[1] + innerArcLen - 1, innerArcLen, inner.length);
  const outerArc2 =
    variant === 'dense' ? arc(heads[0] + Math.floor(outer.length / 2), outerArcLen, outer.length) : [];
  const innerArc2 =
    variant === 'dense' ? arc(heads[1] + innerArcLen - 1 + Math.floor(inner.length / 2), innerArcLen, inner.length) : [];

  const core = Math.max(4, Math.round(n / 8) & ~1); // even cell count
  const corePos = n / 2 - core / 2;

  const rects = (cells: Cell[], fill: string, key: string) =>
    cells.map(([x, y]) => <rect key={`${key}${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} />);
  const pick = (ring: Cell[], idx: number[]) => idx.map((k) => ring[k]);

  return (
    <div
      role="status"
      aria-label={label}
      className={cn('relative inline-flex items-center justify-center text-mc-50 select-none', className)}
      style={{ width: px, height: px, ...style }}
      {...props}
    >
      <style>{`
        @keyframes vantablack-orbit-core-blink {
          0%, 49.99% { fill: #fbf9de; }
          50%, 100% { fill: #dcd1bc; }
        }
        @media (prefers-reduced-motion: reduce) {
          .vantablack-orbit-core-pulse { animation: none !important; }
        }
      `}</style>
      <span className="sr-only">{label}</span>

      <svg
        className="pointer-events-none block shrink-0"
        width={px}
        height={px}
        viewBox={`0 0 ${n} ${n}`}
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {/* Stepped tracks */}
        {rects(outerTrack, '#392a32', 'ot')}
        {variant !== 'minimal' && rects(inner, '#6e5c66', 'it')}

        {/* Ore-spinner arcs: one ring cell per step */}
        {variant === 'dense' && rects(pick(outer, outerArc2), '#aba092', 'o2')}
        {rects(pick(outer, outerArc), '#fbf9de', 'oa')}
        {variant === 'dense' && rects(pick(inner, innerArc2), '#aba092', 'i2')}
        {variant !== 'minimal' && rects(pick(inner, innerArc), '#ebe3cb', 'ia')}

        {/* Blinking core */}
        <rect
          className="vantablack-orbit-core-pulse"
          x={corePos}
          y={corePos}
          width={core}
          height={core}
          fill="#fbf9de"
          style={reduce ? undefined : { animation: `vantablack-orbit-core-blink ${durationCore} steps(1, end) infinite` }}
        />
      </svg>
    </div>
  );
};
