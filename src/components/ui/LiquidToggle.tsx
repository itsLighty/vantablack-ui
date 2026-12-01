'use client';

import React, { useId, useCallback, useEffect } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import { cn } from '../../lib/utils';

/* =========================================================================
 * LiquidToggle
 * An Ore switch (25×14-unit track, 14×14 stone handle, green "I" track when
 * on) whose handle behaves like liquid: it stretches along the track while
 * it travels and springs back to a square block when it settles. All motion
 * is snapped to the 2px Ore grid.
 * =======================================================================*/

export interface LiquidToggleProps {
  /** Controlled value */
  value?: boolean;
  /** Uncontrolled initial value */
  defaultValue?: boolean;
  /** Fired on toggle */
  onChange?: (value: boolean) => void;
  /** Disabled state */
  disabled?: boolean;
  /** Off / on labels for accessibility (announced via aria-label) */
  offLabel?: string;
  onLabel?: string;
  /** Optional accent color for the track when on (default Ore green) */
  accentColor?: string;
  /** Optional className */
  className?: string;
  /** Kept for API compatibility. The Ore track draws its own I / O marks. */
  showLabels?: boolean;
  /** Width in px. The Ore switch is drawn at 2px (≤ 55px tall) or 4px units. */
  width?: number;
  /** Height in px. ≥ 56 draws the switch at double scale. */
  height?: number;
}

/** Snap a CSS length to the 2px Ore grid. */
const snap = (v: number, u: number) => Math.round(v / u) * u;

export const LiquidToggle: React.FC<LiquidToggleProps> = ({
  value: controlledValue,
  defaultValue = false,
  onChange,
  disabled = false,
  offLabel = 'Off',
  onLabel = 'On',
  accentColor,
  className,
  showLabels: _showLabels = true,
  width: _width = 56,
  height = 32,
}) => {
  const reducedMotion = useReducedMotion();
  const uniqueId = useId();
  const labelId = `liquid-toggle-label-${uniqueId}`;

  // Ore unit: 2px, or 4px for large switches.
  const op = height >= 56 ? 4 : 2;
  const travel = 11 * op; // handle travel across the 25-unit track
  const handle = 14 * op;

  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const isOn = isControlled ? Boolean(controlledValue) : internalValue;

  const setValue = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalValue(next);
      onChange?.(next);
    },
    [isControlled, onChange]
  );

  // Handle position (0 = off, 1 = on) on a spring with a slight overshoot.
  const progress = useMotionValue(isOn ? 1 : 0);
  const progressSpring = useSpring(progress, {
    stiffness: 280,
    damping: 24,
    mass: 0.55,
  });

  // Stretch spikes while the handle moves, then decays: the liquid squish.
  const stretch = useMotionValue(0);
  const stretchSpring = useSpring(stretch, {
    stiffness: 240,
    damping: 18,
    mass: 0.4,
  });

  useEffect(() => {
    progress.set(isOn ? 1 : 0);
  }, [isOn, progress]);

  useEffect(() => {
    if (reducedMotion) return;
    let prev = progressSpring.get();
    const unsubscribe = progressSpring.on('change', (latest) => {
      const velocity = Math.abs(latest - prev);
      stretch.set(Math.min(1, velocity * 6));
      prev = latest;
    });
    return () => unsubscribe();
  }, [progressSpring, stretch, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      const current = stretch.get();
      stretch.set(current > 0.01 ? current * 0.85 : 0);
    }, 32);
    return () => window.clearInterval(timer);
  }, [stretch, reducedMotion]);

  // Stretched width grows in whole 2-unit steps (up to +6 units) around the
  // handle's centre; both edges stay on the grid and inside the track.
  const handleWidth = useTransform(stretchSpring, (s) =>
    reducedMotion ? handle : handle + Math.round(Math.min(1, Math.max(0, s)) * 3) * 2 * op
  );
  const handleLeft = useTransform<number, number>([progressSpring, handleWidth], ([t, w]) => {
    const centre = handle / 2 + (reducedMotion ? (isOn ? 1 : 0) : (t as number)) * travel;
    const left = snap(centre - (w as number) / 2, op);
    return Math.min(Math.max(left, 0), travel + handle - (w as number));
  });

  const handleClick = useCallback(() => {
    if (disabled) return;
    setValue(!isOn);
  }, [disabled, isOn, setValue]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (disabled) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setValue(!isOn);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (!isOn) setValue(true);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (isOn) setValue(false);
      }
    },
    [disabled, isOn, setValue]
  );

  const stateLabel = isOn ? onLabel : offLabel;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-labelledby={labelId}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      className={cn('mc-switch select-none', className)}
      style={
        {
          '--op': `${op}px`,
          // Accent recolours only the track fill; the Ore frame stays intact.
          ...(isOn && accentColor && !disabled ? { '--_sf': accentColor } : null),
        } as React.CSSProperties
      }
    >
      <span id={labelId} className="sr-only text-mc-on-brand">
        {stateLabel}
      </span>

      {/* The handle is a direct child of mc-switch so the primitive's hover,
          focus ring and disabled looks reach it. Framer drives its position
          (left, from the 0,0 base of the switch box) and liquid stretch, so
          the CSS translate is switched off. */}
      <motion.span
        aria-hidden="true"
        className="mc-switch-handle pointer-events-none"
        style={{ left: handleLeft, width: handleWidth, translate: 'none', transition: 'none' }}
      />
    </button>
  );
};

export default LiquidToggle;
