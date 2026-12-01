"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import { cn } from "../../lib/utils";
import { useMotionHold } from "../../lib/motion-hold";

export interface MeteorsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Total number of meteor streaks. Default: 20 */
  number?: number;
  /** Primary meteor head color. Default: "#dcd1bc" */
  color?: string;
  /** Tail gradient accent color. Default: "#aba092" */
  trailColor?: string;
  /** Length of the meteor tail in pixels. Default: 60 */
  tailLength?: number;
  /** Trajectory angle in degrees. Default: 215 (down-left) */
  angle?: number;
  /** Minimum animation delay in seconds. Default: 0.2 */
  minDelay?: number;
  /** Maximum animation delay in seconds. Default: 1.2 */
  maxDelay?: number;
  /** Minimum animation duration in seconds. Default: 2 */
  minDuration?: number;
  /** Maximum animation duration in seconds. Default: 8 */
  maxDuration?: number;
  /** Additional container classes */
  className?: string;
  /** Optional child elements to wrap */
  children?: React.ReactNode;
  /**
   * Freeze the shower on its current frame (stops the animation loop).
   * Default: false. Also freezes, live, while the host page sets
   * data-motion-paused on <html>.
   */
  paused?: boolean;
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
/** Live prefers-reduced-motion: follows the OS setting while mounted. */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && !!window.matchMedia?.(REDUCED_MOTION).matches
  );
  useEffect(() => {
    const mq = typeof window !== "undefined" ? window.matchMedia?.(REDUCED_MOTION) : undefined;
    if (!mq) return;
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return reduced;
}

/** Minecraft port: meteors are drawn on a canvas at GUI resolution (1 canvas px
 *  = 1 GUI px = 2 CSS px) so the head and its stepped trail stay on the pixel
 *  grid at any angle — no rotated or sub-pixel sprites. Timing (delay,
 *  duration, 600px travel, fade over the last 30%) matches the CSS version. */
const TRAVEL = 600;

interface MeteorStyle {
  top: string;
  left: string;
  animationDelay: string;
  animationDuration: string;
}

export const Meteors: React.FC<MeteorsProps> = ({
  number = 20,
  color = "#dcd1bc",
  trailColor = "#aba092",
  tailLength = 60,
  angle = 215,
  minDelay = 0.2,
  maxDelay = 1.2,
  minDuration = 2,
  maxDuration = 8,
  className,
  children,
  style,
  paused = false,
  ...props
}) => {
  const [mounted, setMounted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  // The paused prop, or a host page's data-motion-paused on <html>.
  const hold = useMotionHold(paused);
  // Elapsed animation time survives a pause, so Resume continues the shower
  // from the frame it froze on.
  const elapsed = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Precompute random distribution of meteors across container width
  const meteorStyles = useMemo<MeteorStyle[]>(() => {
    return Array.from({ length: number }).map(() => ({
      top: "0px",
      left: `${Math.floor(Math.random() * 800) - 200}px`,
      animationDelay: `${(Math.random() * (maxDelay - minDelay) + minDelay).toFixed(2)}s`,
      animationDuration: `${Math.floor(Math.random() * (maxDuration - minDuration) + minDuration)}s`,
    }));
  }, [maxDelay, maxDuration, minDelay, minDuration, number]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!mounted || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (reducedMotion) {
      // reduced motion: no meteors at all (a still streak would read as debris)
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    // Motion is along the rotated -x axis (as rotate(angle) translateX(-600px)); the tail trails behind.
    const rad = (angle * Math.PI) / 180;
    const dx = -Math.cos(rad);
    const dy = -Math.sin(rad);
    const tail = Math.max(1, Math.round(tailLength / 2));
    const meteors = meteorStyles.map((m) => ({
      x0: parseFloat(m.left) / 2,
      y0: parseFloat(m.top) / 2,
      delay: parseFloat(m.animationDelay) * 1000,
      dur: Math.max(0.1, parseFloat(m.animationDuration)) * 1000,
    }));

    // a resize clears the canvas: a paused shower repaints its frozen frame
    let repaint: (() => void) | null = null;
    const resize = () => {
      const r = canvas.parentElement?.getBoundingClientRect();
      if (!r) return;
      const w = Math.max(1, Math.ceil(r.width / 2));
      const h = Math.max(1, Math.ceil(r.height / 2));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        canvas.style.width = `${w * 2}px`;
        canvas.style.height = `${h * 2}px`;
        repaint?.();
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    let raf = 0;
    const draw = (t: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const m of meteors) {
        if (t < m.delay) continue;
        const p = ((t - m.delay) % m.dur) / m.dur;
        const fade = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
        const hx = Math.round(m.x0 + dx * (TRAVEL / 2) * p);
        const hy = Math.round(m.y0 + dy * (TRAVEL / 2) * p);
        // Tail: one GUI px wide, fading in four flat bands.
        ctx.fillStyle = trailColor;
        for (let i = 1; i <= tail; i++) {
          ctx.globalAlpha = fade * (1 - Math.floor((i / tail) * 4) / 4) * 0.9;
          if (ctx.globalAlpha <= 0) continue;
          ctx.fillRect(Math.round(hx - dx * i), Math.round(hy - dy * i), 1, 1);
        }
        // Head: a 2x2 GUI-px block.
        ctx.globalAlpha = fade;
        ctx.fillStyle = color;
        ctx.fillRect(hx - 1, hy - 1, 2, 2);
      }
      ctx.globalAlpha = 1;
    };
    if (hold) {
      // paused: draw the frozen frame once (also after a resize or restyle), no
      // loop. Paused before the first meteor appeared: show a representative
      // mid-shower frame instead of an empty sky.
      const still = elapsed.current || Math.max(0, ...meteors.map((m) => m.delay)) + 1200;
      repaint = () => draw(still);
      repaint();
      return () => ro.disconnect();
    }
    const start = performance.now() - elapsed.current;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      elapsed.current = now - start;
      draw(elapsed.current);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [mounted, meteorStyles, angle, tailLength, color, trailColor, hold, reducedMotion]);

  return (
    <div
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      style={style}
      aria-hidden="true"
      {...props}
    >
      {mounted && (
        <canvas
          ref={canvasRef}
          className="absolute left-0 top-0 [image-rendering:pixelated]"
        />
      )}

      {children && (
        <div className="pointer-events-auto relative z-10 h-full w-full flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
};

export default Meteors;
