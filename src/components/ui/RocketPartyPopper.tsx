'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Sparkles, RotateCcw } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface RocketPartyPopperProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  metric?: string;
  triggerLabel?: string;
  confettiCount?: number;
  defaultLaunched?: boolean;
  onLaunch?: () => void;
  onReset?: () => void;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  rotation: number;
  vRot: number;
  wobble: number;
  vWobble: number;
  life: number;
  age: number;
  shape: 'rect' | 'circle' | 'strip';
}

// Firework-star colours, from Minecraft's formatting palette.
const CONFETTI_COLORS = [
  '#ffffff', // white
  '#89ffe1', // aqua
  '#9ddf77', // green
  '#e1b922', // gold
  '#ff8a8a', // red
  '#89afff', // blue
  '#ffec72', // yellow
  '#ad99e7', // light purple
];

// A vertical firework rocket, hand-drawn on a 16x16 item grid.
// [x, y, w, h, colour] in art pixels.
const ROCKET_PIXELS: Array<[number, number, number, number, string]> = [
  [7, 0, 2, 1, '#e3e3e5'],
  [6, 1, 4, 1, '#b1b2b5'],
  [5, 2, 6, 1, '#8c8d90'],
  [5, 3, 6, 7, '#ff8a8a'],
  [9, 3, 2, 7, '#ce2727'],
  [5, 3, 1, 7, '#ffffff'],
  [5, 5, 6, 1, '#ffffff'],
  [9, 5, 2, 1, '#d0d1d5'],
  [5, 8, 6, 1, '#ffffff'],
  [9, 8, 2, 1, '#d0d1d5'],
  [5, 10, 6, 1, '#58585a'],
  [7, 11, 2, 4, '#e1b922'],
  [8, 11, 1, 4, '#b87919'],
];

const PixelRocket: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    {ROCKET_PIXELS.map(([x, y, w, h, c], i) => (
      <rect key={i} x={x} y={y} width={w} height={h} fill={c} />
    ))}
  </svg>
);

export const RocketPartyPopper: React.FC<RocketPartyPopperProps> = ({
  title = 'Launch complete',
  description,
  metric,
  triggerLabel = 'Launch celebration',
  confettiCount = 50,
  defaultLaunched = false,
  onLaunch,
  onReset,
  className,
  ...props
}) => {
  const [status, setStatus] = useState<'idle' | 'launching' | 'celebrating'>(
    defaultLaunched ? 'celebrating' : 'idle'
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const reducedMotion = useReducedMotion();

  // Confetti Canvas Animation Loop
  const drawConfetti = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particlesRef.current = particlesRef.current
      .map((p) => ({
        ...p,
        x: p.x + p.vx,
        y: p.y + p.vy,
        vx: p.vx * 0.985,
        vy: p.vy * 0.985 + 0.2, // gravity
        rotation: p.rotation + p.vRot,
        wobble: p.wobble + p.vWobble,
        age: p.age + 1,
      }))
      .filter((p) => p.age < p.life && p.y < canvas.height + 40);

    // Firework sparks: square GUI pixels snapped to the 2px grid, no
    // rotation or soft fade; they twinkle (on/off) as they burn out.
    const scale = window.devicePixelRatio || 1;
    const gp = 2 * scale;
    const snap = (v: number) => Math.round(v / gp) * gp;
    particlesRef.current.forEach((p) => {
      const progress = p.age / p.life;
      if (progress > 0.6 && Math.sin(p.wobble * 6) < 0) return; // twinkle

      ctx.fillStyle = p.color;
      const x = snap(p.x);
      const y = snap(p.y);

      if (p.shape === 'circle') {
        // Plus-shaped star spark (3x3 GUI px cross).
        ctx.fillRect(x - gp, y, gp * 3, gp);
        ctx.fillRect(x, y - gp, gp, gp * 3);
      } else if (p.shape === 'strip') {
        // Tumbling 1x3 strip: flips between upright and flat.
        if (Math.sin(p.wobble) > 0) ctx.fillRect(x, y - gp, gp, gp * 3);
        else ctx.fillRect(x - gp, y, gp * 3, gp);
      } else {
        const size = p.width > 6 * scale ? gp * 2 : gp;
        ctx.fillRect(x, y, size, size);
      }
    });

    if (particlesRef.current.length > 0) {
      rafRef.current = requestAnimationFrame(drawConfetti);
    } else {
      rafRef.current = null;
    }
  };

  const spawnConfettiBurst = (originX: number, originY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return;
    const rect = canvas.getBoundingClientRect();
    const scale = window.devicePixelRatio || 1;

    if (canvas.width !== rect.width * scale || canvas.height !== rect.height * scale) {
      canvas.width = rect.width * scale;
      canvas.height = rect.height * scale;
    }

    const startX = originX * scale;
    const startY = originY * scale;
    const shapes: Array<'rect' | 'circle' | 'strip'> = ['rect', 'circle', 'strip'];

    particlesRef.current = Array.from({ length: confettiCount }).map(() => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * (Math.PI * 1.3);
      const speed = (4.8 + Math.random() * 7.5) * scale;
      return {
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2 * scale,
        width: (4 + Math.random() * 4.5) * scale,
        height: (6 + Math.random() * 8) * scale,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 10,
        wobble: Math.random() * Math.PI,
        vWobble: 0.08 + Math.random() * 0.1,
        life: 70 + Math.random() * 40,
        age: 0,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
      };
    });

    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(drawConfetti);
    }
  };

  const handleLaunch = () => {
    if (status !== 'idle') return;
    onLaunch?.();

    if (reducedMotion) {
      setStatus('celebrating');
      return;
    }

    setStatus('launching');

    setTimeout(() => {
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        spawnConfettiBurst(rect.width / 2, 60);
      }
      setStatus('celebrating');
    }, 600);
  };

  const handleReset = () => {
    setStatus('idle');
    particlesRef.current = [];
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    onReset?.();
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className={cn('relative w-full max-w-lg mx-auto select-none', className)} {...props}>
      {/* Confetti Overflow Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute -inset-x-20 -top-32 -bottom-20 z-30 h-[calc(100%+208px)] w-[calc(100%+160px)]"
        aria-hidden="true"
      />

      <AnimatePresence mode="wait">
        {status === 'idle' || status === 'launching' ? (
          /* ========================================================== */
          /* 1. MINIMAL MATTE BLACK ROCKET LAUNCHPAD                     */
          /* ========================================================== */
          <motion.div
            key="launchpad"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.18 } }}
            className="flex flex-col items-center justify-center p-4 sm:p-6 text-center"
          >
            {/* Rocket Flight Track Container */}
            <div className="relative h-32 w-20 flex items-end justify-center mb-4">
              {/* Launchpad: a stone slab */}
              <div className="absolute bottom-0 w-20 h-2 bg-mc-700 border-t-2 border-mc-500" />

              {/* The firework rocket, in a 2x inventory slot */}
              <motion.div
                animate={
                  status === 'launching'
                    ? {
                        y: [-2, -170],
                        opacity: [1, 1, 0.8, 0],
                        transition: { duration: 0.58, ease: [0.4, 0, 0.2, 1] },
                      }
                    : {
                        y: [0, -2, 0],
                        transition: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' },
                      }
                }
                className="relative z-10 mb-2 flex flex-col items-center cursor-pointer"
                onClick={handleLaunch}
              >
                <div
                  className="mc-slot mc-slot-hover relative flex items-center justify-center size-[72px]"
                  style={{ '--gp': '4px' } as React.CSSProperties}
                >
                  <PixelRocket className="relative size-16" />
                </div>

                {/* Thruster flame: stepped pixel blocks, flickers (never scales) */}
                {status === 'launching' ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0.9, 1, 0] }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col items-center"
                  >
                    <span className="block w-4 h-2 bg-mc-yellow" />
                    <span className="block w-4 h-2 bg-mc-gold" />
                    <span className="block w-2 h-2 bg-mc-gold" />
                    <span className="block w-2 h-2 bg-mc-red" />
                  </motion.div>
                ) : (
                  <motion.div
                    animate={{ opacity: [0.4, 0.8, 0.4] }}
                    transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
                    className="flex flex-col items-center"
                  >
                    <span className="block w-2 h-2 bg-mc-yellow" />
                    <span className="block w-2 h-2 bg-mc-gold" />
                  </motion.div>
                )}
              </motion.div>
            </div>

            {/* Launch Trigger Button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={handleLaunch}
                disabled={status === 'launching'}
                className="mc-button mc-button-colored inline-flex h-[52px] items-center gap-2 whitespace-nowrap px-3 text-base"
              >
                <Sparkles className="size-4 shrink-0" aria-hidden="true" />
                <span>{status === 'launching' ? 'Launching...' : triggerLabel}</span>
              </button>
            </div>
          </motion.div>
        ) : (
          /* ========================================================== */
          /* 2. MINIMAL CELEBRATORY SUCCESS CARD                        */
          /* ========================================================== */
          <motion.div
            key="celebration-relaunch"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
            transition={motionTransitions.springGentle}
            className="flex items-center justify-center py-2"
          >
            {/* Ore popup: header strip title, body, action strip */}
            <div role="status" className="mc-popup-frame w-full max-w-sm overflow-hidden">
              <div className="mc-popup-header flex min-h-[47px] items-center justify-center gap-2 px-[14px] py-[6px] text-center">
                <PixelRocket className="size-4 shrink-0" />
                <span className="text-base leading-5 text-mc-50">{title}</span>
              </div>
              {(description || metric) && (
                <div className="flex flex-col items-center gap-3 px-5 py-4 text-center">
                  {description && <p className="text-base leading-5 text-mc-300">{description}</p>}
                  {metric && (
                    <span className="mc-tag mc-tag-green text-base">{metric}</span>
                  )}
                </div>
              )}
              <div className="mc-popup-actions p-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="mc-button mc-button-general inline-flex h-[52px] w-full items-center justify-center gap-2 whitespace-nowrap px-3 text-base"
                >
                  <RotateCcw className="size-4 shrink-0" aria-hidden="true" />
                  <span>Launch again</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RocketPartyPopper;

