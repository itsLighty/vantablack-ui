'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, ChevronDown, ChevronUp, User, Clock } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';
import { OreSpinner } from '../../lib/mc';

export interface LedgerEntry {
  id: string;
  timestamp: Date | string;
  action: string;
  description: string;
  author?: string;
  details?: {
    diff?: string;
    preview?: string;
    metadata?: Record<string, any>;
  };
  restorable?: boolean;
}

export interface RecoveryLedgerProps {
  /** Array of chronological version history or state recovery entries. */
  entries: LedgerEntry[];
  /** Currently active / restored state entry ID. */
  currentEntryId?: string;
  /** Revert / restore callback. */
  onRestore?: (id: string) => Promise<void> | void;
  /** Entry selection handler. */
  onSelect?: (id: string) => void;
  /** Visual presentation mode. Default is 'timeline'. */
  variant?: 'timeline' | 'compact';
  /** Custom CSS class names. */
  className?: string;
}

export const RecoveryLedger: React.FC<RecoveryLedgerProps> = ({
  entries,
  currentEntryId,
  onRestore,
  onSelect,
  variant = 'timeline',
  className,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
    if (onSelect) onSelect(id);
  };

  const handleRestore = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onRestore || restoringId) return;
    setRestoringId(id);
    try {
      await onRestore(id);
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <div className={cn('mc-popup-frame w-full overflow-hidden', className)}>
      {/* Ore popup header strip: title centred left of the count badge (mc-popup-badge);
          below sm the badge shows just the count (full text stays accessible) so
          the header keeps one 47px row */}
      <div className="mc-popup-header flex min-h-[47px] min-w-0 items-center gap-[8px] px-[14px] py-[6px]">
        <Clock className="size-6 shrink-0 text-mc-50" aria-hidden="true" />
        <h3 className="min-w-0 flex-[1_0_0] break-words text-center text-base font-normal leading-5 text-mc-50">Recovery Ledger</h3>
        <span className="inline-flex shrink-0 items-center gap-[8px]">
          <span className="mc-popup-badge shrink-0 text-base">
            <span aria-hidden="true" className="sm:hidden">{entries.length}</span>
            <span className="max-sm:sr-only">
              {entries.length} {entries.length === 1 ? 'snapshot' : 'snapshots'}
            </span>
          </span>
        </span>
      </div>

      {/* Ledger List */}
      <div className="relative space-y-2 p-4">
        {variant === 'timeline' && (
          <div className="pointer-events-none absolute bottom-8 left-[39px] top-8 w-[2px] bg-mc-600" />
        )}

        {entries.map((entry, idx) => {
          const isCurrent = entry.id === currentEntryId;
          const isExpanded = expandedId === entry.id;
          const isRestoring = restoringId === entry.id;
          const isRestorable = entry.restorable !== false;

          const dateStr =
            typeof entry.timestamp === 'string'
              ? entry.timestamp
              : entry.timestamp.toLocaleString();

          return (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={cn('relative', variant === 'timeline' && 'pl-10')}
            >
              {/* Timeline marker: 6-unit Ore block, gold when it is the head */}
              {variant === 'timeline' && (
                <div
                  className={cn(
                    'absolute left-[18px] top-[16px] size-3 border-2 border-mc-900',
                    isCurrent ? 'bg-[#e1be7b]' : 'bg-mc-800'
                  )}
                  aria-hidden="true"
                />
              )}

              {/* Entry row: Ore list row; expanded = list selection */}
              <div
                role="button"
                tabIndex={0}
                aria-expanded={isExpanded}
                onClick={() => toggleExpand(entry.id)}
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleExpand(entry.id);
                  }
                }}
                className={cn(
                  'cursor-pointer px-3 py-3 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50',
                  isExpanded ? 'mc-selected' : 'hover:bg-mc-700/60'
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 basis-[240px]">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-base font-normal leading-5 text-mc-50">{entry.action}</span>
                      {isCurrent && (
                        <span className="mc-tag mc-tag-gold text-base">Current</span>
                      )}
                    </div>
                    <p className="mt-1 text-base leading-5 text-mc-300">
                      {entry.description}
                    </p>

                    {/* Metadata Footer */}
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-base leading-5 text-mc-400">
                      <span>{dateStr}</span>
                      {entry.author && (
                        <span className="flex items-center gap-2">
                          <User className="size-6 shrink-0" aria-hidden="true" />
                          {entry.author}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions (Restore & Expand) */}
                  <div className="flex items-center gap-2 shrink-0 ml-auto">
                    {!isCurrent && isRestorable && onRestore && (
                      <button
                        type="button"
                        disabled={Boolean(restoringId)}
                        onClick={(e) => handleRestore(entry.id, e)}
                        className="mc-button flex h-11 min-w-28 items-center justify-center gap-2 whitespace-nowrap px-3 text-base"
                        aria-label={`Restore version ${entry.id}`}
                      >
                        {isRestoring ? <OreSpinner cell={2} /> : <RotateCcw className="size-6" aria-hidden="true" />}
                        <span>{isRestoring ? 'Reverting' : 'Revert'}</span>
                      </button>
                    )}

                    <div className="flex size-11 items-center justify-center text-mc-300" aria-hidden="true">
                      {/* Pixel art never rotates: swap the arrow glyph instead */}
                      {isExpanded ? <ChevronUp className="size-6" /> : <ChevronDown className="size-6" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Diff / Details Panel */}
                <AnimatePresence>
                  {isExpanded && entry.details && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={motionTransitions.springSmooth}
                      className="overflow-hidden"
                    >
                      <div className="pt-3">
                        {entry.details.diff && (
                          <div className="mc-field overflow-x-auto px-3 py-[6px] text-base">
                            <pre className="font-[inherit] leading-5">
                              {entry.details.diff.split(/\r?\n/).map((line, i) => (
                                <div
                                  key={i}
                                  className={cn(
                                    line.startsWith('+')
                                      ? 'text-mc-green'
                                      : line.startsWith('-')
                                      ? 'text-mc-red'
                                      : 'text-[#fbf9de]'
                                  )}
                                >
                                  {line}
                                </div>
                              ))}
                            </pre>
                          </div>
                        )}
                        {entry.details.preview && (
                          <p className="text-base text-mc-300 mt-2">
                            {entry.details.preview}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
