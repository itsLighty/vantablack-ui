'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Command, Search } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface ExpandableSearchProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
  className?: string;
}

// Ore UI searchbox: a sunken #313233 textbox (1-unit #1e1e1f frame, 2-unit
// #242425 top shadow, white ring on focus) with a #b1b2b5 leading magnifier,
// 8-unit icon gap and 3u/6u padding.
export const ExpandableSearch: React.FC<ExpandableSearchProps> = ({
  placeholder = 'Search components, props...',
  onSearch,
  className,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleOpen = () => {
    setIsExpanded(true);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleClose = () => {
    setIsExpanded(false);
    setValue('');
    onSearch?.('');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    onSearch?.(e.target.value);
  };

  return (
    <div className={cn('relative inline-flex max-w-full items-center', className)}>
      <motion.div
        animate={{ width: isExpanded ? 380 : 300 }}
        transition={motionTransitions.springSnappy}
        className="mc-field flex h-[52px] max-w-full cursor-text items-center gap-4 px-[12px] text-mc-300"
        onClick={handleOpen}
      >
        <Search className="size-6 shrink-0" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleChange}
          onFocus={() => setIsExpanded(true)}
          onBlur={() => !value && setIsExpanded(false)}
          placeholder={isExpanded ? placeholder : 'Quick search...'}
          className="h-full w-full min-w-0 bg-transparent text-base leading-5 text-[#ffffff] caret-[#ffffff] placeholder:text-mc-300 focus:outline-none"
        />
        <AnimatePresence>
          {value ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleClose();
              }}
              aria-label="Clear search"
              className="-mr-[6px] flex size-11 shrink-0 cursor-pointer items-center justify-center text-mc-300 hover:bg-[rgb(255_255_255/0.14)] hover:text-mc-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-white"
            >
              <X className="size-6" />
            </button>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="hidden shrink-0 select-none items-center gap-[2px] sm:flex"
              aria-hidden="true"
            >
              {/* Ore tag (dark-gray): keyboard hint */}
              <span className="mc-tag mc-tag-dark text-base">
                <Command className="size-4" />
                <span>K</span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
