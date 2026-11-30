'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import { motion, useMotionValue, useMotionValueEvent } from 'framer-motion';
import { cn } from '../../lib/utils';

export interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  spotlightColor?: string;
  spotlightSize?: number;
  className?: string;
}

/** One light cell = 8 GUI px (16 CSS px), like a block. */
const CELL = 16;

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  // neutral block light (monochrome Ore); pass an Ore colour to tint it
  spotlightColor = 'rgba(255, 255, 255, 0.16)',
  spotlightSize = 350,
  className,
  ...props
}) => {
  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frame = useRef<number | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const { left, top } = cardRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - left);
    mouseY.set(e.clientY - top);
  };

  // The spotlight is block light: it falls off one level per cell in
  // taxicab distance, so it spreads as a stepped diamond of hard-edged cells.
  // It covers the whole card, frame included (that is the border spotlight).
  const draw = useCallback(() => {
    frame.current = null;
    const card = cardRef.current;
    const canvas = canvasRef.current;
    if (!card || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cols = Math.ceil(card.offsetWidth / CELL);
    const rows = Math.ceil(card.offsetHeight / CELL);
    if (canvas.width !== cols || canvas.height !== rows) {
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.width = `${cols * CELL}px`;
      canvas.style.height = `${rows * CELL}px`;
    }
    ctx.clearRect(0, 0, cols, rows);

    const x = mouseX.get();
    const y = mouseY.get();
    if (x < -500 || y < -500) return;

    const cx = Math.floor(x / CELL);
    const cy = Math.floor(y / CELL);
    const levels = Math.max(2, Math.round(spotlightSize / 2 / CELL));
    ctx.fillStyle = spotlightColor;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const d = Math.abs(i - cx) + Math.abs(j - cy);
        if (d >= levels) continue;
        ctx.globalAlpha = (levels - d) / levels;
        ctx.fillRect(i, j, 1, 1);
      }
    }
    ctx.globalAlpha = 1;
  }, [mouseX, mouseY, spotlightColor, spotlightSize]);

  const schedule = useCallback(() => {
    if (frame.current == null) frame.current = requestAnimationFrame(draw);
  }, [draw]);

  useMotionValueEvent(mouseX, 'change', schedule);
  useMotionValueEvent(mouseY, 'change', schedule);

  useEffect(() => {
    schedule();
    return () => {
      if (frame.current != null) cancelAnimationFrame(frame.current);
      frame.current = null;
    };
  }, [schedule]);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        mouseX.set(-1000);
        mouseY.set(-1000);
      }}
      className={cn('mc-popup group relative p-2 overflow-hidden', className)}
      {...props}
    >
      {/* Stepped block-light spotlight (lights the frame and the surface) */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -inset-3 overflow-hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      >
        <canvas ref={canvasRef} className="block" />
      </motion.div>

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
