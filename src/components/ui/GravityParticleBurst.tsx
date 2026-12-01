'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useMotionHold } from '../../lib/motion-hold';

export interface GravityParticleBurstProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
  particleCount?: number;
  children?: React.ReactNode;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  age: number;
  size: number;
  color: string;
}

// Ore UI edition: square particles snapped to the 2px Ore grid, shrinking one
// unit at a time instead of fading. Neutral ivory/parchment plus brand gold.
const PARTICLE_PALETTE = ['#fbf9de', '#fbf9de', '#ebe3cb', '#ebcd92', '#e1be7b'];

export const GravityParticleBurst: React.FC<GravityParticleBurstProps> = ({
  label = 'Create particle burst',
  particleCount = 36,
  children,
  className,
  ...props
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  // Reduced motion and the site-wide Pause animations setting skip bursts.
  const hold = useMotionHold();
  const holdRef = useRef(hold);
  holdRef.current = hold;
  // The particle layer is a viewport-sized fixed canvas portalled to <body>
  // (above full-screen previews, z 200): particles fall and flicker out
  // wherever their arc takes them, never clipped by the component's box or
  // by an overflow-hidden stage.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    context.clearRect(0, 0, canvas.width, canvas.height);
    particlesRef.current = particlesRef.current
      .map((particle) => ({
        ...particle,
        x: particle.x + particle.vx,
        y: particle.y + particle.vy,
        vx: particle.vx * 0.98,
        vy: particle.vy * 0.98 + 0.16,
        age: particle.age + 1,
      }))
      .filter((particle) => particle.age < particle.life);

    const gp = 2 * (window.devicePixelRatio >= 2 ? 2 : 1); // one GUI pixel in canvas px
    particlesRef.current.forEach((particle) => {
      const progress = particle.age / particle.life;
      // Last quarter of life: flicker like the game's sparkle particles.
      if (progress > 0.75 && particle.age % 4 < 2) return;
      // Size steps down in whole GUI pixels (3 → 2 → 1).
      const cells = Math.max(1, Math.ceil((particle.size / gp) * (1 - progress * 0.7)));
      const s = cells * gp;
      const x = Math.round(particle.x / gp) * gp - Math.floor(cells / 2) * gp;
      const y = Math.round(particle.y / gp) * gp - Math.floor(cells / 2) * gp;
      context.fillStyle = particle.color;
      context.fillRect(x, y, s, s);
    });

    if (particlesRef.current.length > 0) {
      rafRef.current = requestAnimationFrame(draw);
    } else {
      rafRef.current = null;
    }
  };

  const burst = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || holdRef.current) return;
    const scale = window.devicePixelRatio >= 2 ? 2 : 1;
    const cw = Math.round(window.innerWidth * scale);
    const ch = Math.round(window.innerHeight * scale);

    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    const originX = clientX * scale;
    const originY = clientY * scale;

    particlesRef.current.push(
      ...Array.from({ length: particleCount }).map((_, index) => {
        const angle = -Math.PI + (Math.PI * 2 * index) / particleCount + (Math.random() - 0.5) * 0.4;
        const force = (2.4 + Math.random() * 4.2) * scale;
        return {
          x: originX,
          y: originY,
          vx: Math.cos(angle) * force,
          vy: Math.sin(angle) * force - 1.8 * scale,
          life: 42 + Math.random() * 32,
          age: 0,
          size: (Math.random() < 0.5 ? 4 : 6) * scale,
          color: PARTICLE_PALETTE[Math.floor(Math.random() * PARTICLE_PALETTE.length)],
        };
      })
    );

    if (!rafRef.current) rafRef.current = requestAnimationFrame(draw);
  };

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div
      className={cn('relative inline-flex', className)}
      onPointerDown={(event) => burst(event.clientX, event.clientY)}
      {...props}
    >
      {mounted &&
        createPortal(
          <canvas
            ref={canvasRef}
            // no backing store until the first burst sizes it to the viewport
            width={0}
            height={0}
            className="pointer-events-none fixed inset-0 z-[200] h-screen w-screen"
            aria-hidden="true"
          />,
          document.body
        )}
      <button
        type="button"
        className="mc-button mc-button-colored relative inline-flex h-[52px] items-center gap-2 whitespace-nowrap px-5 text-base leading-5"
      >
        <Sparkles className="size-6 shrink-0" />
        <span className="select-none">{children || label}</span>
      </button>
    </div>
  );
};

