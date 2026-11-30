'use client';

import React, { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';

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
// unit at a time instead of fading. Neutral whites/stone plus Ore green.
const PARTICLE_PALETTE = ['#ffffff', '#ffffff', '#d0d1d5', '#9ddf77', '#387e24'];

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
  const reducedRef = useRef(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      reducedRef.current = query.matches;
    };
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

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
    if (!canvas || reducedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const scale = window.devicePixelRatio >= 2 ? 2 : 1;
    const cw = Math.round(rect.width * scale);
    const ch = Math.round(rect.height * scale);

    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    const originX = (clientX - rect.left) * scale;
    const originY = (clientY - rect.top) * scale;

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
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute -inset-20 z-20 h-[calc(100%+160px)] w-[calc(100%+160px)]"
        aria-hidden="true"
      />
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

