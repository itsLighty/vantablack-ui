'use client';

import React, { forwardRef, useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

export interface DrawCheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode;
  description?: string;
  /** Indeterminate visual state */
  indeterminate?: boolean;
}

/** Stepped easing: the reveal advances in whole Ore units (14 columns), like a pixel being drawn. */
const pixelSteps = (n: number) => (t: number) => Math.min(1, Math.floor(t * n + 0.0001) / n);

/**
 * DrawCheckbox — Ore UI port. The box is the Ore checkbox (mc-checkbox,
 * 14×14 units); the checked face (green + pixel tick) "draws itself" by
 * revealing left-to-right one unit column at a time. Indeterminate reveals the
 * Ore indeterminate face (green + centred white bar) the same way. No scale
 * pops (pixel art never scales fractionally).
 */
export const DrawCheckbox = forwardRef<HTMLInputElement, DrawCheckboxProps>(
  (
    {
      className,
      label,
      description,
      checked,
      defaultChecked,
      disabled,
      indeterminate = false,
      id,
      onChange,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const inputRef = useRef<HTMLInputElement | null>(null);
    const setRefs = useCallback(
      (el: HTMLInputElement | null) => {
        inputRef.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      },
      [ref]
    );
    // Native indeterminate: the DOM property (not an attribute) drives
    // :indeterminate and the "mixed" state assistive tech reads.
    useEffect(() => {
      if (inputRef.current) inputRef.current.indeterminate = indeterminate;
    });
    const [isChecked, setIsChecked] = useState(defaultChecked || false);

    const isControlled = checked !== undefined;
    const currentChecked = isControlled ? checked : isChecked;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) setIsChecked(e.target.checked);
      onChange?.(e);
    };

    return (
      <div
        className={cn(
          'flex select-none gap-2',
          description ? 'items-start' : 'items-center',
          disabled && 'cursor-not-allowed',
          className
        )}
      >
        <div className="relative flex shrink-0 items-center justify-center">
          <input
            ref={setRefs}
            id={inputId}
            type="checkbox"
            checked={currentChecked}
            disabled={disabled}
            aria-checked={indeterminate ? 'mixed' : undefined}
            onChange={handleChange}
            className="peer sr-only"
            {...props}
          />

          {/* Box: Ore checkbox (mc-checkbox). Disabled = the Ore disabled box:
              #58585a frame, flat #b1b2b6 face, grey check / bar. */}
          <div
            onClick={() => {
              if (disabled) return;
              inputRef.current?.click();
            }}
            aria-hidden
            data-disabled={disabled ? '' : undefined}
            className="mc-checkbox group relative cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-white data-disabled:cursor-not-allowed"
          >
            {/* Checked face: the Ore checked box, drawn in column by column */}
            {currentChecked && !indeterminate && (
              <motion.span
                aria-hidden
                data-disabled={disabled ? '' : undefined}
                className={cn(
                  'mc-checkbox mc-checkbox-checked pointer-events-none absolute! -inset-[2px]',
                  // Ore checked hover: pressed face, lighter strokes
                  !disabled && 'group-hover:[--_cbf:#1c4a12] group-hover:[--_cbs:#6b935f] group-hover:[--_cbl:rgb(255_255_255/0.4)]'
                )}
                initial={{ clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0% 0 0)' }}
                transition={{ duration: 0.28, ease: pixelSteps(14) }}
              />
            )}

            {/* Indeterminate: the Ore indeterminate face (centred bar), drawn the same way */}
            {indeterminate && (
              <motion.span
                aria-hidden
                data-disabled={disabled ? '' : undefined}
                className={cn(
                  'mc-checkbox mc-checkbox-indeterminate pointer-events-none absolute! -inset-[2px]',
                  !disabled && 'group-hover:[--_cbf:#1c4a12] group-hover:[--_cbs:#6b935f] group-hover:[--_cbl:rgb(255_255_255/0.4)]'
                )}
                initial={{ clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0% 0 0)' }}
                transition={{ duration: 0.2, ease: pixelSteps(14) }}
              />
            )}
          </div>
        </div>

        {(label || description) && (
          <label
            htmlFor={inputId}
            className={cn('min-w-0 cursor-pointer text-left', description && 'pt-[4px]', disabled && 'cursor-not-allowed')}
          >
            {label && <div className={cn('text-base', disabled ? 'text-[#8c8d90]' : 'text-[#ffffff]')}>{label}</div>}
            {description && <div className="text-base text-[#b1b2b5]">{description}</div>}
          </label>
        )}
      </div>
    );
  }
);

DrawCheckbox.displayName = 'DrawCheckbox';
