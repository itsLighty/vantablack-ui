'use client';

import React, { useState, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Clock, AlertCircle, GitCommit, Copy, CheckCheck, ChevronDown, ChevronUp, UserRound } from 'lucide-react';
import { cn, copyToClipboard } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';
import { OreSpinner } from '../../lib/mc';

export type TimelineStatus = 'completed' | 'in-progress' | 'pending' | 'failed';

export interface TimelineMetric {
  label: string;
  value: string;
}

export interface TimelineItem {
  id: string;
  title: string;
  timestamp: string;
  status: TimelineStatus;
  description?: string;
  tag?: string;
  commitHash?: string;
  metrics?: TimelineMetric[];
  author?: {
    name: string;
    role?: string;
  };
}

export interface InteractiveTimelineProps extends React.HTMLAttributes<HTMLDivElement> {
  items: TimelineItem[];
  defaultSelectedId?: string;
  onItemSelect?: (item: TimelineItem) => void;
  className?: string;
  collapsible?: boolean;
}

/** Ore tag primitive (stone face by default). */
const tagBase = 'mc-tag shrink-0';

export const InteractiveTimeline: React.FC<InteractiveTimelineProps> = ({
  items = [],
  defaultSelectedId,
  onItemSelect,
  className,
  collapsible = true,
  ...props
}) => {
  const [selectedId, setSelectedId] = useState<string | undefined>(
    defaultSelectedId || items[0]?.id
  );
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    new Set(defaultSelectedId ? [defaultSelectedId] : items.length > 0 ? [items[0].id] : [])
  );
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const listId = useId();

  const handleToggleExpand = (item: TimelineItem) => {
    setSelectedId(item.id);
    onItemSelect?.(item);

    if (!collapsible) return;

    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(item.id)) {
        next.delete(item.id);
      } else {
        next.add(item.id);
      }
      return next;
    });
  };

  const handleCopyHash = (e: React.MouseEvent, hash: string) => {
    e.stopPropagation();
    copyToClipboard(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  // Status nodes: Ore tiles. Completed = Ore green face + pixel check;
  // in-progress = the Ore 7×7 spinner; failed / pending = pixel glyphs.
  const getStatusIcon = (status: TimelineStatus) => {
    switch (status) {
      case 'completed':
        return <Check className="size-6 text-mc-50" />;
      case 'in-progress':
        return <OreSpinner cell={4} label="In progress" className="text-mc-yellow" />;
      case 'failed':
        return <AlertCircle className="size-6 text-mc-red" />;
      case 'pending':
      default:
        return <Clock className="size-6 text-mc-300" />;
    }
  };

  // Status shown as an Ore tag: green / gold / red / stone.
  const getStatusBadgeStyle = (status: TimelineStatus) => {
    switch (status) {
      case 'completed':
        return 'mc-tag-green';
      case 'in-progress':
        return 'mc-tag-gold';
      case 'failed':
        return 'mc-tag-red';
      case 'pending':
      default:
        return '';
    }
  };

  // Node tile faces (Ore selectable tile; completed = Ore green).
  const nodeStyle = (status: TimelineStatus): React.CSSProperties =>
    status === 'completed'
      ? ({ '--ore-v-bg': '#387e24', '--ore-v-bg-h': '#275b1a', '--ore-v-st': '#50913d', '--ore-v-st-h': '#6b935f', '--ore-v-sh': '#1d4d13' } as React.CSSProperties)
      : status === 'failed'
        ? ({ '--ore-v-bg': '#c93636', '--ore-v-bg-h': '#c02d2d', '--ore-v-st': '#d04a4b', '--ore-v-st-h': '#d98180', '--ore-v-sh': '#ad1d1d' } as React.CSSProperties)
        : {};

  const statusLabel: Record<TimelineStatus, string> = {
    completed: 'Completed',
    'in-progress': 'In progress',
    pending: 'Pending',
    failed: 'Failed',
  };

  // Calculate completed count for progress line indicator
  const completedIndex = items.reduce((acc, curr, idx) => {
    return curr.status === 'completed' || curr.status === 'in-progress' ? idx : acc;
  }, -1);

  const progressPercent =
    items.length > 1 && completedIndex >= 0
      ? (completedIndex / (items.length - 1)) * 100
      : 0;

  return (
    <div
      role="region"
      aria-label="Interactive timeline"
      className={cn('mc-popup w-full p-0 text-mc-50 sm:p-2', className)}
      {...props}
    >
      <div className="relative">
        {/* Track: 2-unit sunken rail centred under the 52px node tiles */}
        <div className="absolute left-[20px] top-[22px] bottom-[22px] w-1 bg-[#1e1e1f] sm:left-[24px] sm:top-[26px] sm:bottom-[26px]" />

        {/* Progress: flat Ore-green fill growing down the rail */}
        <motion.div
          className="absolute left-[20px] top-[22px] w-1 origin-top bg-[#387e24] sm:left-[24px] sm:top-[26px]"
          initial={{ height: 0 }}
          animate={{ height: `${progressPercent}%` }}
          transition={motionTransitions.springGentle}
        />

        {/* Timeline Items List */}
        <div className="relative space-y-3" role="list">
          {items.map((item) => {
            const isExpanded = expandedIds.has(item.id);
            const isSelected = selectedId === item.id;
            const itemId = `${listId}-item-${item.id}`;

            return (
              <div
                key={item.id}
                role="listitem"
                className="group relative flex items-start gap-2 sm:gap-4"
              >
                {/* Status node: an Ore tile holding the status glyph. The
                    selection is shown on the entry row; white = focus only. */}
                <button
                  type="button"
                  onClick={() => handleToggleExpand(item)}
                  aria-expanded={isExpanded}
                  aria-controls={itemId}
                  style={nodeStyle(item.status)}
                  className={cn(
                    'mc-button relative z-10 flex size-11 shrink-0 cursor-pointer items-center justify-center p-0 sm:size-[52px]'
                  )}
                  title={`${item.title} - ${item.status}`}
                >
                  {getStatusIcon(item.status)}
                </button>

                {/* Entry: list row; the selected one is the Ore navbar
                    selection (#48494a, #2b2c2c top / #5a5b5c bottom rule) */}
                <div
                  onClick={() => handleToggleExpand(item)}
                  className={cn(
                    'min-w-0 flex-1 cursor-pointer overflow-hidden px-3 py-3 sm:px-4',
                    isSelected ? 'mc-selected' : 'hover:bg-[#424444]'
                  )}
                >
                  {/* Item Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 text-base leading-5">
                      <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-2">
                        <span className="mr-1 min-w-0 text-mc-50">{item.title}</span>
                        {item.tag && <span className={cn(tagBase, 'mc-tag-dark')}>{item.tag}</span>}
                        <span className={cn(tagBase, getStatusBadgeStyle(item.status))}>{statusLabel[item.status] ?? item.status}</span>
                      </div>

                      <span className="block text-mc-300">{item.timestamp}</span>
                    </div>

                    <div className="flex shrink-0 items-center">
                      {collapsible && (
                        <motion.div
                          key={isExpanded ? 'up' : 'down'}
                          initial={{ opacity: 0, y: isExpanded ? 2 : -2 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2 }}
                          className="flex size-6 items-center justify-center text-mc-300 group-hover:text-mc-50"
                        >
                          {isExpanded ? <ChevronUp className="size-6" /> : <ChevronDown className="size-6" />}
                        </motion.div>
                      )}
                    </div>
                  </div>

                  {/* Expandable Detail Section */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        id={itemId}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={motionTransitions.springGentle}
                        className="overflow-hidden"
                      >
                        <div className="mc-separator-top mt-3 w-full" />
                        <div className="mt-3 space-y-4 text-base leading-5">
                          {item.description && <p className="text-mc-300">{item.description}</p>}

                          {/* Metrics: sunken #313233 Ore tiles */}
                          {item.metrics && item.metrics.length > 0 && (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                              {item.metrics.map((m, i) => (
                                <div key={i} className="mc-slot min-w-0 px-3 pb-2 pt-3">
                                  <span className="block truncate text-mc-300">{m.label}</span>
                                  <span className="mt-1 block truncate text-mc-50">{m.value}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Footer Meta: Commit + Author */}
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            {item.author && (
                              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                                <UserRound className="size-6 shrink-0 text-mc-300" />
                                <span className="text-mc-50">{item.author.name}</span>
                                {item.author.role && <span className="text-mc-300">· {item.author.role}</span>}
                              </div>
                            )}

                            {item.commitHash && (
                              <button
                                type="button"
                                onClick={(e) => handleCopyHash(e, item.commitHash!)}
                                className="mc-button inline-flex h-11 items-center gap-2 whitespace-nowrap px-[10px] text-base leading-5"
                                title="Copy commit hash"
                              >
                                <GitCommit className="size-6" />
                                <span>{item.commitHash.slice(0, 7)}</span>
                                {copiedHash === item.commitHash ? (
                                  <CheckCheck className="size-6 text-mc-green" aria-label="Copied" />
                                ) : (
                                  <Copy className="size-6" />
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
