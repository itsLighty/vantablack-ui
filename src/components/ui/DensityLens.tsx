'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';

export interface DensityLensProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Underlying background content being examined. */
  children: React.ReactNode;
  /** Optional custom renderer for content inside the lens. If omitted, magnifies children. */
  renderLensContent?: (position: { x: number; y: number; scale: number }) => React.ReactNode;
  /** Diameter of the circular lens in pixels. Default is 150. */
  lensSize?: number;
  /** Lens shape. Default is 'circle'. */
  lensShape?: 'circle' | 'oval' | 'square';
  /** Display border around lens edge. Default is true. */
  showBorder?: boolean;
  /** Magnification zoom level inside lens. Default is 2. */
  zoomScale?: number;
}

/** clip-path polygon for a rounded rectangle drawn in 2px steps (a pixel circle when r = w/2). */
function steppedRoundRect(w: number, h: number, r: number): string {
  const rows: [number, number, number][] = [];
  for (let y = 0; y < h; y += 2) {
    const yc = y + 1;
    const d = yc < r ? r - yc : yc > h - r ? yc - (h - r) : 0;
    const inset = d > 0 ? Math.round((r - Math.sqrt(Math.max(0, r * r - d * d))) / 2) * 2 : 0;
    rows.push([y, y + 2, inset]);
  }
  const right = rows.flatMap(([a, b, i]) => [`${w - i}px ${a}px`, `${w - i}px ${b}px`]);
  const left = rows.reverse().flatMap(([a, b, i]) => [`${i}px ${b}px`, `${i}px ${a}px`]);
  return `polygon(${[...right, ...left].join(',')})`;
}

export const DensityLens: React.FC<DensityLensProps> = ({
  children,
  renderLensContent,
  lensSize = 150,
  lensShape = 'circle',
  showBorder = true,
  zoomScale = 2,
  className,
  ...props
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setCoords({ x, y });
  };

  // Ore UI: the lens lives on the 2px grid. Every shape gets the Ore
  // selection frame: a 1-unit #1e1e1f outline + a 1-unit white ring; round
  // shapes are stepped pixel outlines, never smooth curves.
  const size = Math.max(8, Math.round(lensSize / 2) * 2);
  const radius = lensShape === 'circle' ? size / 2 : lensShape === 'oval' ? Math.round(size / 8) * 2 + 8 : 0;
  const clip = (inset: number) =>
    radius > 0 ? steppedRoundRect(size - inset * 2, size - inset * 2, Math.max(0, radius - inset)) : undefined;

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseMove={handleMouseMove}
      className={cn('relative overflow-hidden cursor-crosshair select-none', className)}
      {...props}
    >
      {/* Base Canvas / Content */}
      <div className="w-full h-full">{children}</div>

      {/* Floating Density Lens */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              x: Math.round((coords.x - size / 2) / 2) * 2,
              y: Math.round((coords.y - size / 2) / 2) * 2,
            }}
            exit={{ opacity: 0 }}
            transition={{
              type: 'spring',
              stiffness: 450,
              damping: 28,
              mass: 0.2,
            }}
            style={{
              width: size,
              height: size,
            }}
            className="pointer-events-none absolute top-0 left-0 z-30"
          >
            {/* pixel frame: 1-unit #1e1e1f outline + 1-unit white ring */}
            {showBorder && (
              <>
                <div className="absolute inset-0 bg-[#1e1e1f]" style={{ clipPath: clip(0) }} />
                <div className="absolute inset-[2px] bg-[#ffffff]" style={{ clipPath: clip(2) }} />
              </>
            )}
            <div
              className="absolute overflow-hidden bg-[#1e1e1f]"
              style={{
                inset: showBorder ? 4 : 0,
                clipPath: showBorder ? clip(4) : clip(0),
              }}
            >
              {/* Render magnified clone or custom higher-density overlay */}
              {renderLensContent ? (
                renderLensContent({ x: coords.x, y: coords.y, scale: zoomScale })
              ) : (
                <div
                  style={{
                    position: 'absolute',
                    left: Math.round(-coords.x * zoomScale + size / 2 - (showBorder ? 4 : 0)),
                    top: Math.round(-coords.y * zoomScale + size / 2 - (showBorder ? 4 : 0)),
                    transform: `scale(${zoomScale})`,
                    transformOrigin: '0 0',
                    pointerEvents: 'none',
                  }}
                >
                  {children}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
