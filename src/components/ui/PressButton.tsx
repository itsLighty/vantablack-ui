'use client';

import React, { forwardRef, useState } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export type PressButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type PressButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface PressButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'> {
  /** Visual presentation style */
  variant?: PressButtonVariant;
  /** Dimension scale */
  size?: PressButtonSize;
  /** Press compression strength (0-1). Higher = more compression */
  pressStrength?: number;
  /** Expand button to fill 100% of container width */
  fullWidth?: boolean;
  /** Button content */
  children?: React.ReactNode;
}

// Ore button colour sets: primary = the one gold CTA, secondary = light stone
// (general), outline = default dark Ore face, ghost = seamless (no frame, hover
// face only).
const variantStyles: Record<PressButtonVariant, string> = {
  primary: 'mc-button mc-button-colored',
  secondary: 'mc-button mc-button-general',
  outline: 'mc-button',
  ghost:
    'min-h-[44px] bg-transparent text-mc-50 hover:bg-[rgb(255_255_255/0.14)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-0 focus-visible:outline-mc-50 disabled:text-[#aba092]',
};

// Ore sizes: sm = 44px small preset, md/lg = 52px standard; icon = 52×52.
const sizeStyles: Record<PressButtonSize, string> = {
  sm: 'h-[44px] w-[240px] max-w-full px-[10px] gap-[8px]',
  md: 'h-[52px] w-[300px] max-w-full px-[10px] gap-[8px]',
  lg: 'h-[52px] w-[400px] max-w-full px-[10px] gap-[8px]',
  icon: 'size-[52px] p-0 justify-center shrink-0',
};

/**
 * PressButton — Compresses slightly on press, then settles with a tiny natural overshoot.
 * Uses a layered scaleX + scaleY motion for a tactile, physical feel.
 */
export const PressButton = forwardRef<HTMLButtonElement, PressButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      pressStrength = 0.04,
      fullWidth = false,
      disabled,
      className,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const [isPressed, setIsPressed] = useState(false);
    const compression = Math.min(0.06, Math.max(0.01, pressStrength));

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={disabled}
        onTapStart={() => setIsPressed(true)}
        onTap={() => setIsPressed(false)}
        onTapCancel={() => setIsPressed(false)}
        animate={{
          // Tiny Y squash on press, then settle; a near-critical spring gives the
          // subtle overshoot without bouncing.
          scaleX: isPressed ? 1 - compression : 1,
          scaleY: isPressed ? 1 - compression * 1.6 : 1,
        }}
        transition={motionTransitions.springSnappy}
        className={cn(
          'relative inline-flex items-center justify-center text-base leading-[20px] font-normal whitespace-nowrap select-none outline-none cursor-pointer',
          variantStyles[variant],
          sizeStyles[size],
          fullWidth && 'w-full',
          disabled && 'pointer-events-none',
          className
        )}
        {...props}
      >
        <span className="relative z-10 flex min-w-0 items-center gap-[8px] truncate">
          {children}
        </span>
      </motion.button>
    );
  }
);

PressButton.displayName = 'PressButton';
