'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface IOSSearchBarProps {
  /** Current search input value. */
  value: string;
  /** Text change handler. */
  onChange: (value: string) => void;
  /** Submit handler fired on Enter. */
  onSubmit?: (value: string) => void;
  /** Optional clear handler. */
  onClear?: () => void;
  /** Placeholder text. Default is "Search...". */
  placeholder?: string;
  /** Disables input. */
  disabled?: boolean;
  /** Auto focus on mount. */
  autoFocus?: boolean;
  /** Collapsed default width in pixels or CSS string. Default is '220px'. */
  collapsedWidth?: number | string;
  /** Expanded width in pixels or CSS string. Default is '340px'. */
  expandedWidth?: number | string;
  /** Custom CSS class names. */
  className?: string;
}

/** Ore searchbox glyph: 11×11-unit pixel magnifier (1 unit = 2px), #dcd1bc. */
export const OreSearchGlyph: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 11 11"
    width={22}
    height={22}
    fill="currentColor"
    shapeRendering="crispEdges"
    className={cn('shrink-0', className)}
  >
    <path d="M2 0h3v1H2zM1 1h1v1H1zM5 1h1v1H5zM0 2h1v3H0zM6 2h1v3H6zM1 5h1v1H1zM5 5h1v1H5zM2 6h3v1H2zM6 6h2v1H6zM7 7h2v1H7zM8 8h2v1H8zM9 9h2v2H9z" />
  </svg>
);

export const IOSSearchBar: React.FC<IOSSearchBarProps> = ({
  value,
  onChange,
  onSubmit,
  onClear,
  placeholder = 'Search...',
  disabled = false,
  autoFocus = false,
  collapsedWidth = '220px',
  expandedWidth = '340px',
  className,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = () => {
    onChange('');
    if (onClear) onClear();
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && onSubmit) {
      e.preventDefault();
      onSubmit(value);
    } else if (e.key === 'Escape') {
      inputRef.current?.blur();
    }
  };

  const isExpanded = isFocused || value.length > 0;

  return (
    <motion.div
      animate={{
        width: isExpanded ? expandedWidth : collapsedWidth,
      }}
      transition={motionTransitions.springSmooth}
      className={cn('relative flex items-center max-w-full', className)}
    >
      {/* Ore searchbox (sm): #1a1216 well with #171014 top shadow, 3u/6u
          padding, grey pixel magnifier, white ring on focus. */}
      <div
        className={cn(
          'mc-field relative w-full flex items-center h-[46px] px-3 py-[6px] gap-4',
          disabled && 'cursor-not-allowed'
        )}
      >
        <OreSearchGlyph className={isFocused ? 'text-mc-50' : 'text-mc-300'} />

        <input
          ref={inputRef}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          autoFocus={autoFocus}
          placeholder={placeholder}
          aria-label={placeholder}
          className="min-w-0 w-full bg-transparent text-base leading-5 text-mc-50 caret-mc-50 placeholder:text-mc-300 focus:outline-none focus:ring-0 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:hidden [&::-webkit-search-results-button]:hidden [&::-webkit-search-results-decoration]:hidden disabled:text-mc-disabled disabled:cursor-not-allowed"
        />

        {/* Clear Button */}
        <AnimatePresence>
          {value.length > 0 && (
            <motion.button
              type="button"
              onClick={handleClear}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
              aria-label="Clear search"
              className="size-7 shrink-0 cursor-pointer mc-cross-button focus-visible:outline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50"
            >
            </motion.button>
          )}
        </AnimatePresence>

        {/* Keyboard shortcut indicator when idle */}
        {!isExpanded && value.length === 0 && (
          <kbd className="hidden sm:inline-flex items-center font-sans text-base leading-5 text-mc-400 shrink-0">
            ⌘K
          </kbd>
        )}
      </div>
    </motion.div>
  );
};
