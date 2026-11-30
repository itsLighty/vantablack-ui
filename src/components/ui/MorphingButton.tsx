'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, AlertCircle, Save } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';
import { OreSpinner } from '../../lib/mc';

export type ButtonStatusState = 'idle' | 'loading' | 'success' | 'error';
export type MorphingButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

export interface MorphingButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart' | 'style'> {
  /** Current state of button */
  status?: ButtonStatusState;
  /** Idle state label */
  idleText?: string;
  /** Loading state label */
  loadingText?: string;
  /** Success state label */
  successText?: string;
  /** Error state label */
  errorText?: string;
  /** Visual variant tone */
  variant?: MorphingButtonVariant;
  /** Custom idle icon */
  idleIcon?: React.ReactNode;
  /** Custom success icon */
  successIcon?: React.ReactNode;
  /** Custom error icon */
  errorIcon?: React.ReactNode;
  /** Click action handler */
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /** Custom class name */
  className?: string;
}

export const MorphingButton: React.FC<MorphingButtonProps> = ({
  status = 'idle',
  idleText = 'Save Changes',
  loadingText = 'Saving...',
  successText = 'Saved',
  errorText = 'Failed',
  variant = 'primary',
  idleIcon = <Save className="size-6" />,
  successIcon = <Check className="size-6" />,
  errorIcon = <AlertCircle className="size-6" />,
  disabled = false,
  onClick,
  className,
  ...props
}) => {
  const isLoading = status === 'loading';
  const isSuccess = status === 'success';
  const isError = status === 'error';

  // Ore hierarchy: primary = the green CTA, secondary = light stone,
  // danger = red, ghost = the default dark face. The outcome re-colours the
  // face (success → green, error → red) so the morph reads at a glance.
  const variantStyles: Record<MorphingButtonVariant, string> = {
    primary: 'mc-button-colored',
    secondary: 'mc-button-general',
    danger: 'mc-button-destructive',
    ghost: '',
  };
  const tone = isSuccess ? 'mc-button-colored' : isError ? 'mc-button-destructive' : variantStyles[variant];

  return (
    <motion.button
      type="button"
      disabled={disabled}
      // Busy = Ore "subtly disabled": the face stays in its colour, sinks
      // into its ledge and the label dims, instead of the stone disabled slab.
      data-subtly-disabled={isLoading || undefined}
      aria-busy={isLoading || undefined}
      aria-live="polite"
      onClick={(e) => {
        if (isLoading) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      className={cn(
        'mc-button relative inline-flex h-[52px] w-[240px] max-w-full items-center justify-center px-[10px] text-base leading-[20px] font-normal whitespace-nowrap select-none overflow-hidden',
        tone,
        className
      )}
      {...props}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isLoading && (
          <motion.span
            key="loading"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={motionTransitions.springSnappy}
            className="flex min-w-0 items-center gap-[8px]"
          >
            {/* Ore busy state: 14px pixel spinner + label, 8px gap */}
            <OreSpinner cell={2} />
            <span className="truncate">{loadingText}</span>
          </motion.span>
        )}

        {isSuccess && (
          <motion.span
            key="success"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={motionTransitions.springSnappy}
            className="flex min-w-0 items-center gap-[8px]"
          >
            {successIcon}
            <span className="truncate">{successText}</span>
          </motion.span>
        )}

        {isError && (
          <motion.span
            key="error"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={motionTransitions.springSnappy}
            className="flex min-w-0 items-center gap-[8px]"
          >
            {errorIcon}
            <span className="truncate">{errorText}</span>
          </motion.span>
        )}

        {status === 'idle' && (
          <motion.span
            key="idle"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={motionTransitions.springSnappy}
            className="flex min-w-0 items-center gap-[8px]"
          >
            {idleIcon}
            <span className="truncate">{idleText}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
};
