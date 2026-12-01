'use client';

import React, { useMemo, useEffect, useRef, useState } from 'react';
import { animate, useMotionValue, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { useTheme } from '../../lib/theme/useTheme';
import { useMotionHold } from '../../lib/motion-hold';

/* =========================================================================
 * MorphingShapeLoader
 * A loading indicator that continuously morphs between configurable
 * shapes. The morph happens through real geometry interpolation (not fade
 * in / out): every shape shares the same matched control points, and the
 * points are interpolated between shapes, so the transition is genuinely
 * continuous.
 *
 * Minecraft edition: the interpolated shape is rasterised onto a coarse
 * pixel grid (1 art pixel = 2 GUI px = 4 CSS px), hard-thresholded (no
 * anti-aliasing) and scaled up with nearest-neighbour, like an item sprite.
 * =======================================================================*/

export type ShapeKind = 'circle' | 'square' | 'triangle' | 'hexagon' | 'star' | 'pentagon';

// All shapes are expressed with a fixed number of control points so they
// can be smoothly interpolated.
const SHAPE_POINTS = 8;
const VIEWBOX = 100;
const CENTER = VIEWBOX / 2;
const RADIUS = 36;
/** CSS px per art pixel (2 GUI px). */
const CELL = 4;

type Anchors = Array<[number, number]>;

/**
 * Build the N evenly distributed anchor points of the shape "kind".
 */
function buildAnchors(kind: ShapeKind, points: number, radius: number): Anchors {
  const anchors: Anchors = [];
  for (let i = 0; i < points; i++) {
    const angle = (Math.PI * 2 * i) / points - Math.PI / 2;
    let r = radius;
    switch (kind) {
      case 'circle':
      case 'hexagon':
      case 'pentagon':
        r = radius;
        break;
      case 'square': {
        // Approximate a square: radius varies by angle so the polygon
        // forms right-angle corners.
        const localAngle = ((angle + Math.PI / 2) % (Math.PI / 2)) - Math.PI / 4;
        r = radius / Math.cos(localAngle);
        break;
      }
      case 'triangle': {
        // 3 large points, 5 small intermediate points
        const phase = (angle + Math.PI / 2) / (Math.PI * 2);
        const peakDist = Math.abs(((phase * 3) % 1) - 0.5);
        const factor = 1 - Math.min(1, peakDist * 1.6);
        r = radius * (0.45 + factor * 0.55);
        break;
      }
      case 'star': {
        // 5 outer points + 5 inner points; with 8 anchors, alternate
        const phase = (angle + Math.PI / 2) / (Math.PI * 2);
        const cycle = phase * 5;
        const within = cycle - Math.floor(cycle);
        const isPeak = within < 0.5;
        r = radius * (isPeak ? 1 : 0.45);
        break;
      }
    }

    anchors.push([CENTER + Math.cos(angle) * r, CENTER + Math.sin(angle) * r]);
  }
  return anchors;
}

const lerpAnchors = (a: Anchors, b: Anchors, t: number): Anchors =>
  a.map(([x, y], i) => [x + (b[i][0] - x) * t, y + (b[i][1] - y) * t]);

/** #rgb / #rrggbb / rgb() → [r, g, b] via the canvas colour parser. */
function parseColor(ctx: CanvasRenderingContext2D, color: string): [number, number, number] {
  ctx.fillStyle = '#120c10';
  ctx.fillStyle = color;
  const v = String(ctx.fillStyle);
  if (v.startsWith('#') && v.length === 7) {
    return [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16)];
  }
  const m = v.match(/\d+(\.\d+)?/g);
  return m ? [Number(m[0]), Number(m[1]), Number(m[2])] : [255, 255, 255];
}

/**
 * Rasterise the shape onto a (grid × grid) canvas: draw it, threshold the
 * coverage to fully on / off, then paint it in one solid colour.
 */
function drawShape(
  canvas: HTMLCanvasElement,
  anchors: Anchors,
  color: string,
  strokeWidth: number,
  filled: boolean
) {
  const grid = canvas.width;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  const k = grid / VIEWBOX;

  ctx.clearRect(0, 0, grid, grid);
  ctx.beginPath();
  anchors.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x * k, y * k) : ctx.lineTo(x * k, y * k)));
  ctx.closePath();
  ctx.fillStyle = '#fbf9de';
  ctx.strokeStyle = '#fbf9de';
  ctx.lineJoin = 'miter';
  ctx.miterLimit = 4;
  if (filled) ctx.fill();
  else {
    // At least 2 art pixels thick so the outline reads as a solid band.
    ctx.lineWidth = Math.max(2, Math.round(strokeWidth * grid));
    ctx.stroke();
  }

  const img = ctx.getImageData(0, 0, grid, grid);
  const src = img.data;
  const on = new Uint8Array(grid * grid);
  for (let i = 0; i < on.length; i++) on[i] = src[i * 4 + 3] >= 128 ? 1 : 0;

  const [r, g, b] = parseColor(ctx, color);

  const out = ctx.createImageData(grid, grid);
  const d = out.data;
  for (let i = 0; i < on.length; i++) {
    if (!on[i]) continue;
    d[i * 4] = r;
    d[i * 4 + 1] = g;
    d[i * 4 + 2] = b;
    d[i * 4 + 3] = 255;
  }
  ctx.putImageData(out, 0, 0);
}

export interface MorphingShapeLoaderProps {
  /** Ordered list of shape kinds to cycle through. */
  shapes?: ShapeKind[];
  /** Morph duration per shape change, in seconds. */
  duration?: number;
  /** Hold duration at each shape, in seconds. */
  holdDuration?: number;
  /** When false, the animation freezes after one cycle. */
  loop?: boolean;
  /** Size in pixels (square). */
  size?: number;
  /** Stroke color. */
  color?: string;
  /** Stroke width as a fraction of size. Default 0.08. */
  strokeWidth?: number;
  /** Filled variant instead of stroke. */
  filled?: boolean;
  /** Optional aria label */
  label?: string;
  /** Optional className */
  className?: string;
  /**
   * Hold the current shape (no morphing). It also holds under
   * prefers-reduced-motion or when the page sets `data-motion-paused` on <html>.
   */
  paused?: boolean;
}

export const MorphingShapeLoader: React.FC<MorphingShapeLoaderProps> = ({
  shapes = ['circle', 'square', 'triangle', 'circle'],
  duration = 1.6,
  holdDuration = 0.4,
  loop = true,
  size = 96,
  color,
  strokeWidth = 0.08,
  filled = false,
  label = 'Loading',
  className,
  paused = false,
}) => {
  // Held frames render the whole current shape, never a half-morph.
  const systemReduced = useReducedMotion();
  const hold = useMotionHold(paused);
  const reducedMotion = Boolean(systemReduced) || hold;
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Theme-aware colors: white in dark mode, near-black in light mode so the
  // shape stays visible against either background. A caller-provided `color`
  // always wins.
  const fgColor = color ?? (isDark ? '#fbf9de' : '#120c10');

  const [shapeIndex, setShapeIndex] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Snap the drawing to whole art pixels.
  const grid = Math.max(8, Math.round(size / CELL));
  const px = grid * CELL;

  // Pre-compute the anchors of each shape. All shapes share the same
  // number of control points, so they interpolate point by point.
  const shapeAnchors = useMemo(
    () => shapes.map((kind) => buildAnchors(kind, SHAPE_POINTS, RADIUS)),
    [shapes]
  );

  // Morph progress between the previous and the current shape (0 → 1).
  const progress = useMotionValue(1);
  const fromRef = useRef<Anchors | null>(null);
  const shownRef = useRef<Anchors | null>(null);

  useEffect(() => {
    if (reducedMotion) return;
    if (shapes.length <= 1) return;
    let cancelled = false;
    let timer: number | undefined;

    const tick = () => {
      if (cancelled) return;
      setShapeIndex((idx) => {
        const next = (idx + 1) % shapes.length;
        if (!loop && idx === shapes.length - 1) {
          // We are at the last shape and not looping. Just stay there.
          return idx;
        }
        return next;
      });
    };

    timer = window.setTimeout(tick, (duration + holdDuration) * 1000);

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [shapeIndex, shapes.length, duration, holdDuration, loop, reducedMotion]);

  const target = shapeAnchors[shapeIndex] ?? shapeAnchors[0];

  // Morph from whatever is on screen to the new target shape.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !target) return;
    const render = (anchors: Anchors) => {
      shownRef.current = anchors;
      drawShape(canvas, anchors, fgColor, strokeWidth, filled);
    };

    if (reducedMotion || !shownRef.current) {
      render(target);
      return;
    }

    fromRef.current = shownRef.current;
    progress.jump(0);
    const unsub = progress.on('change', (t) => {
      if (fromRef.current) render(lerpAnchors(fromRef.current, target, t));
    });
    const controls = animate(progress, 1, {
      duration,
      ease: [0.45, 0.05, 0.2, 1],
    });
    return () => {
      controls.stop();
      unsub();
    };
  }, [target, fgColor, strokeWidth, filled, duration, reducedMotion, progress, grid]);

  return (
    <div
      className={cn(
        'inline-flex flex-col items-center justify-center gap-2 text-text-primary dark:text-mc-50',
        className
      )}
      style={{ width: size, height: size }}
      role="status"
      aria-label={label}
    >
      <canvas
        ref={canvasRef}
        width={grid}
        height={grid}
        aria-hidden="true"
        style={{ width: px, height: px, imageRendering: 'pixelated' }}
      />
      <span className="sr-only">{label}</span>
    </div>
  );
};

export default MorphingShapeLoader;
