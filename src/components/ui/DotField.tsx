'use client';

import React, { useEffect, useRef, memo, useCallback } from 'react';

// 4×4 Bayer matrix for the pixel dither between the two colours.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export interface DotFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Dot size in px, snapped to the 2px GUI grid (min 2). Default: 1.5 */
  dotRadius?: number;
  /** Spacing between adjacent dots (in px). Default: 14 */
  dotSpacing?: number;
  /** Start colour (dithered towards gradientTo). Default: '#4d3b45' */
  gradientFrom?: string;
  /** End colour. Default: '#2a1d24' */
  gradientTo?: string;
  /** Optional container CSS class name */
  className?: string;
}

export const DotField: React.FC<DotFieldProps> = memo(({
  dotRadius = 1.5,
  dotSpacing = 14,
  gradientFrom = '#4d3b45',
  gradientTo = '#2a1d24',
  className = '',
  style,
  ...rest
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const drawDots = useCallback((width: number, height: number) => {
    const canvas = canvasRef.current;
    if (!canvas || width <= 0 || height <= 0) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, width, height);

    // Minecraft GUI: square dots on the 2px GUI grid. The two colours are
    // blended with a 4×4 ordered (Bayer) dither instead of a smooth gradient.
    const snap = (v: number) => Math.round(v / 2) * 2;
    const size = Math.max(2, snap(dotRadius));
    const step = Math.max(size + 2, snap(dotRadius + dotSpacing));

    const cols = Math.floor(width / step);
    const rows = Math.floor(height / step);
    const padX = snap((width - cols * step) / 2);
    const padY = snap((height - rows * step) / 2);
    const off = snap((step - size) / 2);

    const from = new Path2D();
    const to = new Path2D();
    for (let row = 0; row < rows; row++) {
      const ay = padY + row * step + off;
      for (let col = 0; col < cols; col++) {
        const ax = padX + col * step + off;
        const t = (col / Math.max(1, cols - 1) + row / Math.max(1, rows - 1)) / 2;
        const threshold = (BAYER[(row & 3) * 4 + (col & 3)] + 0.5) / 16;
        (t > threshold ? to : from).rect(ax, ay, size, size);
      }
    }
    ctx.fillStyle = gradientFrom;
    ctx.fill(from);
    ctx.fillStyle = gradientTo;
    ctx.fill(to);
  }, [dotRadius, dotSpacing, gradientFrom, gradientTo]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Draw initial render
    const rect = container.getBoundingClientRect();
    drawDots(rect.width, rect.height);

    // Watch container resize
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          drawDots(width, height);
        }
      }
    });

    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [drawDots]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden ${className}`}
      style={style}
      aria-hidden="true"
      {...rest}
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 block h-full w-full"
      />
    </div>
  );
});

DotField.displayName = 'DotField';

export default DotField;
