'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useAnimationFrame } from 'framer-motion';
import { cn } from '../../lib/utils';
import { useMotionHold } from '../../lib/motion-hold';

export interface MorphingBlobProps
  extends Omit<React.SVGAttributes<SVGSVGElement>, 'color' | 'points'> {
  width?: number;
  height?: number;
  points?: number;
  baseRadius?: number;
  variance?: number;
  speed?: number;
  stiffness?: number;
  damping?: number;
  cursorFollow?: boolean;
  cursorStrength?: number;
  cursorSmoothness?: number;
  colors?: [string, string];
  /**
   * Hold the blob on its current shape. It also holds under
   * prefers-reduced-motion or when the page sets `data-motion-paused` on <html>.
   */
  paused?: boolean;
  className?: string;
}

const TAU = Math.PI * 2;

function catmullRomPath(coords: { x: number; y: number }[]) {
  const n = coords.length;
  if (n < 3) return '';

  let d = `M ${coords[0].x.toFixed(2)},${coords[0].y.toFixed(2)} `;

  for (let i = 0; i < n; i++) {
    const p0 = coords[(i - 1 + n) % n];
    const p1 = coords[i];
    const p2 = coords[(i + 1) % n];
    const p3 = coords[(i + 2) % n];

    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;

    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;

    d += `C ${c1x.toFixed(2)},${c1y.toFixed(2)}
      ${c2x.toFixed(2)},${c2y.toFixed(2)}
      ${p2.x.toFixed(2)},${p2.y.toFixed(2)} `;
  }

  return d + 'Z';
}

// Ore port: the morphing path is rasterised every frame onto a canvas whose
// pixels are whole Ore cells (2–8 CSS px, always on the 2px grid) and shaded
// like an Ore control: a 1-cell #120c10 outline, a light colors[1] bevel on
// the top/left inner edge, a darker stroke on the bottom/right inner edge and
// a flat colors[0] face. No gradient, no anti-aliasing.
function hexRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const OUTLINE: [number, number, number] = [0x12, 0x0c, 0x10];

function drawPixelBlob(
  canvas: HTMLCanvasElement,
  d: string,
  margin: number,
  colors: [string, string],
  cell: number
) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.setTransform(1 / cell, 0, 0, 1 / cell, margin / cell, margin / cell);
  ctx.fillStyle = '#000';
  ctx.fill(new Path2D(d));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const src = ctx.getImageData(0, 0, w, h);
  const a = src.data;
  const out = ctx.createImageData(w, h);
  const o = out.data;
  const body = hexRgb(colors[0]);
  const light = hexRgb(colors[1]);
  const shade = body.map((v) => Math.round(v * 0.72)) as [number, number, number];
  const ins = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 127;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!ins(x, y)) continue;
      let c = body;
      if (!ins(x - 1, y) || !ins(x + 1, y) || !ins(x, y - 1) || !ins(x, y + 1)) c = OUTLINE;
      else if (!ins(x - 2, y) || !ins(x, y - 2)) c = light;
      else if (!ins(x + 2, y) || !ins(x, y + 2)) c = shade;
      const i = (y * w + x) * 4;
      o[i] = c[0];
      o[i + 1] = c[1];
      o[i + 2] = c[2];
      o[i + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
}

export const MorphingBlob: React.FC<MorphingBlobProps> = ({
  width = 400,
  height = 400,
  points = 8,
  baseRadius = 120,
  variance = 28,
  speed = 0.7,
  stiffness = 45,
  damping = 9,
  cursorFollow = true,
  cursorStrength = 0.35,
  cursorSmoothness = 0.08,
  colors = ['#e1be7b', '#ebcd92'],
  paused = false,
  className,
  ...props
}) => {
  const hold = useMotionHold(paused);
  const pathRef = useRef<SVGPathElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Ore cell size: 2px for small blobs up to 8px for large ones (2px grid).
  const cell = Math.min(8, Math.max(2, Math.round(baseRadius / 45) * 2));
  // Room around the box so the cursor pull can move the blob past its edges.
  const margin = Math.round((Math.max(width, height) * 0.25) / cell) * cell;
  const cw = Math.ceil((width + margin * 2) / cell);
  const ch = Math.ceil((height + margin * 2) / cell);
  const colorsRef = useRef(colors);
  colorsRef.current = colors;

  const cursor = useRef({
    x: width / 2,
    y: height / 2,
  });

  const currentPosition = useRef({
    x: width / 2,
    y: height / 2,
  });

  const prefersReducedMotion = useRef(
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  const state = useRef(
    Array.from({ length: points }, () => ({
      radius: baseRadius,
      velocity: 0,
      target: baseRadius,
    }))
  );

  // Track cursor position
  useEffect(() => {
    if (!cursorFollow || prefersReducedMotion.current) return;

    const handlePointerMove = (event: PointerEvent) => {
      const rect = svgRef.current?.getBoundingClientRect();

      if (!rect) return;

      const scaleX = width / rect.width;
      const scaleY = height / rect.height;

      cursor.current.x =
        (event.clientX - rect.left) * scaleX;

      cursor.current.y =
        (event.clientY - rect.top) * scaleY;
    };

    window.addEventListener('pointermove', handlePointerMove);

    return () => {
      window.removeEventListener(
        'pointermove',
        handlePointerMove
      );
    };
  }, [cursorFollow, width, height]);

  // Morph targets
  useEffect(() => {
    if (prefersReducedMotion.current || hold) return;

    const retarget = () => {
      state.current.forEach((p) => {
        p.target =
          baseRadius +
          (Math.random() * 2 - 1) * variance;
      });
    };

    retarget();

    const id = setInterval(
      retarget,
      1800 / Math.max(speed, 0.01)
    );

    return () => clearInterval(id);
  }, [baseRadius, variance, speed, hold]);

  useAnimationFrame((_, delta) => {
    if (
      prefersReducedMotion.current ||
      hold ||
      !pathRef.current
    ) {
      return;
    }

    const dt = Math.min(delta / 1000, 0.05);

    // Smooth cursor movement
    if (cursorFollow) {
      currentPosition.current.x +=
        (cursor.current.x -
          currentPosition.current.x) *
        cursorSmoothness;

      currentPosition.current.y +=
        (cursor.current.y -
          currentPosition.current.y) *
        cursorSmoothness;
    }

    const centerX = width / 2;
    const centerY = height / 2;

    const cursorOffsetX =
      (currentPosition.current.x - centerX) *
      cursorStrength;

    const cursorOffsetY =
      (currentPosition.current.y - centerY) *
      cursorStrength;

    const coords = state.current.map((p, i) => {
      const springForce =
        (p.target - p.radius) * stiffness;

      const dampingForce =
        p.velocity * damping;

      p.velocity +=
        (springForce - dampingForce) * dt;

      p.radius += p.velocity * dt;

      const angle = (i / points) * TAU;

      return {
        x:
          centerX +
          Math.cos(angle) * p.radius +
          cursorOffsetX,

        y:
          centerY +
          Math.sin(angle) * p.radius +
          cursorOffsetY,
      };
    });

    const d = catmullRomPath(coords);
    pathRef.current.setAttribute('d', d);
    if (canvasRef.current) drawPixelBlob(canvasRef.current, d, margin, colorsRef.current, cell);
  });

  const staticPath = useMemo(() => {
    const centerX = width / 2;
    const centerY = height / 2;

    const coords = Array.from(
      { length: points },
      (_, i) => {
        const angle = (i / points) * TAU;

        return {
          x:
            centerX +
            Math.cos(angle) * baseRadius,

          y:
            centerY +
            Math.sin(angle) * baseRadius,
        };
      }
    );

    return catmullRomPath(coords);
  }, [width, height, points, baseRadius]);

  // First frame / reduced motion: draw the resting shape.
  useEffect(() => {
    if (canvasRef.current) drawPixelBlob(canvasRef.current, staticPath, margin, colorsRef.current, cell);
  }, [staticPath, margin, cell]);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className={cn(
        'pointer-events-none select-none overflow-visible',
        className
      )}
      aria-hidden="true"
      role="presentation"
      {...props}
    >
      {/* The vector path still drives the shape; it is drawn as pixels below. */}
      <path
        ref={pathRef}
        d={staticPath}
        fill="none"
        stroke="none"
        strokeWidth={0}
        style={{
          transformOrigin: 'center',
        }}
      />
      <foreignObject x={-margin} y={-margin} width={cw * cell} height={ch * cell}>
        <canvas
          ref={canvasRef}
          width={cw}
          height={ch}
          style={{ width: cw * cell, height: ch * cell, imageRendering: 'pixelated', display: 'block' }}
        />
      </foreignObject>
    </svg>
  );
};