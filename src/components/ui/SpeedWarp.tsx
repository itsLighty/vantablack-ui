'use client';

import React, { useEffect, useRef } from 'react';
import { cn } from '../../lib/utils';
import { useMotionHold } from '../../lib/motion-hold';

// Far → near: §8 dark grey … white
const WARP_GREYS = ['#4d3b45', '#6e5c66', '#aba092', '#dcd1bc', '#ebe3cb', '#f3eed5', '#fbf9de'];

/** Bresenham line in texel space; `thick` texels square brush. */
function plotLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  thick: number
) {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const stepX = x0 < x1 ? 1 : -1;
  const stepY = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (let guard = 0; guard < 512; guard++) {
    ctx.fillRect(x, y, thick, thick);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += stepX;
    }
    if (e2 <= dx) {
      err += dx;
      y += stepY;
    }
  }
}

interface Star {
  x: number;
  y: number;
  z: number;
  prevZ: number;
}

export interface SpeedWarpProps {
  /** Velocity multiplier of stars moving toward the camera. Default: 25 */
  speed?: number;
  /** Total number of 3D stars rendered. Default: 600 */
  starCount?: number;
  /** Optional custom class name */
  className?: string;
  /**
   * Whether the warp animation loop is paused. Default: false. The warp also
   * holds a still frame, live, under prefers-reduced-motion or while the host
   * page sets data-motion-paused on <html>.
   */
  paused?: boolean;
  /** Optional children rendered on top of the warp canvas */
  children?: React.ReactNode;
}

export function SpeedWarp({
  speed = 25,
  starCount = 600,
  paused = false,
  className,
  children,
}: SpeedWarpProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hold = useMotionHold(paused);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    const parent = canvas.parentElement;

    // The canvas backing store is one texel per GUI pixel (2 CSS px) and is
    // scaled up with image-rendering: pixelated, so every streak is a
    // stepped, hard-edged pixel line.
    const GP = 2;
    let width = parent ? parent.clientWidth : window.innerWidth;
    let height = parent ? parent.clientHeight : window.innerHeight;
    canvas.width = Math.max(1, Math.ceil(width / GP));
    canvas.height = Math.max(1, Math.ceil(height / GP));

    // Track size of the parent viewport
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        if (w > 0 && h > 0) {
          width = w;
          height = h;
          canvas.width = Math.max(1, Math.ceil(w / GP));
          canvas.height = Math.max(1, Math.ceil(h / GP));
          // Stopped (held / off-screen): repaint the still frame.
          if (!animationFrameId) draw(false);
        }
      }
    });

    if (parent) {
      resizeObserver.observe(parent);
    }

    // Initialize 3D star coordinates relative to the viewport
    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: (Math.random() - 0.5) * width * 2,
      y: (Math.random() - 0.5) * height * 2,
      z: Math.random() * width,
      prevZ: 0,
    }));

    /** Paint one frame; `advance` moves the stars one step toward the camera. */
    const draw = (advance: boolean): void => {
      // Completely wipe the canvas frame to ensure 100% transparent background
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = width / 2;
      const cy = height / 2;

      for (const star of stars) {
        if (advance) {
          star.prevZ = star.z;
          star.z -= speed;
        }

        // Reset star to the back if it passes the camera plane
        if (star.z <= 0) {
          star.z = width;
          star.prevZ = width;
          star.x = (Math.random() - 0.5) * width * 2;
          star.y = (Math.random() - 0.5) * height * 2;
        }

        // Perspective 3D projection
        const k = 250; // Focal length
        const sx = (star.x / star.z) * k + cx;
        const sy = (star.y / star.z) * k + cy;

        const prevSx = (star.x / star.prevZ) * k + cx;
        const prevSy = (star.y / star.prevZ) * k + cy;

        // Render line streak only if inside viewport bounds
        if (sx >= 0 && sx <= width && sy >= 0 && sy <= height) {
          const depth = Math.min(1, Math.max(0.1, 1 - star.z / width));

          // Depth picks a solid GUI grey instead of a translucent white
          ctx.fillStyle = WARP_GREYS[Math.min(WARP_GREYS.length - 1, Math.floor(depth * WARP_GREYS.length))];
          const thick = (1 - star.z / width) * 2.5 + 0.5 > 2 ? 2 : 1;
          plotLine(
            ctx,
            Math.round(prevSx / GP),
            Math.round(prevSy / GP),
            Math.round(sx / GP),
            Math.round(sy / GP),
            thick
          );
        }
      }
    };

    const render = (): void => {
      draw(true);
      if (!isIntersecting || hold) {
        animationFrameId = 0;
        return;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    let isIntersecting = true;
    let intersectionObserver: IntersectionObserver | undefined;
    if (typeof IntersectionObserver === 'function' && parent) {
      intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          const visible = entry ? (entry.isIntersecting || entry.intersectionRatio > 0) : true;
          if (visible !== isIntersecting) {
            isIntersecting = visible;
            if (isIntersecting && !hold) {
              if (!animationFrameId) {
                animationFrameId = requestAnimationFrame(render);
              }
            } else if (!isIntersecting && animationFrameId) {
              cancelAnimationFrame(animationFrameId);
              animationFrameId = 0;
            }
          }
        },
        { rootMargin: '100px 0px' }
      );
      intersectionObserver.observe(parent);
    }

    render();

    return () => {
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [speed, starCount, hold]);

  if (children) {
    return (
      <div className={cn('relative w-full h-full overflow-hidden', className)}>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none bg-transparent"
        />
        <div className="relative z-10 w-full h-full pointer-events-auto">
          {children}
        </div>
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        'absolute inset-0 w-full h-full pointer-events-none bg-transparent',
        className
      )}
    />
  );
}

export default SpeedWarp;