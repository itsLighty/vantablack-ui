'use client';

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../lib/utils';

// -----------------------------------------------------------------------------
// Motion
// -----------------------------------------------------------------------------

const springSnappy = {
  type: 'spring' as const,
  stiffness: 400,
  damping: 25,
  mass: 0.5,
};

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

export type SplitButtonSize = 'sm' | 'md' | 'lg';

export interface SplitButtonOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface SplitButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  /** Label for the primary (left) action. */
  label: string;

  /** Called when the primary action is pressed. */
  onClick?: () => void;

  /** Dropdown options revealed by the chevron trigger. */
  options: SplitButtonOption[];

  size?: SplitButtonSize;

  /**
   * `primary` matches the light accent CTA.
   * `secondary` matches the raised control style.
   */
  variant?: 'primary' | 'secondary' | 'danger' | 'info';

  disabled?: boolean;
  className?: string;
}

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------

// Ore standard buttons are 52px tall; sizes change the total WIDTH only:
// primary 200 / 260 / 360px + the 52×52 chevron segment. Text is always 16px.
const SIZE_STYLES: Record<
  SplitButtonSize,
  {
    primary: string;
    chevron: string;
    radius: string;
    menuText: string;
  }
> = {
  sm: {
    primary: 'h-[52px] w-[200px] gap-2 px-[10px] text-base',
    chevron: 'h-[52px] w-[52px]',
    radius: '',
    menuText: 'text-base',
  },

  md: {
    primary: 'h-[52px] w-[260px] gap-2 px-[10px] text-base',
    chevron: 'h-[52px] w-[52px]',
    radius: '',
    menuText: 'text-base',
  },

  lg: {
    primary: 'h-[52px] w-[360px] gap-2 px-[10px] text-base',
    chevron: 'h-[52px] w-[52px]',
    radius: '',
    menuText: 'text-base',
  },
};

// Ore colour sets: primary = green CTA, secondary = light stone (General),
// danger = red Destructive, info = default dark Ore button.
const VARIANT_STYLES: Record<'primary' | 'secondary' | 'danger' | 'info', string> = {
  primary: 'mc-button mc-button-colored',
  secondary: 'mc-button mc-button-general',
  danger: 'mc-button mc-button-destructive',
  info: 'mc-button',
};

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

/**
 * SplitButton
 *
 * A primary action fused with a secondary chevron trigger.
 *
 * Features:
 * - Primary + dropdown action split
 * - Keyboard accessible menu navigation
 * - Outside-click dismissal
 * - Escape-to-close
 * - Home / End navigation
 * - Viewport-aware dropdown placement
 * - Reduced-motion support
 * - Disabled options
 * - Framer Motion transitions
 */
export function SplitButton({
  label,
  onClick,
  options,
  size = 'md',
  variant = 'primary',
  disabled = false,
  className,
  ...props
}: SplitButtonProps) {
  const reduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom');
  const [activeIndex, setActiveIndex] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const chevronRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const sizeStyles = SIZE_STYLES[size];

  // ---------------------------------------------------------------------------
  // Derived state
  // ---------------------------------------------------------------------------

  const enabledIndices = options.reduce<number[]>((indices, option, index) => {
    if (!option.disabled) {
      indices.push(index);
    }

    return indices;
  }, []);

  const menuTransition = reduceMotion
    ? { duration: 0 }
    : springSnappy;

  // ---------------------------------------------------------------------------
  // Menu helpers
  // ---------------------------------------------------------------------------

  const closeMenu = useCallback(() => {
    setOpen(false);
    chevronRef.current?.focus();
  }, []);

  const selectOption = useCallback(
    (option: SplitButtonOption) => {
      if (option.disabled) {
        return;
      }

      option.onSelect?.();
      closeMenu();
    },
    [closeMenu],
  );

  // ---------------------------------------------------------------------------
  // Outside click
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;

      if (!rootRef.current?.contains(target)) {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [open]);

  // ---------------------------------------------------------------------------
  // Viewport-aware placement
  // ---------------------------------------------------------------------------

  useLayoutEffect(() => {
    if (!open || !chevronRef.current) {
      return;
    }

    const triggerRect = chevronRef.current.getBoundingClientRect();

    // Approximate menu height: 48px rows overlapping by 2px + the frame.
    const estimatedMenuHeight = options.length * 46 + 8;

    const spaceBelow = window.innerHeight - triggerRect.bottom;
    const spaceAbove = triggerRect.top;

    const shouldFlip =
      spaceBelow < estimatedMenuHeight &&
      spaceAbove > estimatedMenuHeight;

    setPlacement(shouldFlip ? 'top' : 'bottom');
  }, [open, options.length]);

  // ---------------------------------------------------------------------------
  // Reset active option when opening
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (!open) {
      return;
    }

    setActiveIndex(enabledIndices[0] ?? 0);
  }, [open, enabledIndices]);

  // ---------------------------------------------------------------------------
  // Focus menu when opened
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (!open) {
      return;
    }

    requestAnimationFrame(() => {
      menuRef.current?.focus();
    });
  }, [open]);

  // ---------------------------------------------------------------------------
  // Keyboard navigation
  // ---------------------------------------------------------------------------

  const handleMenuKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (!enabledIndices.length) {
        if (event.key === 'Escape' || event.key === 'Tab') {
          event.preventDefault();

          if (event.key === 'Escape') {
            closeMenu();
          } else {
            setOpen(false);
          }
        }

        return;
      }

      const currentPosition = enabledIndices.indexOf(activeIndex);

      switch (event.key) {
        case 'ArrowDown': {
          event.preventDefault();

          const nextPosition =
            currentPosition < 0
              ? 0
              : (currentPosition + 1) % enabledIndices.length;

          setActiveIndex(enabledIndices[nextPosition]);
          break;
        }

        case 'ArrowUp': {
          event.preventDefault();

          const previousPosition =
            currentPosition < 0
              ? enabledIndices.length - 1
              : (currentPosition - 1 + enabledIndices.length) %
                enabledIndices.length;

          setActiveIndex(enabledIndices[previousPosition]);
          break;
        }

        case 'Home': {
          event.preventDefault();
          setActiveIndex(enabledIndices[0]);
          break;
        }

        case 'End': {
          event.preventDefault();
          setActiveIndex(enabledIndices[enabledIndices.length - 1]);
          break;
        }

        case 'Enter':
        case ' ': {
          event.preventDefault();

          const activeOption = options[activeIndex];

          if (activeOption) {
            selectOption(activeOption);
          }

          break;
        }

        case 'Escape': {
          event.preventDefault();
          closeMenu();
          break;
        }

        case 'Tab': {
          setOpen(false);
          break;
        }

        default:
          break;
      }
    },
    [
      activeIndex,
      closeMenu,
      enabledIndices,
      options,
      selectOption,
    ],
  );

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div
      ref={rootRef}
      className={cn('relative inline-flex', className)}
    >
      {/* ---------------------------------------------------------------------
          Button group
      --------------------------------------------------------------------- */}

      <div
        className={cn(
          'inline-flex',
          disabled && 'pointer-events-none',
        )}
      >
        {/* -------------------------------------------------------------------
            Primary action
        ------------------------------------------------------------------- */}

        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          className={cn(
            'relative inline-flex items-center justify-center',
            'select-none font-normal leading-5 whitespace-nowrap max-w-[calc(100vw-82px)]',
            sizeStyles.primary,
            VARIANT_STYLES[variant],
          )}
          {...props}
        >
          <span className="min-w-0 truncate">{label}</span>
        </button>

        {/* -------------------------------------------------------------------
            Divider
        ------------------------------------------------------------------- */}

        {/* The two Ore outlines overlap by one unit (-ml-[2px]) into a single divider. */}

        {/* -------------------------------------------------------------------
            Dropdown trigger
        ------------------------------------------------------------------- */}

        <button
          ref={chevronRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`More ${label} options`}
          disabled={disabled}
          onClick={() => setOpen((previous) => !previous)}
          className={cn(
            'relative inline-flex items-center justify-center shrink-0 p-0 -ml-[2px]',
            'select-none',
            open && 'mc-button-highlighted',
            sizeStyles.chevron,
            VARIANT_STYLES[variant],
          )}
        >
          {/* pixel art is never rotated: swap the arrow instead */}
          <span
            aria-hidden="true"
            className="flex size-6 items-center justify-center"
          >
            {open ? <ChevronUp className="size-6" /> : <ChevronDown className="size-6" />}
          </span>
        </button>
      </div>

      {/* -----------------------------------------------------------------------
          Dropdown menu
      ----------------------------------------------------------------------- */}

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            role="menu"
            aria-label={`${label} options`}
            tabIndex={-1}
            onKeyDown={handleMenuKeyDown}
            initial={{
              opacity: 0,
              y: placement === 'bottom' ? -4 : 4,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              transition: reduceMotion
                ? { duration: 0 }
                : { duration: 0.12 },
            }}
            transition={menuTransition}
            className={cn(
              // Ore menu popup: 1-unit outline around mc-menu-row rows stacked
              // with no gap (neighbouring rows overlap one unit by themselves)
              'mc-popup-frame absolute right-0 z-30 flex flex-col p-0 shadow-[4px_4px_0_0_rgb(0_0_0/0.5)]',
              'min-w-56 max-w-[min(20rem,90vw)]',
              'outline-none',
              'origin-top-right',
              placement === 'bottom'
                ? 'top-[calc(100%+8px)]'
                : 'bottom-[calc(100%+8px)]',
            )}
          >
            {options.map((option, index) => {
              const isActive =
                index === activeIndex && !option.disabled;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="menuitem"
                  disabled={option.disabled}
                  aria-disabled={
                    option.disabled || undefined
                  }
                  onClick={() => selectOption(option)}
                  onMouseEnter={() => {
                    if (!option.disabled) {
                      setActiveIndex(index);
                    }
                  }}
                  // keyboard/hover row = Ore menu-row hover face (#373a39)
                  data-active={isActive || undefined}
                  className={cn(
                    // Ore menu row (52px min from the primitive), 12px/14px padding, 16px icon slot, 12px gap
                    'mc-menu-row flex w-full items-center gap-3 px-[14px] py-[12px]',
                    'text-left leading-5',
                    'select-none',
                    sizeStyles.menuText,
                  )}
                >
                  {option.icon && (
                    <span
                      aria-hidden="true"
                      className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-4"
                    >
                      {option.icon}
                    </span>
                  )}

                  <span className="min-w-0 truncate">
                    {option.label}
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default SplitButton;