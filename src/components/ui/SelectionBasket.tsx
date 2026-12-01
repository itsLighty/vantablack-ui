'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trash2,
  Share2,
  Download,
  FolderInput,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface SelectionActionItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  variant?: 'default' | 'danger' | 'primary';
  onClick?: () => void;
}

export interface SelectionBasketProps {
  /** Count of selected items */
  selectedCount: number;
  /** Total count of all items (for select all calculation) */
  totalCount?: number;
  /** Position mode: 'fixed' attaches to browser viewport, 'contained' / 'inline' stays within parent container */
  mode?: 'fixed' | 'contained' | 'inline';
  /** Custom actions list */
  actions?: SelectionActionItem[];
  /** Callback to clear all selections */
  onClearSelection?: () => void;
  /** Callback to select all items */
  onSelectAll?: () => void;
  /** Custom class name */
  className?: string;
}

const defaultActions: SelectionActionItem[] = [
  { id: 'export', label: 'Export', icon: <Download className="size-4" /> },
  { id: 'move', label: 'Move to Folder', icon: <FolderInput className="size-4" /> },
  { id: 'share', label: 'Share', icon: <Share2 className="size-4" /> },
  { id: 'delete', label: 'Delete', icon: <Trash2 className="size-4" />, variant: 'danger' },
];

export const SelectionBasket: React.FC<SelectionBasketProps> = ({
  selectedCount,
  totalCount,
  mode = 'fixed',
  actions = defaultActions,
  onClearSelection,
  onSelectAll,
  className,
}) => {
  const isVisible = selectedCount > 0;
  const isAllSelected = totalCount !== undefined && selectedCount === totalCount && totalCount > 0;

  const wrapperClass =
    mode === 'fixed'
      ? 'fixed bottom-6 inset-x-0 mx-auto w-fit z-40 max-w-[95vw]'
      : mode === 'contained'
      ? 'absolute bottom-3 inset-x-0 mx-auto w-fit z-30 max-w-[95%]'
      : 'relative mt-4 mx-auto w-fit z-20';

  return (
    <AnimatePresence>
      {isVisible && (
        <div className={cn('pointer-events-none select-none', wrapperClass)}>
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95, transition: { duration: 0.15 } }}
            transition={motionTransitions.springResponsive}
            className={cn(
              // Ore UI: popup with a header strip (count badge, select-all, seamless
              // close) over an action strip of Ore buttons.
              'mc-popup-frame pointer-events-auto flex max-w-full flex-col overflow-hidden',
              className
            )}
            role="toolbar"
            aria-label="Bulk actions toolbar"
          >
            {/* Header strip: selected count + select-all + close */}
            <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] py-0 pl-[14px] pr-[14px]">
              {/* full count text for assistive tech; the visible badge + label are compact */}
              <span className="sr-only">
                {selectedCount} {selectedCount === 1 ? 'item selected' : 'items selected'}
              </span>
              <span className="mc-popup-badge shrink-0 text-base" aria-hidden="true">
                {selectedCount}
              </span>
              {/* OrePopupHeader: label centred between the badge and the trailing group */}
              <span
                aria-hidden="true"
                className="min-w-0 flex-auto truncate whitespace-nowrap text-center text-base leading-5 text-mc-50"
              >
                <span className="hidden sm:inline">{selectedCount === 1 ? 'item selected' : 'items selected'}</span>
                <span className="sm:hidden">selected</span>
              </span>

              <span className="inline-flex shrink-0 items-center gap-[8px]">
                {/* Select all toggle (Ore seamless button); compact "All" / "None"
                    below sm (4px side padding, 44px tall hit area) */}
                {onSelectAll && totalCount ? (
                  <button
                    type="button"
                    onClick={onSelectAll}
                    aria-label={isAllSelected ? 'Select none' : `Select all ${totalCount} items`}
                    className="h-11 min-w-11 cursor-pointer whitespace-nowrap px-[4px] text-base text-mc-300 outline-none hover:bg-white/15 hover:text-mc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-mc-50 sm:px-3"
                  >
                    {isAllSelected ? (
                      <>
                        <span className="sm:hidden">None</span>
                        <span className="hidden sm:inline">Select none</span>
                      </>
                    ) : (
                      <>
                        <span className="sm:hidden">All</span>
                        <span className="hidden sm:inline">Select all ({totalCount})</span>
                      </>
                    )}
                  </button>
                ) : null}

                {/* Clear selection: seamless Ore close */}
                {onClearSelection && (
                  <button
                    type="button"
                    onClick={onClearSelection}
                    className="mc-cross-button"
                    title="Clear selection"
                    aria-label="Clear selection"
                  />
                )}
              </span>
            </div>

            {/* Action strip (wraps; icon-only on phones) */}
            <div className="mc-popup-actions flex flex-wrap items-center justify-center gap-2 p-2">
              {actions.map((action) => (
                <button
                  key={action.id}
                  type="button"
                  onClick={action.onClick}
                  aria-label={action.label}
                  title={action.label}
                  className={cn(
                    'mc-button inline-flex h-11 min-w-11 items-center justify-center gap-2 whitespace-nowrap px-3 text-base [&_svg]:size-4',
                    action.variant === 'danger' && 'mc-button-destructive',
                    action.variant === 'primary' && 'mc-button-colored'
                  )}
                >
                  {action.icon}
                  <span className="hidden sm:inline">{action.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
