'use client';

import React, { useState, useRef, useEffect, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface SpringSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  description?: string;
}

export interface SpringSelectProps {
  /** Option list */
  options: SpringSelectOption[];
  /** Currently selected value (controlled) */
  value?: string;
  /** Default selected value (uncontrolled) */
  defaultValue?: string;
  /** Placeholder when no value is selected */
  placeholder?: string;
  /** Change handler */
  onChange?: (value: string) => void;
  /** Visible label */
  label?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Error message */
  error?: string;
  /** Custom class name for the root */
  className?: string;
}

/**
 * SpringSelect — The dropdown menu follows the trigger with a tiny spring.
 * On open, the menu slides down with a slight overshoot; the arrow flips
 * (sprites are never rotated) and springs up 1 GUI px. Closing is a smooth ease-back.
 */
export const SpringSelect: React.FC<SpringSelectProps> = ({
  options,
  value,
  defaultValue,
  placeholder = 'Select…',
  onChange,
  label,
  disabled = false,
  error,
  className,
}) => {
  const generatedId = useId();
  const rootId = `spring-select-${generatedId}`;
  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState<string | undefined>(defaultValue);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const isControlled = value !== undefined;
  const current = isControlled ? value : internalValue;
  const currentOption = options.find((o) => o.value === current);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleSelect = (opt: SpringSelectOption, idx: number) => {
    if (opt.disabled) return;
    if (!isControlled) setInternalValue(opt.value);
    onChange?.(opt.value);
    setOpen(false);
    setActiveIndex(idx);
    triggerRef.current?.focus();
  };

  const handleTriggerKey = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => (i < 0 ? options.findIndex((o) => o.value === current) : i));
    }
  };

  const handleListKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(options.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      handleSelect(options[activeIndex], activeIndex);
    }
  };

  return (
    <div ref={rootRef} className={cn('relative w-full', className)} id={rootId}>
      {label && (
        <label
          htmlFor={`${rootId}-trigger`}
          className="block text-base leading-5 text-mc-300 mb-2 select-none"
        >
          {label}
        </label>
      )}

      <button
        ref={triggerRef}
        id={`${rootId}-trigger`}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={handleTriggerKey}
        className={cn(
          // Ore dropdown trigger: General (light stone) button, dark label + 16px pixel chevron
          'mc-button mc-button-general relative w-full h-[52px] px-4 text-base leading-5 whitespace-nowrap text-left flex items-center justify-between gap-2',
          open && 'mc-button-highlighted',
          error && 'outline-2 outline-[#ce2727] outline-offset-0'
        )}
      >
        <span className={cn('truncate', !currentOption && !disabled && 'text-[#58585a]')}>
          {currentOption?.label ?? placeholder}
        </span>

        {/* pixel art is never rotated: the arrow swaps and springs 2px instead */}
        <motion.span
          animate={{ y: open ? -2 : 0 }}
          transition={motionTransitions.springSnappy}
          className="flex size-4 shrink-0"
          aria-hidden
        >
          {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={motionTransitions.springSnappy}
            // Ore menu popup (OreDropdown): #585959 title strip over joined
            // OreMenuButton rows; the whole popup rides the snappy spring.
            className="mc-popup-frame absolute z-50 left-0 right-0 mt-2 flex flex-col shadow-[4px_4px_0_0_rgb(0_0_0/0.5)]"
          >
            <div className="mc-popup-header flex min-h-[47px] shrink-0 items-center gap-[8px] px-[14px] py-[6px]">
              <span className="min-w-0 flex-[1_0_0] truncate text-center text-base leading-5 text-mc-50">{label ?? placeholder}</span>
              <span className="inline-flex shrink-0 items-center gap-[8px]">
                <button
                  type="button"
                  aria-label="Close"
                  className="mc-cross-button"
                  onClick={() => {
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                />
              </span>
            </div>
            <ul
              role="listbox"
              tabIndex={-1}
              aria-label={label ?? placeholder}
              onKeyDown={handleListKey}
              className="flex max-h-72 flex-col overflow-auto outline-none"
            >
              {options.map((opt, idx) => {
                const selected = opt.value === current;
                return (
                  <li
                    key={opt.value}
                    role="option"
                    aria-selected={selected}
                    aria-disabled={opt.disabled}
                    data-active={activeIndex === idx && !opt.disabled ? 'true' : undefined}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelect(opt, idx)}
                    className={cn(
                      // OreMenuButton: 1u gutter + 1u frame, content 8px/10px, min 48px
                      'mc-menu-row relative flex min-h-[52px] items-center justify-between gap-[12px] px-[14px] py-[12px] text-base leading-5',
                      opt.disabled ? 'cursor-not-allowed' : 'cursor-pointer'
                    )}
                  >
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="truncate">{opt.label}</span>
                      {opt.description && <span className="text-mc-300">{opt.description}</span>}
                    </span>
                    {selected && (
                      <svg viewBox="0 0 7 7" width={14} height={14} fill="currentColor" aria-hidden className="shrink-0 text-mc-green">
                        <path d="M6 1h1v1H6zM5 2h1v1H5zM4 3h1v1H4zM3 4h1v1H3zM2 5h1v1H2zM1 4h1v1H1zM0 3h1v1H0z" />
                      </svg>
                    )}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={motionTransitions.springSnappy}
          className="text-base leading-5 text-mc-red mt-2"
          role="alert"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
};
