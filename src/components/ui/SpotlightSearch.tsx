'use client';

import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';
import { GITHUB_URL } from '../../lib/constants';
import { CATALOG_INDEX } from '../registry/catalog-index';
import { hasOpenModal, isFocusClaimed, restoreOpenerFocus, useModalLayer } from '../../lib/modal-stack';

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
  const overlayRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const listboxId = `spotlight-listbox-${uniqueId}`;
  const titleId = `spotlight-title-${uniqueId}`;
  const optionId = (index: number) => `spotlight-option-${uniqueId}-${index}`;

  // On close (or unmount) focus returns to the control that had it before the
  // search opened. Declared before the modal layer so the opener is captured
  // before the background turns inert; the focus move waits a microtask, until
  // the layer below has lifted that inert. When the close comes from a result
  // that navigated, the navigation has claimed focus for the new page and the
  // opener stands down (restoreOpenerFocus).
  // The opener is the first focused element outside the overlay; an effect
  // re-run (React StrictMode) must not mistake the already-focused input for
  // it, and a cleanup immediately followed by a re-run is not a real close.
  const openerRef = useRef<HTMLElement | null>(null);
  const openRunRef = useRef(0);
  useLayoutEffect(() => {
    if (!isOpen) {
      openerRef.current = null;
      return;
    }
    const current = document.activeElement as HTMLElement | null;
    if (current && current !== document.body && !overlayRef.current?.contains(current)) openerRef.current = current;
    const previous = openerRef.current;
    const run = ++openRunRef.current;
    return () => {
      const active = document.activeElement;
      const focusWasInside = !active || active === document.body || Boolean(overlayRef.current?.contains(active));
      if (!focusWasInside || !previous || isFocusClaimed()) return;
      queueMicrotask(() => {
        if (openRunRef.current !== run) return; // re-opened (StrictMode re-run), not closed
        restoreOpenerFocus(previous);
      });
    };
  }, [isOpen]);

  // Modal on the shared stack (src/lib/modal-stack.ts): while it is the top
  // dialog, everything outside the overlay is inert (each sibling of the
  // overlay and of its ancestors), so covered controls can neither take focus
  // nor be read, and only the top dialog answers Escape. While it animates
  // out after closing, the overlay itself is inert and no longer a dialog.
  const isTopLayer = useModalLayer(overlayRef, isOpen, true, true);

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
        // Another dialog is open: the shortcut stands down until it closes.
        if (!isOpen && hasOpenModal()) return;
        if (isOpen) {
          handleClose();
        } else {
          handleOpen();
        }
      }
      if (e.key === 'Escape' && isOpen && isTopLayer()) {
        e.preventDefault();
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enableGlobalShortcut, isOpen, handleClose, handleOpen, isTopLayer]);


  // Auto-focus the input in the commit that opens the dialog, so an immediate
  // Tab or Shift+Tab starts inside it. The delayed pass is only a fallback for
  // a late mount and never pulls focus back once it is inside the dialog.
  useLayoutEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      inputRef.current?.focus();
      const timer = setTimeout(() => {
        const dialog = inputRef.current?.closest('[role=dialog]');
        if (!dialog || !dialog.contains(document.activeElement)) inputRef.current?.focus();
      }, 30);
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

  // Keep the active option visible inside the scrolling list.
  useEffect(() => {
    if (!isOpen) return;
    document.getElementById(`spotlight-option-${uniqueId}-${selectedIndex}`)?.scrollIntoView?.({ block: 'nearest' });
  }, [isOpen, selectedIndex, filteredItems, uniqueId]);

  // Dialog-level keys: Escape closes from any control inside (the input or
  // Close), and Tab / Shift+Tab cycle within the dialog.
  const handleDialogKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isTopLayer()) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      handleClose();
      return;
    }
    const dialog = dialogRef.current;
    if (e.key !== 'Tab' || !dialog) return;
    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>('input:not([disabled]), button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !dialog.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !dialog.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  };

  const resultCount = filteredItems.length;
  const statusMessage =
    resultCount === 0
      ? `No results found for "${query}"`
      : `${resultCount} ${resultCount === 1 ? 'result' : 'results'}${query.trim() ? ` for "${query}"` : ''}`;

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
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
        <div ref={overlayRef} className="fixed inset-0 z-50 flex items-start justify-center pt-[clamp(1rem,10dvh,4rem)] sm:pt-[clamp(1rem,10dvh,6rem)] px-4 select-none">
          {/* Calm backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={handleClose}
            aria-hidden="true"
            className="fixed inset-0 bg-mc-950/50"
          />

          {/* Ore popup: header strip + searchbox + list */}
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onKeyDown={handleDialogKeyDown}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={motionTransitions.springSnappy}
            className={cn(
              // Capped to the viewport left under the top margin (1rem below),
              // so on short screens the result list scrolls inside instead of
              // running offscreen (1.4.10).
              'mc-popup-frame relative z-10 flex w-full max-w-lg flex-col overflow-y-auto shadow-[4px_4px_0_0_rgb(0_0_0/0.5)]',
              'max-h-[calc(100dvh_-_clamp(1rem,10dvh,4rem)_-_1rem)] sm:max-h-[calc(100dvh_-_clamp(1rem,10dvh,6rem)_-_1rem)]',
              className
            )}
          >
            <div className="mc-popup-header flex min-h-[47px] shrink-0 items-center gap-[8px] px-[14px] py-[6px]">
              <span id={titleId} className="min-w-0 flex-[1_0_0] truncate text-center text-base leading-5 text-mc-50">Search</span>
              <span className="inline-flex shrink-0 items-center gap-[8px]">
                <button type="button" onClick={handleClose} aria-label="Close search" aria-keyshortcuts="Escape" className="mc-cross-button" />
              </span>
            </div>

            <div className="mc-popup-body flex min-h-0 flex-1 flex-col gap-4">
              {/* Ore searchbox */}
              <div className="mc-field flex h-[46px] min-w-0 items-center gap-3 px-3">
                <svg viewBox="0 0 8 8" width={16} height={16} fill="currentColor" aria-hidden className="shrink-0 text-mc-300">
                  <path d="M1 0h3v1H1zM0 1h1v3H0zM4 1h1v3H4zM1 4h3v1H1zM4 5h1v1H4zM5 6h1v1H5zM6 7h1v1H6z" />
                </svg>
                <input
                  ref={inputRef}
                  role="combobox"
                  aria-expanded={resultCount > 0}
                  aria-controls={listboxId}
                  aria-autocomplete="list"
                  aria-activedescendant={resultCount > 0 ? optionId(selectedIndex) : undefined}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder={placeholder}
                  className="min-w-0 flex-1 bg-transparent text-base leading-5 text-[#fbf9de] placeholder:text-mc-300 outline-none"
                  aria-label="Search"
                />
              </div>

              {/* Result count / empty result, announced politely; mounted for as long as the dialog is */}
              <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
                {statusMessage}
              </div>

              {/* Results */}
              <div className="mc-list max-h-[340px] min-h-[52px] shrink overflow-y-auto shadow-[0_0_0_2px_#120c10] m-[2px] p-1">
                <div id={listboxId} role="listbox" aria-label="Search results" hidden={resultCount === 0}>
                  {filteredItems.map((item, index) => {
                    const isSelected = index === selectedIndex;

                    return (
                      <div
                        key={item.id}
                        id={optionId(index)}
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          item.action?.();
                          onSelect?.(item);
                          handleClose();
                        }}
                        onMouseEnter={() => setSelectedIndex(index)}
                        className="relative flex min-h-10 cursor-pointer flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2 text-base leading-5 text-mc-50"
                      >
                        {/* Spring list-selection highlight: the plum face plus a
                            2px inset ivory outline, so the active row is not
                            marked by the face colour alone */}
                        {isSelected && (
                          <motion.div
                            layoutId={`spotlight-active-${uniqueId}`}
                            transition={motionTransitions.springGentle}
                            className="mc-selected absolute inset-0 z-0 outline-2 outline-solid -outline-offset-2 outline-mc-50"
                          />
                        )}

                        {/* Long names wrap (1.4.10): the row wraps first, putting
                            the category under the name, then the name breaks
                            between words, and only mid-word as a last resort. */}
                        <span className="relative z-10 min-w-0 [overflow-wrap:anywhere]">{item.title}</span>
                        <span className="relative z-10 shrink-0 text-mc-400">{item.category}</span>
                      </div>
                    );
                  })}
                </div>
                {resultCount === 0 && (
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
