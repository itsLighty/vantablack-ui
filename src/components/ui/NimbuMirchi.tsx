'use client';

import React, { useEffect, useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * A hanging "nimbu-mirchi" charm — a stack of green chillies with a lemon
 * suspended beneath — that swings with physical inertia as the pointer
 * moves across it.
 *
 * Minecraft edition: the illustration is pixel art on an 88 × 128 grid
 * (1 art pixel = 4 CSS px = 2 GUI px), drawn like the game's own HUD
 * sprites: a black outline, flat fills from the formatting palette, one
 * highlight tone top-left and one shade tone bottom-right. It is generated
 * once from simple shape rules and drawn to a pixelated canvas.
 *
 * Motion runs on a pointer-driven MotionValue pipeline that never touches
 * React state during a frame:
 *
 *   pointer  →  MotionValue  →  spring  →  transform  →  rotation / lift
 *
 * The chillies, lemon, knot, and trailing strings each have slightly
 * softer rotation so the layers feel like independent bodies hanging from
 * the same string.
 */
export interface NimbuMirchiProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Maximum rotation in degrees at full pointer offset. */
  maxRotation?: number;
  /** Pointer X spring stiffness. Higher = snappier follow. */
  stiffnessX?: number;
  /** Pointer Y spring stiffness. */
  stiffnessY?: number;
  /** Spring damping. Higher = less swing overshoot. */
  damping?: number;
  /** Optional caption rendered for screen readers. */
  caption?: string;
  className?: string;
}

/* ------------------------------------------------------------- pixel art */

const COLS = 88;
const ROWS = 128;
const CELL = 4; // CSS px per art pixel
const STRING_COL = 43; // the hanging string's column

const C = {
  outline: '#120c10',
  chilli: '#387e24',
  chilliLight: '#9ddf77',
  stem: '#c93636',
  lemon: '#ebcd92',
  lemonShade: '#d9a441',
  lemonLight: '#fbf9de',
  knot: '#4d3b45',
  knotLight: '#6e5c66',
  knotDark: '#2a1d24',
  knotSeam: '#120c10',
  string: '#aba092',
  stringDark: '#4d3b45',
} as const;

type Grid = Map<number, string>;
type Run = { x: number; y: number; w: number; fill: string };

const key = (x: number, y: number) => y * COLS + x;

/** Adds a 1-art-pixel black outline (4-neighbour) around every filled cell. */
function withOutline(grid: Grid): Grid {
  const out: Grid = new Map(grid);
  grid.forEach((_, k) => {
    const x = k % COLS;
    const y = Math.floor(k / COLS);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      if (!grid.has(key(nx, ny))) out.set(key(nx, ny), C.outline);
    }
  });
  return out;
}

/** Merges each row's same-coloured neighbours into one rect. */
function toRuns(grid: Grid): Run[] {
  const runs: Run[] = [];
  for (let y = 0; y < ROWS; y++) {
    let x = 0;
    while (x < COLS) {
      const fill = grid.get(key(x, y));
      if (!fill) {
        x++;
        continue;
      }
      let w = 1;
      while (x + w < COLS && grid.get(key(x + w, y)) === fill) w++;
      runs.push({ x, y, w, fill });
      x += w;
    }
  }
  return runs;
}

/**
 * One chilli: a pod that tapers to a point at its tail, curves slightly,
 * and ends in a green calyx and a dark-red stem. `dir` 1 = stem on the
 * right, -1 = stem on the left.
 */
function addChilli(grid: Grid, x0: number, x1: number, yc: number, bend: number, dir: 1 | -1) {
  const len = x1 - x0;
  const maxH = 6;
  const put = (lx: number, y: number, fill: string) => {
    const x = dir === 1 ? lx : x0 + x1 - lx;
    grid.set(key(x, y), fill);
  };
  for (let c = x0; c <= x1; c++) {
    const t = (c - x0) / len;
    let h = t < 0.45 ? maxH * Math.pow(t / 0.45, 0.8) : maxH;
    if (c >= x1 - 1) h -= 1; // rounded shoulder at the stem end
    const half = Math.max(1, Math.round(h));
    const off = -Math.round(bend * Math.sin(Math.PI * t));
    const top = yc - half + off;
    const bottom = yc + half - 1 + off;
    for (let y = top; y <= bottom; y++) {
      const shine = (y === top && t > 0.08) || (y === top + 1 && t > 0.3 && t < 0.62);
      put(c, y, shine ? C.chilliLight : C.chilli);
    }
  }
  // Calyx: a slightly taller green cap, then the cut stem.
  for (let y = yc - 4; y <= yc + 3; y++) put(x1 + 1, y, y === yc - 4 ? C.chilliLight : C.chilli);
  for (let lx = x1 + 2; lx <= x1 + 5; lx++) {
    put(lx, yc - 1, C.stem);
    put(lx, yc, C.stem);
  }
}

function buildCluster(): Run[] {
  const chillies: Grid = new Map();
  addChilli(chillies, 10, 74, 10, 1, 1);
  addChilli(chillies, 8, 76, 25, -1, -1);
  addChilli(chillies, 12, 74, 40, 1, 1);
  addChilli(chillies, 9, 77, 55, 1, -1);
  const art = withOutline(chillies);
  // The string runs behind the chillies, down to the lemon.
  for (let y = 0; y <= 64; y++) if (!art.has(key(STRING_COL, y))) art.set(key(STRING_COL, y), C.string);
  return toRuns(art);
}

function buildLemon(): Run[] {
  const lemon: Grid = new Map();
  const cx = 44;
  const cy = 84;
  const rx = 22;
  const ry = 20;
  for (let y = cy - ry; y < cy + ry; y++) {
    for (let x = cx - rx; x < cx + rx; x++) {
      const nx = (x + 0.5 - cx) / rx;
      const ny = (y + 0.5 - cy) / ry;
      if (nx * nx + ny * ny > 1) continue;
      const diag = (nx + ny) / Math.SQRT2; // light from the top-left
      const hx = nx + 0.45;
      const hy = ny + 0.5;
      let fill: string = C.lemon;
      if (diag > 0.42) fill = C.lemonShade;
      else if (diag > 0.2 && (x + y) % 2 === 0) fill = C.lemonShade; // dithered terminator
      if (hx * hx + hy * hy * 1.6 < 0.03) fill = C.lemonLight;
      lemon.set(key(x, y), fill);
    }
  }
  // Pores.
  for (const [x, y] of [[34, 78], [50, 72], [41, 92], [52, 86], [30, 88], [45, 81]]) {
    if (lemon.get(key(x, y)) === C.lemon) lemon.set(key(x, y), C.lemonShade);
  }
  // Nipple on the right.
  for (const [x, y] of [[cx + rx, cy - 2], [cx + rx, cy - 1], [cx + rx + 1, cy - 2], [cx + rx + 1, cy - 1]]) {
    lemon.set(key(x, y), C.lemonShade);
  }
  return toRuns(withOutline(lemon));
}

function buildKnot(): Run[] {
  const knot: Grid = new Map();
  const x0 = 38;
  const x1 = 49;
  const y0 = 105;
  const y1 = 111;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      let fill: string = C.knot;
      if (y === y0 || x === x0) fill = C.knotLight;
      if (y === y1 || x === x1) fill = C.knotDark;
      if (x === STRING_COL || x === STRING_COL + 1) fill = C.knotSeam;
      knot.set(key(x, y), fill);
    }
  }
  return toRuns(withOutline(knot));
}

function buildStrings(): Run[] {
  const strings: Grid = new Map();
  const tassel = (x0: number, length: number, phase: number, fill: string) => {
    for (let i = 0; i < length; i++) {
      const x = x0 + Math.round(1.4 * Math.sin(i * 0.45 + phase));
      strings.set(key(x, 113 + i), fill);
    }
  };
  tassel(40, 15, 0, C.string);
  tassel(46, 15, 2, C.string);
  tassel(36, 11, 4, C.stringDark);
  return toRuns(strings);
}

const CLUSTER = buildCluster();
const LEMON = buildLemon();
const KNOT = buildKnot();
const STRINGS = buildStrings();

// Everything is drawn on one canvas, hanging from a pivot 14 art px above the
// charm (the ceiling string). Rows are listed in canvas coordinates.
const LEAD = 14; // art px of string between the pivot and the charm
const PAD = 48; // art px of swing room on each side
const CANVAS_COLS = COLS + PAD * 2;
const CANVAS_ROWS = LEAD + ROWS;

const ALL_RUNS: Run[] = (() => {
  const lead: Run[] = Array.from({ length: LEAD }, (_, y) => ({ x: STRING_COL, y: y - LEAD, w: 1, fill: C.string }));
  // Grouped by colour so each frame switches fillStyle as little as possible.
  return [...lead, ...CLUSTER, ...LEMON, ...KNOT, ...STRINGS]
    .map((r) => ({ ...r, y: r.y + LEAD }))
    .sort((p, q) => (p.fill < q.fill ? -1 : p.fill > q.fill ? 1 : 0));
})();

/* ------------------------------------------------------------- component */

export const NimbuMirchi: React.FC<NimbuMirchiProps> = ({
  maxRotation = 13,
  stiffnessX = 55,
  stiffnessY = 45,
  damping = 9,
  caption,
  className,
  ...props
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  // Normalized pointer offset in [-1, 1] relative to container center.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  // Springs give the charm its physical weight and decay behavior.
  const springX = useSpring(pointerX, {
    stiffness: stiffnessX,
    damping,
    mass: 1.8,
  });
  const springY = useSpring(pointerY, {
    stiffness: stiffnessY,
    damping: damping + 1,
    mass: 1.6,
  });

  // Pointer offset → visible motion. The lift snaps to whole art pixels.
  const translateY = useTransform(springY, (v) => Math.round(v * 5 / 2) * 2);

  // Secondary motion: the bottom of the charm follows a softer, laggier
  // spring than the top, so the layers never read as one rigid object.
  const springLag = useSpring(springX, {
    stiffness: stiffnessX * 0.6,
    damping,
    mass: 2.2,
  });

  // Pixel art is never rotated. The swing is drawn as a pixel-perfect shear
  // instead: every art-pixel row shifts sideways by whole art pixels, by how
  // far it hangs below the pivot times sin(angle) — the way a pendulum leans
  // when drawn on a pixel grid.
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const top = (springX.get() * maxRotation * Math.PI) / 180;
      const bottom = (springLag.get() * maxRotation * Math.PI) / 180;
      const offsets = new Int16Array(CANVAS_ROWS);
      for (let y = 0; y < CANVAS_ROWS; y++) {
        const f = y / (CANVAS_ROWS - 1);
        offsets[y] = Math.round(y * Math.sin(top + (bottom - top) * f));
      }
      ctx.clearRect(0, 0, CANVAS_COLS, CANVAS_ROWS);
      let fill = '';
      for (const r of ALL_RUNS) {
        if (r.fill !== fill) {
          fill = r.fill;
          ctx.fillStyle = fill;
        }
        ctx.fillRect(PAD + r.x + offsets[r.y], r.y, r.w, 1);
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    draw();
    const offA = springX.on('change', schedule);
    const offB = springLag.on('change', schedule);
    return () => {
      offA();
      offB();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [springX, springLag, maxRotation]);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || reducedMotion) return;
    if (typeof element.addEventListener !== 'function') return;

    const handlePointerMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const x = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const y = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

      // Clamp so the spring never runs beyond its intended range.
      pointerX.set(Math.max(-1, Math.min(1, x)));
      pointerY.set(Math.max(-1, Math.min(1, y)));
    };

    const handlePointerLeave = () => {
      // Let the spring ease back to rest rather than snapping.
      pointerX.set(0);
      pointerY.set(0);
    };

    element.addEventListener('pointermove', handlePointerMove);
    element.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      element.removeEventListener('pointermove', handlePointerMove);
      element.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [pointerX, pointerY, reducedMotion]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={caption || 'Hanging nimbu-mirchi charm that swings with the pointer'}
      className={cn(
        'relative flex w-full min-h-[600px] items-start justify-center overflow-hidden touch-none select-none',
        className
      )}
      {...props}
    >
      {/* Ceiling string + charm, hanging from the top-centre pivot. */}
      <motion.canvas
        ref={canvasRef}
        width={CANVAS_COLS}
        height={CANVAS_ROWS}
        aria-hidden="true"
        className="block shrink-0 will-change-transform"
        style={{
          y: translateY,
          width: CANVAS_COLS * CELL,
          height: CANVAS_ROWS * CELL,
          imageRendering: 'pixelated',
        }}
      />

      {caption && <span className="sr-only">{caption}</span>}
    </div>
  );
};

export default NimbuMirchi;
