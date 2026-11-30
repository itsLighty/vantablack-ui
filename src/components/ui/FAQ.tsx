'use client';

import React, { useState, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Plus, Minus, HelpCircle, Search } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

/** Ore tag (dark-gray) for item badges. */
const tagClass = 'mc-tag shrink-0';

export interface FAQItem {
  id: string;
  question: string;
  answer: React.ReactNode;
  category?: string;
  badge?: string;
  icon?: React.ReactNode;
}

export interface FAQProps {
  /** List of FAQ items */
  items: FAQItem[];
  /** Allow multiple items to be expanded simultaneously */
  allowMultiple?: boolean;
  /** Initial open item IDs (uncontrolled) */
  defaultOpen?: string[] | string;
  /** Explicit open item IDs (controlled) */
  openIds?: string[];
  /** Callback fired when open items change */
  onOpenChange?: (ids: string[]) => void;
  /** Visual indicator icon style: chevron or plus-minus */
  iconStyle?: 'chevron' | 'plus-minus' | 'custom';
  /** Custom open/closed icon renderer */
  renderIcon?: (isOpen: boolean) => React.ReactNode;
  /** Enable search filter bar */
  searchable?: boolean;
  /** Placeholder text for search bar */
  searchPlaceholder?: string;
  /** Enable category filter tabs */
  showCategories?: boolean;
  /** Card visual layout presentation: single card container or separated individual cards */
  variant?: 'unified' | 'separated';
  /** Additional container styling */
  className?: string;
}

export const FAQ: React.FC<FAQProps> = ({
  items = [],
  allowMultiple = false,
  defaultOpen,
  openIds: controlledOpenIds,
  onOpenChange,
  iconStyle = 'chevron',
  renderIcon,
  searchable = false,
  searchPlaceholder = 'Search questions...',
  showCategories = false,
  variant = 'unified',
  className,
}) => {
  const defaultInitial = defaultOpen
    ? Array.isArray(defaultOpen)
      ? defaultOpen
      : [defaultOpen]
    : [];

  const [internalOpenIds, setInternalOpenIds] = useState<string[]>(defaultInitial);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const baseId = useId();

  const isControlled = controlledOpenIds !== undefined;
  const activeOpenIds = isControlled ? controlledOpenIds : internalOpenIds;

  // Extract unique categories if requested
  const categories = React.useMemo(() => {
    if (!showCategories) return [];
    const cats = new Set<string>();
    items.forEach((item) => {
      if (item.category) cats.add(item.category);
    });
    return cats.size > 0 ? ['All', ...Array.from(cats)] : [];
  }, [items, showCategories]);

  // Filter items based on search and category
  const filteredItems = React.useMemo(() => {
    return items.filter((item) => {
      const matchCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchSearch =
        !searchQuery.trim() ||
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (typeof item.answer === 'string' &&
          item.answer.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCategory && matchSearch;
    });
  }, [items, selectedCategory, searchQuery]);

  const toggleItem = (id: string) => {
    let nextIds: string[];
    if (allowMultiple) {
      nextIds = activeOpenIds.includes(id)
        ? activeOpenIds.filter((item) => item !== id)
        : [...activeOpenIds, id];
    } else {
      nextIds = activeOpenIds.includes(id) ? [] : [id];
    }

    if (!isControlled) {
      setInternalOpenIds(nextIds);
    }
    if (onOpenChange) {
      onOpenChange(nextIds);
    }
  };

  const renderItemIndicator = (isOpen: boolean) => {
    if (renderIcon) {
      return renderIcon(isOpen);
    }

    if (iconStyle === 'plus-minus') {
      return (
        <motion.div
          key={isOpen ? 'minus' : 'plus'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={motionTransitions.springSnappy}
          className="flex size-6 shrink-0 items-center justify-center text-mc-300 group-hover:text-mc-50"
        >
          {isOpen ? <Minus className="size-6" /> : <Plus className="size-6" />}
        </motion.div>
      );
    }

    return (
      // No rotation of pixel art: swap the up/down chevron instead.
      <motion.div
        key={isOpen ? 'up' : 'down'}
        initial={{ opacity: 0, y: isOpen ? 2 : -2 }}
        animate={{ opacity: 1, y: 0 }}
        transition={motionTransitions.springSnappy}
        className="flex size-6 shrink-0 items-center justify-center text-mc-300 group-hover:text-mc-50"
      >
        {isOpen ? <ChevronUp className="size-6" /> : <ChevronDown className="size-6" />}
      </motion.div>
    );
  };

  // Shared row header: question in white, badge as a §b (aqua) tag line.
  const renderHeader = (item: FAQItem, isOpen: boolean, headerId: string, contentId: string, padding: string) => (
    <button
      id={headerId}
      type="button"
      onClick={() => toggleItem(item.id)}
      aria-expanded={isOpen}
      aria-controls={contentId}
      // Expanded = the Ore hover face on the header; white is focus only.
      className={cn(
        'group flex w-full cursor-pointer items-center justify-between gap-4 text-left hover:bg-[#424444] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-white focus-visible:-outline-offset-2',
        isOpen && 'bg-[#424444]',
        padding
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        {item.icon && (
          <span className="flex size-6 shrink-0 items-center justify-center text-mc-300 group-hover:text-mc-50">
            {item.icon}
          </span>
        )}
        <div className="min-w-0">
          <div className="text-base leading-5 text-mc-50">{item.question}</div>
          {item.badge && <span className={cn(tagClass, 'mt-2')}>{item.badge}</span>}
        </div>
      </div>
      {renderItemIndicator(isOpen)}
    </button>
  );

  const renderAnswer = (isOpen: boolean, headerId: string, contentId: string, body: React.ReactNode) => (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          id={contentId}
          role="region"
          aria-labelledby={headerId}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={motionTransitions.springGentle}
          className="overflow-hidden"
        >
          {body}
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className={cn('mx-auto w-full max-w-3xl space-y-4', className)}>
      {/* Optional Search Bar: text_field well with the game's search sprite */}
      {searchable && (
        <div className="mc-field relative flex h-[52px] items-center gap-4 px-[12px] text-mc-300">
          <Search className="size-6 shrink-0" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-full w-full min-w-0 bg-transparent text-base leading-5 text-[#ffffff] placeholder:text-mc-300 focus:outline-none"
          />
        </div>
      )}

      {/* Optional Category Filter: Ore selectable-button group — joined dark
          buttons whose outlines fuse; the current one is the sunken green face
          with the white indicator bar. */}
      {showCategories && categories.length > 1 && (
        <div className="scrollbar-none flex justify-center overflow-x-auto p-[2px]" role="group" aria-label="Filter by category">
          {categories.map((cat, i) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={selectedCategory === cat}
              className={cn(
                'mc-button mc-selectable shrink-0 cursor-pointer whitespace-nowrap px-3 text-base leading-5 sm:px-5',
                i > 0 && '-ml-[2px]',
                selectedCategory === cat ? 'mc-button-current' : 'mc-button-general'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* FAQ Items List */}
      {filteredItems.length === 0 ? (
        <div className="mc-popup flex flex-col items-center gap-2 p-2 text-center">
          <HelpCircle className="size-6 text-mc-300" />
          <p className="text-base leading-5 text-mc-300">No matching questions found.</p>
        </div>
      ) : variant === 'separated' ? (
        /* Separated: one dark popup card per question */
        <div className="space-y-2">
          {filteredItems.map((item) => {
            const isOpen = activeOpenIds.includes(item.id);
            const contentId = `${baseId}-content-${item.id}`;
            const headerId = `${baseId}-header-${item.id}`;

            return (
              <div key={item.id} className="mc-popup overflow-hidden">
                {renderHeader(item, isOpen, headerId, contentId, 'min-h-[44px] p-2')}
                {renderAnswer(
                  isOpen,
                  headerId,
                  contentId,
                  <div className="px-2 pb-2">
                    <div className="mc-separator-top mb-3 w-full" />
                    <div className="text-base leading-5 text-mc-300 [overflow-wrap:anywhere]">{item.answer}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Unified: an Ore popup holding the list; the open entry's header
           takes the hover face and its answer sits on the popup body. */
        <div className="mc-popup flex flex-col !border-[4px]">
          <div className="flex flex-col gap-[4px]">
            {filteredItems.map((item) => {
              const isOpen = activeOpenIds.includes(item.id);
              const contentId = `${baseId}-content-${item.id}`;
              const headerId = `${baseId}-header-${item.id}`;

              return (
                <div key={item.id}>
                  {renderHeader(item, isOpen, headerId, contentId, 'min-h-[52px] px-4 py-4')}
                  {renderAnswer(
                    isOpen,
                    headerId,
                    contentId,
                    <div className="px-4 pb-4 pt-4 text-base leading-5 text-mc-300 [overflow-wrap:anywhere]">{item.answer}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
