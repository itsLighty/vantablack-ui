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
 * "NEW" marker: an Ore yellow tag (pastel #ebcd92 face, dark text, 1-unit
 * #120c10 outline).
 */
export const NewBadge: React.FC<NewBadgeProps> = ({ className, size = 'xs' }) => {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center border-2 border-mc-900 bg-[#ebcd92] text-base leading-none text-[#1e1418] select-none',
        // min-height, not height: under WCAG text spacing the label's taller
        // line box grows the tag instead of spilling out of it (1.4.12).
        size === 'xs' ? 'min-h-6 px-[7px]' : 'min-h-8 px-[9px]',
        className
      )}
    >
      NEW
    </span>
  );
};
