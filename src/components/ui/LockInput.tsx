'use client';

import React, { forwardRef, useState, useId } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

/** Ring closes in over three 2px steps (no sub-pixel scaling). */
const LOCK_STEPS = (t: number) => Math.round(t * 3) / 3;

export interface LockInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Visible label rendered above the input */
  label?: string;
  /** Helper text below the input */
  description?: string;
  /** Error message; presence triggers danger styling */
  error?: string;
  /** Optional icon at the start of the input */
  leftIcon?: React.ReactNode;
  /** Optional icon at the end of the input */
  rightIcon?: React.ReactNode;
}

/**
 * LockInput — Focus state subtly "locks" into place.
 * An Ore textbox (md, 60px): on focus a 1-unit white ring closes in from
 * 3 units out onto the field's outline in whole 2px steps, so it reads as
 * the field snapping shut on itself.
 */
export const LockInput = forwardRef<HTMLInputElement, LockInputProps>(
  (
    {
      label,
      description,
      error,
      leftIcon,
      rightIcon,
      disabled,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const [isFocused, setIsFocused] = useState(false);

    return (
      <div className="w-full space-y-2">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-base font-normal text-mc-50 select-none"
          >
            {label}
          </label>
        )}

        <div className="relative w-full flex items-center">
          {leftIcon && (
            <div
              className={cn(
                'absolute left-3 z-10 flex size-6 items-center justify-center pointer-events-none',
                isFocused ? 'text-mc-50' : 'text-mc-300'
              )}
            >
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            onFocus={(e) => {
              setIsFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            className={cn(
              // Ore textbox (md): #1a1216 well, #171014 2-unit top shadow,
              // 3u/6u padding, white text, #dcd1bc hint.
              'mc-field peer w-full h-[60px] px-3 pt-[10px] pb-[6px] text-base leading-5 text-mc-50 placeholder:text-mc-300',
              leftIcon && 'pl-[52px]',
              rightIcon && 'pr-[52px]',
              error && 'mc-field-invalid',
              disabled && 'cursor-not-allowed',
              className
            )}
            aria-invalid={!!error}
            aria-describedby={
              description ? `${inputId}-desc` : undefined
            }
            {...props}
          />

          {/* The "lock": a white 1-unit ring steps in from 3 units out and
              lands on the field's own Ore focus ring. */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute"
            initial={false}
            animate={
              isFocused
                ? { top: 0, right: 0, bottom: 0, left: 0, opacity: 1 }
                : { top: -6, right: -6, bottom: -6, left: -6, opacity: 0 }
            }
            transition={isFocused ? { duration: 0.18, ease: LOCK_STEPS } : { duration: 0 }}
            style={{ boxShadow: '0 0 0 2px #fbf9de' }}
          />

          {rightIcon && (
            <div
              className={cn(
                'absolute right-3 z-10 flex size-6 items-center justify-center pointer-events-none',
                isFocused ? 'text-mc-50' : 'text-mc-300'
              )}
            >
              {rightIcon}
            </div>
          )}
        </div>

        {description && !error && (
          <p
            id={`${inputId}-desc`}
            className="text-base text-mc-300"
          >
            {description}
          </p>
        )}

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={motionTransitions.springSnappy}
            className="text-base text-mc-red"
            role="alert"
          >
            {error}
          </motion.p>
        )}
      </div>
    );
  }
);

LockInput.displayName = 'LockInput';
