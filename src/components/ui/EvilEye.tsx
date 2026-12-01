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
 * A hanging "evil eye" charm — a deep blue amulet disc with concentric
 * rings (white, turquoise, dark pupil) and a braided cord — that swings
 * with physical inertia as the pointer moves across it.
 *
 * Ore UI edition: the charm is a pixel sprite (one art pixel = 4px, on the
 * 2px grid) in the flat Ore palette with a 1-pixel #120c10 outline. It never
 * rotates: it swings upright as a pendulum bob on a stepped cord, so every
 * pixel stays square and axis-aligned.
 *
 * Motion runs on a pointer-driven MotionValue pipeline that never touches
 * React state during a frame:
 *
 *   pointer  →  MotionValue  →  spring  →  transform  →  swing / bob
 *
 * The spring angle positions the bob along its arc; the cord is redrawn
 * from the anchor to the bail every frame.
 */
export interface EvilEyeProps extends React.HTMLAttributes<HTMLDivElement> {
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

// Art grid, in art pixels (one art pixel = 4 CSS px; 2 CSS px on narrow boxes).
const ART_W = 84;
const ART_H = 140;
const ANCHOR_X = ART_W / 2;
const ROPE = 70; // ceiling anchor to disc centre at rest
const DISC_R = 26;
const SHADOW_Y = 128;

export const EvilEye: React.FC<EvilEyeProps> = ({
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

  // Pointer offset → the pendulum's swing angle and a small vertical bob.
  const rotate = useTransform(springX, [-1, 1], [-maxRotation, maxRotation]);
  const translateY = useTransform(springY, [-1, 1], [-5, 5]);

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

  // ---------------------------------------------------------------------------
  // Pixel sprite renderer: the canvas holds one canvas pixel per art pixel and
  // is scaled up by a whole even factor with image-rendering: pixelated.
  // ---------------------------------------------------------------------------
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!wrap || !canvas || !ctx) return;

    let P = 4; // CSS px per art pixel (a multiple of the 2px grid)
    let raf = 0;

    const put = (x: number, y: number, c: string) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    };

    const draw = () => {
      raf = 0;
      ctx.clearRect(0, 0, ART_W, ART_H);

      // pendulum bob position from the spring angle, in whole art pixels
      const a = (rotate.get() * Math.PI) / 180;
      const bob = Math.round(translateY.get() / P);
      const cx = Math.round(ANCHOR_X + Math.sin(a) * ROPE);
      const cy = Math.round(Math.cos(a) * ROPE) + bob;

      // floor shadow: a still, stepped two-band ellipse that trails the bob
      const sx0 = ANCHOR_X + (cx - ANCHOR_X) * 0.6;
      for (let y = SHADOW_Y - 2; y <= SHADOW_Y + 2; y++) {
        for (let x = 0; x < ART_W; x++) {
          const e = ((x + 0.5 - sx0) / 22) ** 2 + ((y + 0.5 - SHADOW_Y) / 2.6) ** 2;
          if (e <= 1) put(x, y, e < 0.4 ? 'rgba(0,0,0,0.45)' : 'rgba(0,0,0,0.25)');
        }
      }

      // cord: braided two-tone stepped line from the ceiling anchor to the bail
      const bailTop = cy - DISC_R - 8;
      let x0 = ANCHOR_X;
      let y0 = 0;
      const dx = Math.abs(cx - x0);
      const dy = -Math.abs(bailTop - y0);
      const stepX = x0 < cx ? 1 : -1;
      const stepY = y0 < bailTop ? 1 : -1;
      let err = dx + dy;
      for (;;) {
        put(x0, y0, (y0 >> 1) % 2 === 0 ? '#89afff' : '#2e6be5');
        if (x0 === cx && y0 === bailTop) break;
        const e2 = 2 * err;
        if (e2 >= dy) {
          err += dy;
          x0 += stepX;
        }
        if (e2 <= dx) {
          err += dx;
          y0 += stepY;
        }
      }

      // bail: a 5×4 loop (light top/left, shaded right)
      for (let y = 0; y < 4; y++) {
        for (let x = -2; x <= 2; x++) {
          if (y === 0 || Math.abs(x) === 2) put(cx + x, bailTop + y, y === 0 || x === -2 ? '#ebe3cb' : '#aba092');
        }
      }

      // cap: 11×5 stone block with the Ore bevel and outline
      const capTop = bailTop + 4;
      for (let y = 0; y < 5; y++) {
        for (let x = -5; x <= 5; x++) {
          let c = '#ebe3cb';
          if (y === 0 || y === 4 || x === -5 || x === 5) c = '#120c10';
          else if (y === 1 || x === -4) c = '#f3eed5';
          else if (y === 3 || x === 4) c = '#aba092';
          put(cx + x, capTop + y, c);
        }
      }

      // disc: concentric rings around the centre pixel (a symmetric stepped circle)
      for (let y = -DISC_R; y <= DISC_R; y++) {
        for (let x = -DISC_R; x <= DISC_R; x++) {
          const d = Math.hypot(x, y);
          if (d > DISC_R + 0.5) continue;
          const lit = x + y < -2; // the top-left half catches the light
          const shade = x + y > 2;
          let c: string;
          if (d > DISC_R - 0.5) c = '#120c10'; // outline
          else if (d > DISC_R - 1.5) c = lit ? '#89afff' : shade ? '#1d4fb8' : '#2e6be5'; // rim bevel
          else if (d > 19.5) c = '#2e6be5'; // blue ring
          else if (d > 18.5) c = '#120c10';
          else if (d > 12.5) c = shade && d > 17.5 ? '#ebe3cb' : '#fbf9de'; // white ring
          else if (d > 11.5) c = '#120c10';
          else if (d > 6.5) c = lit && d > 10.5 ? '#89ffe1' : '#2ccea6'; // turquoise iris
          else c = '#120c10'; // pupil
          put(cx + x, cy + y, c);
        }
      }
      // pupil glint and a sheen on the white ring
      put(cx - 3, cy - 4, '#fbf9de');
      put(cx - 2, cy - 4, '#fbf9de');
      put(cx - 3, cy - 3, '#fbf9de');
      put(cx - 12, cy - 11, '#fbf9de');
    };

    const resize = () => {
      const w = wrap.clientWidth || ART_W * 4;
      // largest even art-pixel size that fits (4px, or 2px on narrow boxes)
      P = Math.max(2, Math.min(4, Math.floor(w / ART_W / 2) * 2));
      canvas.width = ART_W;
      canvas.height = ART_H;
      canvas.style.width = `${ART_W * P}px`;
      canvas.style.height = `${ART_H * P}px`;
      ctx.imageSmoothingEnabled = false;
      draw();
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const unsubs = [rotate, translateY].map((mv) => mv.on('change', schedule));
    return () => {
      ro.disconnect();
      unsubs.forEach((u) => u());
      if (raf) cancelAnimationFrame(raf);
    };
  }, [rotate, translateY]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={caption || 'Hanging evil eye amulet that swings with the pointer'}
      className={cn(
        'relative flex w-full min-h-[600px] items-start justify-center overflow-hidden touch-none select-none',
        className
      )}
      {...props}
    >
      <motion.div ref={wrapRef} className="relative flex w-full max-w-[360px] justify-center">
        <canvas ref={canvasRef} aria-hidden="true" className="block shrink-0 [image-rendering:pixelated]" />
      </motion.div>

      {caption && <span className="sr-only">{caption}</span>}
    </div>
  );
};

export default EvilEye;
