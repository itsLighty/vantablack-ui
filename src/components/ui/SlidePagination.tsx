'use client';

import React, { useEffect, useState, useId } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';
import { OreChevron } from '../../lib/mc';

export interface SlidePaginationProps {
  /** Total number of pages */
  pageCount: number;
  /** Currently active page (controlled) */
  page?: number;
  /** Default active page (uncontrolled) */
  defaultPage?: number;
  /** Visible sibling count (pages shown around the current one) */
  siblingCount?: number;
  /** Page change callback */
  onChange?: (page: number) => void;
  /** Show previous / next buttons */
  showControls?: boolean;
  className?: string;
}

/**
 * SlidePagination — Active indicator slides between pages rather than
 * instantly switching. The active background uses framer-motion's shared
 * layoutId so the indicator visibly travels from one item to the next.
 *
 * Items collapse/expand via AnimatePresence so the visible set stays
 * focused on the current page and its siblings.
 */
export const SlidePagination: React.FC<SlidePaginationProps> = ({
  pageCount,
  page: controlledPage,
  defaultPage = 1,
  siblingCount = 1,
  onChange,
  showControls = true,
  className,
}) => {
  const [internalPage, setInternalPage] = useState<number>(
    Math.min(Math.max(1, defaultPage), pageCount)
  );
  const isControlled = controlledPage !== undefined;
  const current = isControlled ? controlledPage : internalPage;
  const layoutId = useId();

  // Phones: 44px Ore controls + pixel cells don't fit 7 cells, so the window
  // collapses to the current page (first … current … last).
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setNarrow(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  const siblings = narrow ? 0 : siblingCount;

  const setCurrent = (next: number) => {
    const clamped = Math.min(Math.max(1, next), pageCount);
    if (!isControlled) setInternalPage(clamped);
    onChange?.(clamped);
  };

  // Build the page range with ellipsis.
  const range = (): (number | '…')[] => {
    const totalNumbers = siblings * 2 + 5; // siblings + first + last + current + 2 ellipsis
    if (pageCount <= totalNumbers) {
      return Array.from({ length: pageCount }, (_, i) => i + 1);
    }

    const left = Math.max(current - siblings, 1);
    const right = Math.min(current + siblings, pageCount);

    const showLeftEllipsis = left > 2;
    const showRightEllipsis = right < pageCount - 1;

    const items: (number | '…')[] = [];

    if (!showLeftEllipsis && showRightEllipsis) {
      const leftRange = Array.from({ length: 3 + siblings * 2 }, (_, i) => i + 1);
      items.push(...leftRange, '…', pageCount);
    } else if (showLeftEllipsis && !showRightEllipsis) {
      const rightRange = Array.from(
        { length: 3 + siblings * 2 },
        (_, i) => pageCount - (3 + siblings * 2) + i + 1
      );
      items.push(1, '…', ...rightRange);
    } else if (showLeftEllipsis && showRightEllipsis) {
      items.push(1, '…', ...Array.from({ length: siblings * 2 + 1 }, (_, i) => left + i), '…', pageCount);
    }

    return items;
  };

  const pages = range();

  // Prev / next are Ore General (stone) buttons, as in OrePagination.
  // OrePagination cell: a 17-unit (34px) square, #392a32 face with a 1-unit
  // bevel (#6e5c66 top/left, #1d1419 bottom/right). Cells sit edge to edge
  // inside one 1-unit #120c10 frame. The current page goes flat and wears the
  // 8×1-unit white line 1 unit above its bottom, which slides between pages.
  const CELL =
    'relative inline-flex h-[34px] min-w-[34px] items-center justify-center border-2 border-solid bg-[#392a32] px-[2px] text-base leading-none text-mc-50 [border-color:#6e5c66_#1d1419_#1d1419_#6e5c66]';

  return (
    <nav
      aria-label="Pagination"
      className={cn('inline-flex max-w-full items-center gap-2 select-none sm:gap-3', className)}
    >
      {showControls && (
        <button
          type="button"
          aria-label="Previous page"
          disabled={current <= 1}
          data-subtly-disabled={current <= 1 ? 'true' : undefined}
          onClick={() => setCurrent(current - 1)}
          className="mc-button mc-button-general inline-flex w-10 h-[42px] !min-h-0 !min-w-0 shrink-0 items-center justify-center"
        >
          <OreChevron direction="left" />
        </button>
      )}

      <ul className="flex min-w-0 items-center overflow-x-auto bg-mc-900 p-[2px] [scrollbar-width:none]">
        {pages.map((p, idx) => {
          if (p === '…') {
            return (
              <li key={`ellipsis-${idx}`} className={cn(CELL, 'cursor-default')} aria-hidden="true">
                ...
              </li>
            );
          }

          const isActive = p === current;
          return (
            <li key={p} className="flex">
              <button
                type="button"
                aria-current={isActive ? 'page' : undefined}
                aria-label={`Page ${p}`}
                onClick={() => setCurrent(p)}
                className={cn(
                  CELL,
                  'cursor-pointer outline-none focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50',
                  isActive ? 'border-0 text-mc-gold' : 'hover:bg-[#4d3b45] active:border-0 active:bg-[#392a32]'
                )}
              >
                <span className="relative z-10">{p}</span>
                {isActive && (
                  <motion.span
                    layoutId={`slide-pagination-indicator-${layoutId}`}
                    aria-hidden="true"
                    className="absolute bottom-[2px] left-[calc(50%-8px)] h-[2px] w-4 bg-[#e1be7b]"
                    transition={motionTransitions.springSnappy}
                  />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {showControls && (
        <button
          type="button"
          aria-label="Next page"
          disabled={current >= pageCount}
          data-subtly-disabled={current >= pageCount ? 'true' : undefined}
          onClick={() => setCurrent(current + 1)}
          className="mc-button mc-button-general inline-flex w-10 h-[42px] !min-h-0 !min-w-0 shrink-0 items-center justify-center"
        >
          <OreChevron direction="right" />
        </button>
      )}
    </nav>
  );
};
