import React from 'react';
import { cn } from '../../lib/utils';
import { OreChevron } from '../../lib/mc';

export interface ComponentPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export const ComponentPagination: React.FC<ComponentPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  className,
}) => {
  // Sliding 2-page numbers window (e.g. [1, 2] -> [2, 3] -> [3, 4] ...)
  const pages = React.useMemo(() => {
    if (totalPages <= 1) return [1];
    if (totalPages === 2) return [1, 2];

    const start = Math.max(1, Math.min(currentPage, totalPages - 1));
    return [start, start + 1];
  }, [currentPage, totalPages]);

  // If there's only 1 page (or none), do not render pagination controls
  if (totalPages <= 1) {
    return null;
  }

  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages;

  return (
    <nav
      role="navigation"
      aria-label="Component pagination"
      className={cn('flex items-center justify-center gap-3 py-4 select-none', className)}
    >
      {/* Previous: Ore pagination arrow (20u × 21u light stone); subtly disabled on the first page */}
      <button
        type="button"
        onClick={() => !isFirstPage && onPageChange(currentPage - 1)}
        data-subtly-disabled={isFirstPage ? 'true' : undefined}
        aria-disabled={isFirstPage || undefined}
        aria-label="Previous page"
        className="mc-button mc-button-general inline-flex h-[42px] w-10 !min-h-0 !min-w-0 shrink-0 items-center justify-center px-0"
      >
        <OreChevron direction="left" />
      </button>

      {/* Sliding 2-page window: OrePagination bar — contiguous 17u cells in one
          1u black frame; the current cell is flat with an 8u × 1u white line. */}
      <ul className="flex items-center bg-black p-[2px]">
        {pages.map((page) => {
          const isActive = page === currentPage;
          return (
            <li key={`page-${page}`} className="flex">
              <button
                type="button"
                onClick={() => onPageChange(page)}
                aria-label={`Page ${page}`}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'relative inline-flex h-[34px] min-w-[34px] items-center justify-center border-solid bg-[#48494a] px-[2px] text-base leading-none text-mc-50',
                  'cursor-pointer outline-none focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white',
                  isActive
                    ? 'border-0'
                    : 'border-2 [border-color:#6d6d6e_#2c2d2e_#2c2d2e_#6d6d6e] hover:bg-[#58595a] active:border-0 active:bg-[#48494a]'
                )}
              >
                <span className="relative z-10">{page}</span>
                {isActive && (
                  <span aria-hidden="true" className="absolute bottom-[2px] left-[calc(50%-8px)] h-[2px] w-4 bg-mc-50" />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {/* Next */}
      <button
        type="button"
        onClick={() => !isLastPage && onPageChange(currentPage + 1)}
        data-subtly-disabled={isLastPage ? 'true' : undefined}
        aria-disabled={isLastPage || undefined}
        aria-label="Next page"
        className="mc-button mc-button-general inline-flex h-[42px] w-10 !min-h-0 !min-w-0 shrink-0 items-center justify-center px-0"
      >
        <OreChevron direction="right" />
      </button>
    </nav>
  );
};
