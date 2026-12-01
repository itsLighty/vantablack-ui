'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';
import { OreSpinner } from '../../lib/mc';

export interface BatchAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  action: (selectedIds: string[]) => Promise<void> | void;
  color?: 'default' | 'danger' | 'success';
}

export interface BatchItem {
  id: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  [key: string]: any;
}

export interface BatchGestureTrayProps {
  /** Array of items available for batch selection. */
  items: BatchItem[];
  /** Array of actions available in the batch tray. */
  actions: BatchAction[];
  /** Controlled array of selected item IDs. */
  selectedIds?: string[];
  /** Selection update callback. */
  onSelectionChange?: (ids: string[]) => void;
  /** Action completion handler. */
  onActionComplete?: (actionId: string) => void;
  /** Custom CSS class names. */
  className?: string;
}

export const BatchGestureTray: React.FC<BatchGestureTrayProps> = ({
  items,
  actions,
  selectedIds: controlledSelectedIds,
  onSelectionChange,
  onActionComplete,
  className,
}) => {
  const [internalSelectedIds, setInternalSelectedIds] = useState<string[]>([]);
  const [loadingActionId, setLoadingActionId] = useState<string | null>(null);

  const selectedIds =
    controlledSelectedIds !== undefined ? controlledSelectedIds : internalSelectedIds;

  const setSelectedIds = useCallback(
    (ids: string[]) => {
      if (onSelectionChange) onSelectionChange(ids);
      else setInternalSelectedIds(ids);
    },
    [onSelectionChange]
  );

  const toggleItem = useCallback(
    (id: string) => {
      if (selectedIds.includes(id)) {
        setSelectedIds(selectedIds.filter((item) => item !== id));
      } else {
        setSelectedIds([...selectedIds, id]);
      }
    },
    [selectedIds, setSelectedIds]
  );

  const handleSelectAll = useCallback(() => {
    if (selectedIds.length === items.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((i) => i.id));
    }
  }, [items, selectedIds, setSelectedIds]);

  const handleClear = useCallback(() => {
    setSelectedIds([]);
  }, [setSelectedIds]);

  const handleExecuteAction = async (act: BatchAction) => {
    if (selectedIds.length === 0 || loadingActionId) return;
    setLoadingActionId(act.id);
    try {
      await act.action(selectedIds);
      if (onActionComplete) onActionComplete(act.id);
      setSelectedIds([]);
    } catch {
      // Error handled gracefully
    } finally {
      setLoadingActionId(null);
    }
  };

  // Keyboard shortcut: Escape to clear selection
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedIds.length > 0) {
        handleClear();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIds.length, handleClear]);

  const allSelected = items.length > 0 && selectedIds.length === items.length;

  const someSelected = selectedIds.length > 0 && !allSelected;
  const actionClass = (color: BatchAction['color']) =>
    color === 'success'
      ? 'mc-button-colored'
      : color === 'danger'
        ? 'mc-button-destructive'
        : undefined;

  return (
    <div className={cn('relative w-full', className)}>
      {/* Ore list: framed list area; rows are list entries with the Ore
          selection (mc-selected: #392a32 face, dark/light rules, no white —
          white is keyboard focus only). */}
      <div className="border-2 border-[#120c10] bg-[#1a1216]">
        <div className="flex flex-col p-2 gap-1" role="group" aria-label="Selectable items list">
          {items.map((item) => {
            const isSelected = selectedIds.includes(item.id);

            return (
              <motion.div
                key={item.id}
                role="checkbox"
                aria-checked={isSelected}
                tabIndex={0}
                onClick={() => toggleItem(item.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleItem(item.id);
                  }
                }}
                className={cn(
                  'group min-h-[64px] px-3 py-2 flex items-center gap-3 cursor-pointer select-none outline-none',
                  isSelected
                    ? 'mc-selected'
                    : 'hover:bg-[#352730] focus-visible:shadow-[inset_0_0_0_2px_#fbf9de]'
                )}
              >
                {/* Ore checkbox; the checked face pops in on top. */}
                <span className="mc-checkbox relative shrink-0" aria-hidden="true">
                  <AnimatePresence initial={false}>
                    {isSelected && (
                      <motion.span
                        className="mc-checkbox mc-checkbox-checked absolute -inset-[2px]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.08 }}
                      />
                    )}
                  </AnimatePresence>
                </span>

                {item.icon && (
                  <span className="size-6 flex items-center justify-center text-[#dcd1bc] shrink-0 [&>svg]:size-6">
                    {item.icon}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-base leading-5 text-mc-50 truncate">{item.title}</p>
                  {item.subtitle && (
                    <p className="text-base leading-5 text-[#dcd1bc] truncate">{item.subtitle}</p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Floating batch action tray: an Ore popup — count + select-all on top,
          the action buttons in the #4d3b45 actions strip. */}
      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div
            role="toolbar"
            aria-label="Batch actions toolbar"
            aria-live="polite"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={motionTransitions.springSnappy}
            className="sticky bottom-4 inset-x-0 mx-auto mt-4 z-40 max-w-lg w-full mc-popup-frame shadow-[4px_4px_0_0_rgb(0_0_0/0.5)]"
          >
            <div className="flex items-center justify-between gap-3 px-3 py-2 min-h-[52px]">
              {/* Select / deselect all: Ore checkbox (indeterminate while partial) */}
              <button
                type="button"
                role="checkbox"
                aria-checked={allSelected ? true : someSelected ? 'mixed' : false}
                onClick={handleSelectAll}
                className="group flex min-h-11 items-center gap-3 px-1 text-base text-mc-50 cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'mc-checkbox',
                    allSelected && 'mc-checkbox-checked',
                    someSelected && 'mc-checkbox-indeterminate'
                  )}
                />
                {/* phones: the 30px count tag needs the room; the label stays for screen readers */}
                <span className="whitespace-nowrap max-[420px]:sr-only">{allSelected ? 'Deselect all' : 'Select all'}</span>
              </button>

              <div className="flex items-center gap-3 min-w-0">
                {/* Count: Ore tag */}
                <span className="mc-tag text-base whitespace-nowrap">
                  {selectedIds.length} selected
                </span>
                <button
                  type="button"
                  onClick={handleClear}
                  className="mc-cross-button"
                  aria-label="Dismiss selection (Esc)"
                  title="Dismiss selection (Esc)"
                />
              </div>
            </div>

            <div className="mc-popup-actions flex flex-wrap items-center gap-2 px-2 py-3">
              {actions.map((act) => {
                const isLoading = loadingActionId === act.id;

                return (
                  <button
                    key={act.id}
                    type="button"
                    disabled={Boolean(loadingActionId)}
                    onClick={() => handleExecuteAction(act)}
                    className={cn(
                      'mc-button h-[52px] min-w-[120px] flex-1 px-[10px] text-base flex items-center justify-center gap-2 whitespace-nowrap',
                      actionClass(act.color)
                    )}
                    data-color={act.color ?? 'default'}
                  >
                    {isLoading ? (
                      <OreSpinner cell={2} label="Loading" />
                    ) : (
                      act.icon && (
                        <span className="size-6 flex items-center justify-center shrink-0 [&>svg]:size-6">
                          {act.icon}
                        </span>
                      )
                    )}
                    <span>{act.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BatchGestureTray;
