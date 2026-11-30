'use client';

import React, { useState } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface StretchSwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: string;
  className?: string;
}

// Ore switch (mc-switch): 25 × 14-unit track, 14 × 14-unit stone handle.
// One Ore unit = 2px.
const HANDLE = 28; // px (14 units)
const TRAVEL = 22; // px (11 units) — handle travel from "O" to "I"
const STRETCH = 4; // px (2 units) the handle grows while pressed

/**
 * StretchSwitch — Thumb stretches slightly while dragging/pressing,
 * then snaps naturally to its destination.
 *
 * Implementation: while pressing, the Ore handle grows 2 units wider and 2
 * units shorter (whole units, never a fractional scale of the pixel art) so it
 * looks "stretched". On release, the spring (springSnappy) handles the snap to
 * the new x, stepped to the 2px Ore grid.
 */
export const StretchSwitch: React.FC<StretchSwitchProps> = ({
  checked,
  defaultChecked = false,
  disabled = false,
  onChange,
  label,
  description,
  className,
}) => {
  const [isOn, setIsOn] = useState(defaultChecked);
  const isControlled = checked !== undefined;
  const current = isControlled ? checked : isOn;

  const x = useMotionValue(current ? TRAVEL : 0);
  const [isPressed, setIsPressed] = useState(false);

  // Animate to the new x whenever current changes
  React.useEffect(() => {
    animate(x, current ? TRAVEL : 0, motionTransitions.springSnappy);
  }, [current, x]);

  // Stretch in whole Ore units, growing toward the inside of the track so the
  // handle never leaves the switch.
  const stretchW = isPressed ? STRETCH : 0;
  const stretchH = isPressed ? STRETCH : 0;
  // Snap the travelling handle to the 2px Ore grid.
  const thumbX = useTransform(x, (v) => Math.round(v / 2) * 2);

  const handleToggle = () => {
    if (disabled) return;
    const next = !current;
    if (!isControlled) setIsOn(next);
    onChange?.(next);
  };

  return (
    <div
      className={cn(
        'flex min-h-10 items-center justify-between gap-4 select-none',
        disabled && 'cursor-not-allowed',
        className
      )}
    >
      {(label || description) && (
        <div
          className={cn('min-w-0 text-left cursor-pointer', disabled && 'cursor-not-allowed')}
          onClick={handleToggle}
        >
          {label && (
            <div className={cn('text-base', disabled ? 'text-mc-400' : 'text-mc-50')}>{label}</div>
          )}
          {description && (
            <div className={cn('mt-1 text-base', disabled ? 'text-mc-400' : 'text-mc-300')}>
              {description}
            </div>
          )}
        </div>
      )}

      {/* 44px hit area around the 50 × 28 Ore switch. The primitive draws the
          focus ring on the handle and the hover face when this button is
          focused or hovered; disabled comes from aria-disabled below. */}
      <button
        type="button"
        role="switch"
        aria-checked={current}
        disabled={disabled}
        onPointerDown={() => !disabled && setIsPressed(true)}
        onPointerUp={() => setIsPressed(false)}
        onPointerCancel={() => setIsPressed(false)}
        onPointerLeave={() => setIsPressed(false)}
        onClick={handleToggle}
        className={cn(
          'relative flex h-11 shrink-0 cursor-pointer items-center px-[2px] outline-none',
          disabled && 'cursor-not-allowed'
        )}
      >
        <span
          aria-hidden="true"
          data-state={current ? 'checked' : 'unchecked'}
          aria-disabled={disabled || undefined}
          className="mc-switch pointer-events-none"
        >
          <motion.span
            style={{
              x: thumbX,
              y: stretchH / 2,
              marginLeft: current ? -stretchW : 0,
              width: HANDLE + stretchW,
              height: HANDLE - stretchH,
              // Position is driven by the spring above, not the CSS translate.
              translate: 'none',
            }}
            className="mc-switch-handle block"
          />
        </span>
      </button>
    </div>
  );
};
