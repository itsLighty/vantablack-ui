import React from 'react';
import type { BadgeVariant, BadgeTone } from '../ui/badge';
import { cn } from '../../lib/utils';

export interface NewBadgeProps {
  className?: string;
  size?: 'sm' | 'xs';
  /** Kept for API compatibility; the Minecraft badge has a single look. */
  variant?: BadgeVariant;
  /** Kept for API compatibility; the Minecraft badge has a single look. */
  tone?: BadgeTone;
}

/**
 * "NEW" marker: an Ore yellow tag (pastel #ffec72 face, dark text, 1-unit
 * #1e1e1f outline).
 */
export const NewBadge: React.FC<NewBadgeProps> = ({ className, size = 'xs' }) => {
  return (
    <span
      role="status"
      aria-label="New component"
      className={cn(
        'inline-flex shrink-0 items-center border-2 border-mc-900 bg-[#ffec72] text-base leading-none text-[#1e1e20] select-none',
        size === 'xs' ? 'h-6 px-[7px]' : 'h-8 px-[9px]',
        className
      )}
    >
      NEW
    </span>
  );
};
