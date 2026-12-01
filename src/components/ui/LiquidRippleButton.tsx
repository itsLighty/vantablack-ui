'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Droplets } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useMotionHold } from '../../lib/motion-hold';

export interface LiquidRippleButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  variant?: 'primary' | 'secondary';
  showIcon?: boolean;
  /**
   * Hold the water still and skip click ripples. It also holds under
   * prefers-reduced-motion or when the page sets `data-motion-paused` on <html>.
   */
  paused?: boolean;
}

// A 64×8px water tile on the 2px Ore grid: 4px-wide columns whose surface
// steps up and down in 2px increments (0/2/4px) with a 2px light surface line
// on top. Tiled horizontally and scrolled in 2px steps, it reads as pixel
// water. Hard rects only (crispEdges), no gradients.
function waterTile(surface: string, body: string, phase: number): string {
  let rects = '';
  for (let x = 0; x < 64; x += 4) {
    const y = (1 + Math.round(Math.sin(((x + phase) / 64) * Math.PI * 2))) * 2;
    rects += `<rect x='${x}' y='${y}' width='4' height='${8 - y}' fill='${body}'/>`;
    rects += `<rect x='${x}' y='${y}' width='4' height='2' fill='${surface}'/>`;
  }
  return `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='8' shape-rendering='crispEdges'>${rects}</svg>`
  )}")`;
}

// Monochrome water: Ore greys on the dark face (secondary), or the view's one
// accent, a gold ramp with its light surface line (primary).
const WATER = {
  primary: {
    back: waterTile('#8a6a36', '#6e5c66', 24),
    front: waterTile('#ebcd92', '#be9a6e', 0),
  },
  secondary: {
    back: waterTile('#6e5c66', '#4d3b45', 24),
    front: waterTile('#dcd1bc', '#6e5c66', 0),
  },
};

// The Ore face sits inside a 1-unit outline + 1-unit bevel/stroke; the strip
// below it is the 2-unit extrusion (--_s), which sinks away on press (--_p).
const FACE_INSET: React.CSSProperties = {
  left: 4,
  right: 4,
  top: 'calc(var(--_p) + 4px)',
  bottom: 'calc(var(--_s) + 4px)',
};

// The water strip: one more unit in from the bevel and stroke on every side,
// along the bottom of the face, so it never touches the frame or focus ring.
const STRIP_INSET: React.CSSProperties = {
  left: 6,
  right: 6,
  bottom: 'calc(var(--_s) + 6px)',
};

/** Ripple rings grow in whole 2-unit steps (no sub-pixel scaling). */
const stepped = (n: number) => (t: number) => Math.round(t * n) / n;

interface WaterDropRipple {
  id: number;
  x: number;
  y: number;
}

export const LiquidRippleButton: React.FC<LiquidRippleButtonProps> = ({
  children = 'Water Ripple',
  variant = 'secondary',
  showIcon = true,
  paused = false,
  className,
  onPointerDown,
  ...props
}) => {
  const [ripples, setRipples] = useState<WaterDropRipple[]>([]);
  const [isHovered, setIsHovered] = useState(false);
  const systemReduced = useReducedMotion();
  const hold = useMotionHold(paused);
  const reducedMotion = Boolean(systemReduced) || hold;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isPrimary = variant === 'primary';
  const water = WATER[isPrimary ? 'primary' : 'secondary'];

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    // Relative to the face strip (4px outline+bevel inset), snapped to 2px.
    const x = Math.round((event.clientX - rect.left - 4) / 2) * 2;
    const y = Math.round((event.clientY - rect.top - 4) / 2) * 2;

    if (!reducedMotion) {
      const newRippleId = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-3), { id: newRippleId, x, y }]);
    }

    onPointerDown?.(event);
  };

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onPointerDown={handlePointerDown}
      className={cn(
        // Ore button as the basin: the water lives in an inset strip on the
        // face, clear of the outline, bevel, stroke and the 2-unit ledge.
        'mc-button group relative inline-flex h-[52px] items-center justify-center px-[10px] text-base leading-5 font-normal whitespace-nowrap select-none',
        'text-mc-50',
        className
      )}
      {...(props as any)}
    >
      <style>{`
        @keyframes vantablack-wave-flow-1 {
          0% { background-position: 0 0; }
          100% { background-position: -64px 0; }
        }
        @keyframes vantablack-wave-flow-2 {
          0% { background-position: -64px 0; }
          100% { background-position: 0 0; }
        }
      `}</style>

      {/* 1. Water strip: an inset band along the bottom of the face. Two
             layers scroll in opposite directions in whole 2px steps; the level
             rises one unit on hover. Reduced motion holds it still. */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute overflow-hidden',
          isHovered ? 'h-[10px]' : 'h-[8px]'
        )}
        style={STRIP_INSET}
      >
        <span
          className="absolute inset-0"
          style={{
            backgroundImage: water.back,
            backgroundRepeat: 'repeat-x',
            backgroundSize: '64px 8px',
            backgroundPosition: '0 0',
            animation: reducedMotion ? 'none' : 'vantablack-wave-flow-2 6s steps(32) infinite',
          }}
        />
        <span
          className="absolute inset-x-0 bottom-0 top-[2px]"
          style={{
            backgroundImage: water.front,
            backgroundRepeat: 'repeat-x',
            backgroundSize: '64px 8px',
            animation: reducedMotion ? 'none' : 'vantablack-wave-flow-1 4s steps(32) infinite',
          }}
        />
      </span>

      <span aria-hidden="true" className="pointer-events-none absolute overflow-hidden" style={FACE_INSET}>
      {/* ========================================================== */}
      {/* 2. CLEARLY VISIBLE WATER DROPLET RIPPLES ON CLICK          */}
      {/* ========================================================== */}
      <AnimatePresence>
        {!reducedMotion &&
          ripples.map((ripple) => (
            <React.Fragment key={ripple.id}>
              {/* Outer Glowing Water Shockwave Ring */}
              <motion.span
                aria-hidden="true"
                initial={{ width: 0, height: 0, opacity: 1 }}
                animate={{ width: 112, height: 112, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.75, ease: stepped(8) }}
                onAnimationComplete={() =>
                  setRipples((prev) => prev.filter((r) => r.id !== ripple.id))
                }
                className={cn(
                  'pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 border-2',
                  isPrimary ? 'border-mc-gold' : 'border-mc-300'
                )}
                style={{ left: ripple.x, top: ripple.y }}
              />

              {/* Inner Concentric Meniscus Ring */}
              <motion.span
                aria-hidden="true"
                initial={{ width: 0, height: 0, opacity: 0.9 }}
                animate={{ width: 64, height: 64, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: stepped(8) }}
                // water tones, not white (white is keyboard focus only)
                className={cn(
                  'pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 border-2',
                  isPrimary ? 'border-[#f0d9a6]' : 'border-mc-200'
                )}
                style={{ left: ripple.x, top: ripple.y }}
              />
            </React.Fragment>
          ))}
      </AnimatePresence>
      </span>

      {/* ========================================================== */}
      {/* 3. BUTTON CONTENT & WATER DROPLET ICON                      */}
      {/* ========================================================== */}
      <span className="relative z-10 inline-flex items-center gap-2">
        {showIcon && (
          <Droplets
            className={cn(
              'size-6 shrink-0',
              isHovered && isPrimary ? 'text-mc-gold' : 'text-current'
            )}
          />
        )}
        <span>{children}</span>
      </span>
    </motion.button>
  );
};

export default LiquidRippleButton;
