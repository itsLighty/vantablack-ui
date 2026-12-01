'use client';

import React, { forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';
import { OreSpinner } from '../../lib/mc';

export type ButtonVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive'
  | 'success'
  | 'link'
  | 'gradient';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'> {
  /** Visual presentation style */
  variant?: ButtonVariant;
  /** Dimension scale */
  size?: ButtonSize;
  /** Loading state displaying an animated spinner */
  isLoading?: boolean;
  /** Text or element displayed during loading */
  loadingText?: string;
  /** Icon placed before the button children */
  leftIcon?: React.ReactNode;
  /** Icon placed after the button children */
  rightIcon?: React.ReactNode;
  /** Expand button to fill 100% of container width */
  fullWidth?: boolean;
  /** Button content */
  children?: React.ReactNode;
}

// Ore UI buttons (Minecraft – Ore UI Style). One construction: flat face,
// #120c10 outline, light top/left bevel, lighter bottom/right stroke and a
// solid extrusion that the face sinks into on press (mc-button). Variants are
// the Figma colour sets.
const variantStyles: Record<ButtonVariant, string> = {
  default: 'mc-button',
  primary: 'mc-button mc-button-colored',
  secondary: 'mc-button mc-button-general',
  outline: 'mc-button',
  destructive: 'mc-button mc-button-destructive',
  // Success keeps the dark Ore face and reads through its pastel green label,
  // so it never competes with the one gold CTA (primary).
  success: 'mc-button [--ore-v-tx:#9ddf77]',
  gradient: 'mc-button mc-button-realms',
  // Ore seamless button (OreSeamlessButton, dark): no frame, transparent,
  // 1-unit padding round a content face that takes rgb(255 255 255 / .1) on
  // hover (see the content span below), white 1-unit focus ring, .45 opacity
  // when disabled. 44px hit area.
  ghost: 'group/seamless border-0 bg-transparent p-[2px] text-mc-50 outline-none cursor-pointer focus-visible:z-[2] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-solid focus-visible:outline-mc-50',
  link: 'bg-transparent border-0 text-mc-50 hover:underline focus-visible:underline p-0 min-h-[44px] inline-flex cursor-pointer',
};

// Ore sizes (OreButton presets): sm 44px, md 52px, lg 104px tall, never
// below the 44px minimum; lg keeps Ore's 104px minimum width. Icon 8px gap.
const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-[44px] min-h-[44px] px-[10px] text-base gap-2',
  md: 'h-[52px] min-h-[44px] px-[10px] text-base gap-2',
  // Ore large preset: 4px units (mc-scale-2), 104px tall, 32px label in the body face
  lg: 'mc-scale-2 h-[104px] min-h-[44px] min-w-[104px] px-[20px] text-[32px] leading-[36px] gap-4',
  icon: 'h-[52px] w-[52px] min-h-[44px] p-0 justify-center shrink-0',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      loadingText,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className,
      children,
      type = 'button',
      onClick,
      onKeyDown,
      ...props
    },
    ref
  ) => {
    // True disabled is native `disabled`. Busy stays focusable (focus is never
    // dropped mid-action): aria-disabled plus an activation guard.
    const isDisabled = disabled || isLoading;
    const busyGuard = isLoading && !disabled;
    const seamless = variant === 'ghost';
    // Seamless: never below Ore's 14-unit minimum, and a 44px hit area.
    const seamlessSize = size === 'icon' ? 'size-[44px]' : size === 'lg' ? 'h-[52px] min-w-[44px]' : 'h-[44px] min-w-[44px]';

    // Busy keeps the Ore subtly-disabled face, but its 50% label mix is too
    // faint to read: the spinner and busy label take the variant's full label
    // colour (--_tx; inherit where a variant has none).
    const busyInk: React.CSSProperties | undefined = isLoading ? { color: 'var(--_tx, currentColor)' } : undefined;

    const content = (
      <>
        {/* Ore spinner (14px, 7×7 cells) or the left icon */}
        {isLoading ? (
          <span className="inline-flex shrink-0" style={busyInk}>
            <OreSpinner cell={2} />
          </span>
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}

        {/* Button Content: the visible busy label names the busy button */}
        {isLoading && loadingText ? (
          <span style={busyInk}>{loadingText}</span>
        ) : (
          children && <span style={busyInk}>{children}</span>
        )}

        {/* Right Icon */}
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </>
    );

    return (
      <>
      {/* Polite busy announcement, outside the aria-busy button (where AT may
          hold it back) and always mounted so the change is heard. It sits
          before the button so the button keeps its :last-child spacing. */}
      <span className="sr-only" role="status" aria-live="polite">
        {isLoading ? loadingText ?? 'Loading' : ''}
      </span>
      <motion.button
        ref={ref}
        type={type}
        disabled={disabled}
        aria-disabled={busyGuard || undefined}
        onClick={(e) => {
          if (busyGuard) {
            e.preventDefault(); // no submit, no handler while busy
            return;
          }
          onClick?.(e);
        }}
        onKeyDown={(e) => {
          if (busyGuard && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
          onKeyDown?.(e);
        }}
        transition={motionTransitions.springSnappy}
        aria-busy={isLoading || undefined}
        // Busy = Ore "subtly disabled": the face keeps its colour (no stone
        // disabled slab) while the spinner runs; it outranks the
        // [aria-disabled] full-disabled look in mc-button.
        data-subtly-disabled={isLoading || undefined}
        className={cn(
          'relative inline-flex items-center justify-center font-normal leading-[18px] whitespace-nowrap select-none',
          variantStyles[variant],
          seamless ? seamlessSize : variant !== 'link' && sizeStyles[size],
          fullWidth && 'w-full min-w-0',
          'max-w-full',
          isDisabled && 'pointer-events-none',
          // Ore seamless disabled: .45 opacity (busy keeps full strength)
          seamless && disabled && 'opacity-45',
          className
        )}
        {...props}
      >
        {seamless ? (
          // Ore seamless content face: 1.5u × 5u padding, 4u gap; the hover
          // face sits behind the content inside the 1-unit inset.
          <span
            className={cn(
              'flex size-full items-center justify-center gap-2 transition-colors duration-100 group-hover/seamless:bg-[rgb(255_255_255/0.1)]',
              size === 'icon' ? 'p-[3px]' : 'px-[10px] py-[3px]'
            )}
          >
            {content}
          </span>
        ) : (
          content
        )}
      </motion.button>
      </>
    );
  }
);

Button.displayName = 'Button';
