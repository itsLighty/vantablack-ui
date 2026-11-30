'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface HamburgerMenuProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  /** Current opened/closed state. */
  isOpen: boolean;
  /** State change callback handler. */
  onChange: (isOpen: boolean) => void;
  /** Icon bounding box dimensions in pixels. Default is 24. */
  size?: number;
  /** Color of the menu stroke lines. Default is 'currentColor'. */
  color?: string;
  /** Accessible label. Default is 'Menu'. */
  label?: string;
}

export const HamburgerMenu: React.FC<HamburgerMenuProps> = ({
  isOpen,
  onChange,
  size = 24,
  color = 'currentColor',
  label = 'Menu',
  disabled = false,
  className,
  ...props
}) => {
  // Ore UI edition: a dark Ore icon button; everything on the 2px Ore grid.
  // The bars are one unit thick; when opening they slide together and hand
  // over to a stair-stepped pixel ✕ (rotated bars would be anti-aliased).
  const GP = 2;
  const snap = (v: number) => Math.max(GP, Math.round(v / GP) * GP);
  const lineSpacing = snap(size * 0.28);
  const strokeWidth = GP;
  const barWidth = snap(size * 0.84);
  const fill = color !== 'currentColor' ? color : 'currentColor';
  // Pixel ✕: n×n GUI pixels, two stepped diagonals.
  const n = Math.max(3, Math.round((size * 0.7) / GP));
  const xCells: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    xCells.push([i, i]);
    if (n - 1 - i !== i) xCells.push([n - 1 - i, i]);
  }

  const handleClick = () => {
    if (disabled) return;
    onChange(!isOpen);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-expanded={isOpen}
      aria-label={isOpen ? `Close ${label}` : `Open ${label}`}
      className={cn(
        'mc-button relative inline-flex size-[52px] shrink-0 items-center justify-center p-0 text-mc-50',
        className
      )}
      {...props}
    >
      <div
        style={{ width: snap(size), height: snap(size) }}
        className="relative flex flex-col items-center justify-center pointer-events-none"
      >
        {/* Top Line */}
        <motion.span
          style={{ width: barWidth, height: strokeWidth, backgroundColor: fill }}
          className="absolute"
          animate={{
            y: isOpen ? 0 : -lineSpacing,
            opacity: isOpen ? 0 : 1,
          }}
          transition={motionTransitions.springSnappy}
        />

        {/* Middle Line */}
        <motion.span
          style={{ height: strokeWidth, backgroundColor: fill }}
          className="absolute"
          animate={{
            opacity: isOpen ? 0 : 1,
            width: isOpen ? snap(barWidth * 0.3) : barWidth,
          }}
          transition={motionTransitions.springSnappy}
        />

        {/* Bottom Line */}
        <motion.span
          style={{ width: barWidth, height: strokeWidth, backgroundColor: fill }}
          className="absolute"
          animate={{
            y: isOpen ? 0 : lineSpacing,
            opacity: isOpen ? 0 : 1,
          }}
          transition={motionTransitions.springSnappy}
        />

        {/* Pixel ✕ (appears as the bars meet) */}
        <motion.svg
          aria-hidden="true"
          width={n * GP}
          height={n * GP}
          viewBox={`0 0 ${n * GP} ${n * GP}`}
          className="absolute"
          initial={false}
          animate={{ opacity: isOpen ? 1 : 0 }}
          transition={{ duration: 0.08, delay: isOpen ? 0.08 : 0 }}
        >
          {xCells.map(([cx, cy]) => (
            <rect key={`${cx}-${cy}`} x={cx * GP} y={cy * GP} width={GP} height={GP} fill={fill} />
          ))}
        </motion.svg>
      </div>
    </button>
  );
};
