'use client';

import React, { useState, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Clock, AlertCircle, GitCommit, Copy, CheckCheck, ChevronDown, ChevronUp, UserRound } from 'lucide-react';
import { cn, copyToClipboard } from '../../lib/utils';
import { copyMessage, useAnnounce } from '../../lib/use-announce';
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
  const { announce, region } = useAnnounce();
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

  const handleCopyHash = async (e: React.MouseEvent, hash: string) => {
    e.stopPropagation();
    const ok = await copyToClipboard(hash);
    announce(copyMessage(ok, `commit hash ${hash.slice(0, 7)}`));
    if (!ok) return;
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  // Status nodes: Ore tiles. Completed = gold face + dark pixel check;
  // in-progress = the Ore 7×7 spinner; failed / pending = pixel glyphs.
  const getStatusIcon = (status: TimelineStatus) => {
    switch (status) {
      case 'completed':
        return <Check className="size-6 text-mc-on-brand" />;
      case 'in-progress':
        return <OreSpinner cell={4} label="In progress" className="text-mc-blue" />;
      case 'failed':
        return <AlertCircle className="size-6 text-mc-50" />;
      case 'pending':
      default:
        return <Clock className="size-6 text-mc-300" />;
    }
  };

  // Status shown as an Ore tag: green / info blue / red / stone.
  const getStatusBadgeStyle = (status: TimelineStatus) => {
    switch (status) {
      case 'completed':
        return 'mc-tag-green';
      case 'in-progress':
        return 'mc-tag-blue';
      case 'failed':
        return 'mc-tag-red';
      case 'pending':
      default:
        return '';
    }
  };

  // Node tile faces (Ore selectable tile; completed = gold).
  const nodeStyle = (status: TimelineStatus): React.CSSProperties =>
    status === 'completed'
      ? ({ '--ore-v-bg': '#e1be7b', '--ore-v-bg-h': '#ebcd92', '--ore-v-bg-p': '#c9a463', '--ore-v-st': '#c9a463', '--ore-v-st-h': '#d9b677', '--ore-v-lt': 'rgb(255 255 255 / 0.35)', '--ore-v-sh': '#8a6a36' } as React.CSSProperties)
      : status === 'failed'
        ? ({ '--ore-v-bg': '#c93636', '--ore-v-bg-h': '#c02d2d', '--ore-v-bg-p': '#ad1d1d', '--ore-v-st': '#d04a4b', '--ore-v-st-h': '#d98180', '--ore-v-sh': '#ad1d1d' } as React.CSSProperties)
        : {};

  const statusLabel: Record<TimelineStatus, string> = {
    completed: 'Completed',
    'in-progress': 'In progress',
    pending: 'Pending',
    failed: 'Failed',
  };

  // Progress reaches the last completed / in-progress node: the connector
  // leading into that node (and every one before it) is filled gold.
  const completedIndex = items.reduce((acc, curr, idx) => {
    return curr.status === 'completed' || curr.status === 'in-progress' ? idx : acc;
  }, -1);

  return (
    <div
      role="region"
      aria-label="Interactive timeline"
      className={cn('mc-popup w-full p-0 text-mc-50 sm:p-2', className)}
      {...props}
    >
      {region}
      <div className="relative">
        {/* Timeline Items List */}
        <div className="relative space-y-3" role="list">
          {items.map((item, index) => {
            const isExpanded = expandedIds.has(item.id);
            const isSelected = selectedId === item.id;
            const itemId = `${listId}-item-${item.id}`;
            // A connector runs from this node down to the next one; the last
            // step has no outgoing line.
            const hasConnector = index < items.length - 1;
            const connectorFilled = index < completedIndex;

            return (
              <div
                key={item.id}
                role="listitem"
                className="group relative flex items-start gap-2 sm:gap-4"
              >
                {/* Connector to the next node: a 2-unit sunken rail from this
                    node's centre to the next node's centre (12px row gap +
                    half a node), filled gold once progress has passed it. */}
                {hasConnector && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[20px] top-[22px] -bottom-[34px] w-1 bg-[#120c10] sm:left-[24px] sm:top-[26px] sm:-bottom-[38px]"
                  >
                    <motion.div
                      className="absolute inset-x-0 top-0 bg-[#e1be7b]"
                      initial={{ height: '0%' }}
                      animate={{ height: connectorFilled ? '100%' : '0%' }}
                      transition={{ ...motionTransitions.springGentle, delay: connectorFilled ? index * 0.08 : 0 }}
                    />
                  </div>
                )}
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
                    selection (#392a32, #1d1419 top / #4d3b45 bottom rule) */}
                <div
                  onClick={() => handleToggleExpand(item)}
                  className={cn(
                    'min-w-0 flex-1 cursor-pointer overflow-hidden px-3 py-3 sm:px-4',
                    isSelected ? 'mc-selected' : 'hover:bg-[#392a32]'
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

                          {/* Metrics: sunken #1a1216 Ore tiles */}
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
