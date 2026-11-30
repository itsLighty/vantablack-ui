'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';
import { GITHUB_URL } from '../../lib/constants';
import { CATALOG_INDEX } from '../registry/catalog-index';

export interface SpotlightSearchItem {
  id: string;
  title: string;
  category: 'Components' | 'Documentation' | 'Actions' | 'Navigation' | string;
  description?: string;
  icon?: React.ReactNode;
  shortcut?: string[];
  action?: () => void;
}

export interface SpotlightSearchProps {
  /** Controlled open state */
  open?: boolean;
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Optional close callback */
  onClose?: () => void;
  /** Callback to navigate to a component */
  onSelectComponent?: (id: string) => void;
  /** Callback to navigate to documentation */
  onNavigateDocs?: (topicId?: string) => void;
  /** Searchable items database override */
  items?: SpotlightSearchItem[];
  /** Search input placeholder */
  placeholder?: string;
  /** Recent searches list */
  recentSearches?: string[];
  /** Callback when an item is selected */
  onSelect?: (item: SpotlightSearchItem) => void;
  /** Enable internal global Cmd+K shortcut */
  enableGlobalShortcut?: boolean;
  /** Custom class name */
  className?: string;
}

export const SpotlightSearch: React.FC<SpotlightSearchProps> = ({
  open,
  onOpenChange,
  onClose,
  onSelectComponent,
  onNavigateDocs,
  items: customItems,
  placeholder = 'Search components, guides, documentation...',
  onSelect,
  enableGlobalShortcut = false,
  className,
}) => {
  const uniqueId = React.useId();
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClose = useCallback(() => {
    if (isControlled) {
      onOpenChange?.(false);
      onClose?.();
    } else {
      setInternalOpen(false);
      onOpenChange?.(false);
      onClose?.();
    }
  }, [isControlled, onOpenChange, onClose]);

  const handleOpen = useCallback(() => {
    if (isControlled) {
      onOpenChange?.(true);
    } else {
      setInternalOpen(true);
      onOpenChange?.(true);
    }
    setQuery('');
    setSelectedIndex(0);
  }, [isControlled, onOpenChange]);

  // Global shortcut (only active when enableGlobalShortcut is true and not externally controlled)
  useEffect(() => {
    if (!enableGlobalShortcut) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          handleClose();
        } else {
          handleOpen();
        }
      }
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enableGlobalShortcut, isOpen, handleClose, handleOpen]);

  // Auto-focus input on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Generate comprehensive catalog items if not custom passed
  const items = useMemo<SpotlightSearchItem[]>(() => {
    if (customItems) return customItems;

    const componentEntries: SpotlightSearchItem[] = CATALOG_INDEX.map((comp) => ({
      id: `comp-${comp.id}`,
      title: comp.name,
      category: 'Components',
      action: () => {
        onSelectComponent?.(comp.id);
        handleClose();
      },
    }));

    const docEntries: SpotlightSearchItem[] = [
      {
        id: 'doc-intro',
        title: 'Introduction & Architecture',
        category: 'Documentation',
        action: () => {
          onNavigateDocs?.('introduction');
          handleClose();
        },
      },
      {
        id: 'doc-quickstart',
        title: 'Quick Start & CLI Installation',
        category: 'Documentation',
        action: () => {
          onNavigateDocs?.('quick-start');
          handleClose();
        },
      },
      {
        id: 'doc-architecture',
        title: 'Registry Engine & Sync Automation',
        category: 'Documentation',
        action: () => {
          onNavigateDocs?.('architecture');
          handleClose();
        },
      },
      {
        id: 'doc-collaboration',
        title: 'Contributing & Collaboration Guide',
        category: 'Documentation',
        action: () => {
          onNavigateDocs?.('collaboration');
          handleClose();
        },
      },
    ];

    const actionEntries: SpotlightSearchItem[] = [
      {
        id: 'action-github',
        title: 'View GitHub Repository',
        category: 'Actions',
        action: () => {
          window.open(GITHUB_URL, '_blank', 'noopener,noreferrer');
          handleClose();
        },
      },
    ];

    return [...componentEntries, ...docEntries, ...actionEntries];
  }, [customItems, onSelectComponent, onNavigateDocs, handleClose]);

  const filteredItems = useMemo(() => {
    if (!query.trim()) return items;
    const q = query.toLowerCase();
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
      return;
    }

    if (filteredItems.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const current = filteredItems[selectedIndex];
      if (current) {
        current.action?.();
        onSelect?.(current);
        handleClose();
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 select-none">
          {/* Calm backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/50"
          />

          {/* Ore popup: header strip + searchbox + list */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Spotlight Search"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={motionTransitions.springSnappy}
            className={cn(
              'mc-popup-frame relative z-10 flex w-full max-w-lg flex-col shadow-[4px_4px_0_0_rgb(0_0_0/0.5)]',
              className
            )}
          >
            <div className="mc-popup-header flex min-h-[47px] shrink-0 items-center gap-[8px] px-[14px] py-[6px]">
              <span className="min-w-0 flex-[1_0_0] truncate text-center text-base leading-5 text-mc-50">Search</span>
              <span className="inline-flex shrink-0 items-center gap-[8px]">
                <button type="button" onClick={handleClose} aria-label="Close search (Esc)" className="mc-cross-button" />
              </span>
            </div>

            <div className="mc-popup-body flex flex-col gap-4">
              {/* Ore searchbox */}
              <div className="mc-field flex h-[46px] min-w-0 items-center gap-3 px-3">
                <svg viewBox="0 0 8 8" width={16} height={16} fill="currentColor" aria-hidden className="shrink-0 text-mc-300">
                  <path d="M1 0h3v1H1zM0 1h1v3H0zM4 1h1v3H4zM1 4h3v1H1zM4 5h1v1H4zM5 6h1v1H5zM6 7h1v1H6z" />
                </svg>
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder={placeholder}
                  className="min-w-0 flex-1 bg-transparent text-base leading-5 text-[#ffffff] placeholder:text-mc-300 outline-none"
                  aria-label="Search"
                />
              </div>

              {/* Results */}
              <div className="mc-list max-h-[340px] overflow-y-auto shadow-[0_0_0_2px_#1e1e1f] m-[2px] p-1">
                {filteredItems.length > 0 ? (
                  filteredItems.map((item, index) => {
                    const isSelected = index === selectedIndex;

                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          item.action?.();
                          onSelect?.(item);
                          handleClose();
                        }}
                        onMouseEnter={() => setSelectedIndex(index)}
                        className="relative flex min-h-10 cursor-pointer items-center justify-between gap-3 px-3 py-2 text-base leading-5 text-mc-50"
                      >
                        {/* Spring list-selection highlight */}
                        {isSelected && (
                          <motion.div
                            layoutId={`spotlight-active-${uniqueId}`}
                            transition={motionTransitions.springGentle}
                            className="mc-selected absolute inset-0 z-0"
                          />
                        )}

                        <span className="relative z-10 min-w-0 truncate">{item.title}</span>
                        <span className="relative z-10 shrink-0 text-mc-400">{item.category}</span>
                      </div>
                    );
                  })
                ) : (
                  <div className="px-3 py-10 text-center text-base leading-5 text-mc-300 break-words">
                    No results found for <span className="text-mc-50">"{query}"</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
