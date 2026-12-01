'use client';

import React, { useRef, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number; // Distance pull multiplier
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  glow?: boolean;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  strength = 0.35,
  variant = 'primary',
  size = 'md',
  className,
  glow: _glow = true,
  onClick,
  ...props
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Smooth physical spring coordinates
  const springX = useSpring(0, { stiffness: 280, damping: 20 });
  const springY = useSpring(0, { stiffness: 280, damping: 20 });
  // The pull is applied in whole GUI pixels (2px) so the button sprite stays crisp.
  const pixelX = useTransform(springX, (v) => Math.round(v / 2) * 2);
  const pixelY = useTransform(springY, (v) => Math.round(v / 2) * 2);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!ref.current) return;
    const { clientX, clientY } = e;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);

    springX.set(middleX * strength);
    springY.set(middleY * strength);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    springX.set(0);
    springY.set(0);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  // Ore colour sets: primary = gold CTA, secondary = light stone,
  // outline / ghost = the dark default Ore button.
  const variantStyles = {
    primary: 'mc-button mc-button-colored text-mc-on-brand',
    secondary: 'mc-button mc-button-general',
    outline: 'mc-button text-mc-50',
    ghost: 'mc-button text-mc-50',
  };

  // Ore sizes: 44 / 52 / 64px tall, 8px icon gap.
  const sizeStyles = {
    sm: 'h-[44px] min-w-[120px] px-[10px] gap-2',
    md: 'h-[52px] min-w-[160px] px-[10px] gap-2',
    lg: 'h-16 min-w-[220px] px-4 gap-2',
  };

  return (
    <motion.button
      ref={ref}
      style={{ x: pixelX, y: pixelY }}
      data-hovered={isHovered || undefined}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      transition={motionTransitions.springSnappy}
      className={cn(
        'relative inline-flex max-w-full items-center justify-center text-base leading-5 font-normal whitespace-nowrap select-none',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...(props as any)}
    >
      <span className="relative z-10 flex min-w-0 items-center gap-2 truncate">
        {children}
      </span>
    </motion.button>
  );
};
