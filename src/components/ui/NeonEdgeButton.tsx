import React from 'react';
import { Zap } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface NeonEdgeButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  /** Kept for API compatibility; the Ore edition has no travelling edge. */
  speed?: number;
  /** Kept for API compatibility; Ore draws no glow. */
  glow?: boolean;
}

// Ore edition: a plain Ore default (dark) button. The "edge light" of the
// original is gone: Ore controls carry only their own outline, bevel,
// stroke and extrusion, and the white ring outside the outline is reserved
// for keyboard focus (drawn by mc-button on :focus-visible).
export const NeonEdgeButton: React.FC<NeonEdgeButtonProps> = ({
  children = 'Deploy preview',
  speed: _speed,
  glow: _glow,
  className,
  type = 'button',
  ...props
}) => {
  void _speed;
  void _glow;
  return (
    <button
      type={type}
      className={cn(
        // Ore default (dark) button: 52px tall, 10px side padding, 8px icon gap.
        'mc-button relative inline-flex h-[52px] items-center justify-center gap-[8px] px-[10px] text-base leading-[20px] text-mc-50 whitespace-nowrap select-none',
        className
      )}
      {...props}
    >
      <Zap aria-hidden="true" className="size-6 shrink-0" />
      <span>{children}</span>
    </button>
  );
};
