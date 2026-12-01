'use client';

import React, { useState, createContext, useContext } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Check,
  Timer,
  AlertCircle,
  Pause,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { OreSpinner } from '../../lib/mc';
import { useMotionHold } from '../../lib/motion-hold';

// =============================================================================
// DESIGN SYSTEM CONSTANTS & SPRING TOKENS
// =============================================================================

const SPRING_PHYSICS = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 32,
  mass: 0.6,
};

// =============================================================================
// TYPES & INTERFACES
// =============================================================================

export type ActivityType =
  | 'thinking'
  | 'searching'
  | 'reading'
  | 'writing'
  | 'tool_execution'
  | 'api_request'
  | 'database_query'
  | 'code_execution'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type ActivityStatus = 'pending' | 'running' | 'success' | 'error' | 'cancelled';

export interface AgentActivityItemData {
  id: string;
  type: ActivityType;
  title: string;
  description?: string;
  status: ActivityStatus;
  duration?: string;
  timestamp?: string;
  metadata?: Record<string, any>;
  details?: {
    input?: string | Record<string, any>;
    output?: string | Record<string, any>;
    codeSnippet?: string;
    language?: string;
  };
}

export interface AgentActivityContextValue {
  activities: AgentActivityItemData[];
  isRunning?: boolean;
  expandedIds: Set<string>;
  toggleExpand: (id: string) => void;
  expandAll: () => void;
  collapseAll: () => void;
  accentColor?: string;
  /** True while motion holds still (paused prop, reduced motion or a host pause). */
  hold?: boolean;
}

const AgentActivityContext = createContext<AgentActivityContextValue | null>(null);

export function useAgentActivity() {
  const ctx = useContext(AgentActivityContext);
  if (!ctx) {
    throw new Error('AgentActivity compound subcomponents must be used within <AgentActivity>');
  }
  return ctx;
}

// =============================================================================
// HELPER: TYPE & STATUS ICONS (MINIMALIST & REFINED)
// =============================================================================

export function getActivityIcon(_type: ActivityType, status: ActivityStatus): React.ReactNode {
  if (status === 'running') {
    // A still timer icon; the Ore spinner runs inline by the title.
    return <Timer className="size-6 text-mc-yellow" />;
  }
  if (status === 'error') {
    return <AlertCircle className="size-6 text-mc-red" />;
  }
  if (status === 'cancelled') {
    return <Pause className="size-6 text-mc-500" />;
  }
  if (status === 'success') {
    return <Check className="size-6 text-mc-green" />;
  }

  // Pending / default: one grey pixel block
  return <div className="size-2 bg-mc-600" />;
}

// =============================================================================
// SUB-COMPONENTS (MINIMALIST, SPATIOUS, GEIST TYPOGRAPHY)
// =============================================================================

export interface AgentActivityHeaderProps {
  title?: string;
  agentName?: string;
  showControls?: boolean;
  className?: string;
}

export const AgentActivityHeader: React.FC<AgentActivityHeaderProps> = ({
  title = 'Activity',
  agentName,
  showControls = true,
  className,
}) => {
  const { activities, isRunning, expandAll, collapseAll, hold } = useAgentActivity();
  const completedCount = activities.filter((a) => a.status === 'success').length;

  return (
    <div
      className={cn(
        // Ore popup header strip docked to the top of the card
        'mc-popup-header min-h-[47px] px-[14px] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4 select-none',
        className
      )}
    >
      {/* min-h-11: a wrapped text row matches the 44px control row */}
      <div className="flex min-h-11 items-center gap-2 sm:gap-3 min-w-0 flex-wrap sm:flex-nowrap">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-base font-normal text-mc-50 truncate">
            {title}
          </h3>
          {agentName && (
            <span className="text-base text-mc-200 truncate">
              - {agentName}
            </span>
          )}
        </div>

        <span className="text-base text-mc-400 shrink-0 hidden sm:inline">|</span>

        <div className="flex items-center gap-2 text-base text-mc-200">
          {isRunning ? (
            <span className="flex items-center gap-2 text-mc-green">
              <span className={cn('size-2 bg-mc-green', !hold && 'animate-pulse')} />
              Running
            </span>
          ) : (
            <span>
              {completedCount} of {activities.length} completed
            </span>
          )}
        </div>
      </div>

      {showControls && (
        <div className="flex items-center gap-2 text-base shrink-0 ml-auto sm:ml-0">
          <button
            type="button"
            onClick={expandAll}
            className="mc-button h-[44px] px-3 text-base whitespace-nowrap"
          >
            Expand all
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="mc-button h-[44px] px-3 text-base whitespace-nowrap"
          >
            Collapse all
          </button>
        </div>
      )}
    </div>
  );
};

export interface AgentActivityItemProps {
  activity: AgentActivityItemData;
  isLast?: boolean;
  className?: string;
}

export const AgentActivityItem: React.FC<AgentActivityItemProps> = ({
  activity,
  isLast = false,
  className,
}) => {
  const { expandedIds, toggleExpand, hold } = useAgentActivity();
  const isExpanded = expandedIds.has(activity.id);
  const hasDetails = Boolean(activity.details || activity.metadata);
  const shouldReduceMotion = useReducedMotion() || hold;

  return (
    <div className={cn('relative flex items-start gap-3 group', className)}>
      {/* Timeline connector: a 2-unit grey bar under the status slot */}
      {!isLast && (
        <div className="absolute left-[18px] top-11 bottom-[-12px] w-1 bg-mc-600 group-last:hidden" />
      )}

      {/* State indicator: Ore sunken slot */}
      <div className="relative z-10 size-10 flex items-center justify-center shrink-0">
        <div className="mc-slot size-10 flex items-center justify-center">
          {getActivityIcon(activity.type, activity.status)}
        </div>
      </div>

      {/* Item Body */}
      <div className="flex-1 min-w-0 pb-3">
        <div
          onClick={() => hasDetails && toggleExpand(activity.id)}
          role={hasDetails ? 'button' : undefined}
          tabIndex={hasDetails ? 0 : undefined}
          aria-expanded={hasDetails ? isExpanded : undefined}
          onKeyDown={(e) => {
            if (!hasDetails || e.target !== e.currentTarget) return;
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              toggleExpand(activity.id);
            }
          }}
          className={cn(
            'select-none px-3 py-[10px] outline-none',
            hasDetails && 'cursor-pointer group/row',
            // expanded = Ore navbar selected (mc-selected); white ring = keyboard focus only
            hasDetails && !isExpanded && 'hover:bg-white/5 focus-visible:shadow-[inset_0_0_0_2px_#fbf9de]',
            hasDetails && isExpanded && 'mc-selected'
          )}
        >
          {/* Title and metadata row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={cn(
                  'text-base font-normal truncate',
                  activity.status === 'running'
                    ? 'text-mc-yellow'
                    : activity.status === 'error'
                    ? 'text-mc-red'
                    : 'text-mc-50'
                )}
              >
                {activity.title}
              </span>
              {activity.status === 'running' && <OreSpinner cell={2} paused={hold} className="text-mc-300" />}
            </div>

            <div className="flex items-center gap-2 shrink-0 text-base text-mc-300 tabular-nums">
              {activity.duration && <span>{activity.duration}</span>}
              {hasDetails && (
                <span className="size-6 flex items-center justify-center text-mc-300 group-hover/row:text-mc-50">
                  {isExpanded ? <ChevronUp className="size-6" /> : <ChevronDown className="size-6" />}
                </span>
              )}
            </div>
          </div>

          {/* Optional concise description */}
          {activity.description && (
            <p className="mt-1 text-base text-mc-200">
              {activity.description}
            </p>
          )}
        </div>

        {/* Expandable Details Drawer */}
        <AnimatePresence>
          {hasDetails && isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={shouldReduceMotion ? { duration: 0 } : SPRING_PHYSICS}
              className="overflow-hidden mt-3 ml-1 pl-3 border-l-4 border-mc-600 space-y-3 text-base"
            >
              {/* Input parameters */}
              {activity.details?.input && (
                <div className="space-y-2">
                  <div className="text-base text-mc-300">
                    Parameters
                  </div>
                  <div className="mc-field flex items-center px-3 py-2 text-mc-50 text-base overflow-x-auto select-text">
                    {typeof activity.details.input === 'string'
                      ? activity.details.input
                      : JSON.stringify(activity.details.input, null, 2)}
                  </div>
                </div>
              )}

              {/* Code snippet */}
              {activity.details?.codeSnippet && (
                <div className="space-y-2">
                  <div className="text-base text-mc-300">
                    {activity.details.language || 'Code'}
                  </div>
                  <pre className="mc-field px-3 py-3 text-mc-50 text-base leading-5 overflow-x-auto select-text font-mono">
                    <code>{activity.details.codeSnippet}</code>
                  </pre>
                </div>
              )}

              {/* Output Result */}
              {activity.details?.output && (
                <div className="space-y-2">
                  <div className="text-base text-mc-300">
                    Output Result
                  </div>
                  <div className="mc-field flex items-center px-3 py-2 text-mc-green text-base overflow-x-auto select-text">
                    {typeof activity.details.output === 'string'
                      ? activity.details.output
                      : JSON.stringify(activity.details.output, null, 2)}
                  </div>
                </div>
              )}

              {/* Metadata */}
              {activity.metadata && Object.keys(activity.metadata).length > 0 && (
                <div className="flex flex-wrap gap-2 text-base text-mc-300">
                  {Object.entries(activity.metadata).map(([key, val]) => (
                    <span
                      key={key}
                      // Ore tag (dark)
                      className="mc-tag mc-tag-dark gap-2 text-base"
                    >
                      <span className="text-mc-200">{key}:</span>
                      <span className="text-mc-50">{String(val)}</span>
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export interface AgentActivityTimelineProps {
  className?: string;
}

export const AgentActivityTimeline: React.FC<AgentActivityTimelineProps> = ({ className }) => {
  const { activities } = useAgentActivity();

  if (activities.length === 0) {
    return (
      <div className="py-12 text-center text-base text-mc-300">
        No activity recorded
      </div>
    );
  }

  return (
    <div className={cn('px-4 py-5 sm:px-5 space-y-1', className)}>
      {activities.map((activity, index) => (
        <AgentActivityItem
          key={activity.id}
          activity={activity}
          isLast={index === activities.length - 1}
        />
      ))}
    </div>
  );
};

// =============================================================================
// ROOT COMPOUND COMPONENT & STANDALONE
// =============================================================================

export interface AIAgentActivityProps {
  activities: AgentActivityItemData[];
  isRunning?: boolean;
  title?: string;
  agentName?: string;
  accentColor?: string;
  defaultExpandedIds?: string[];
  className?: string;
  children?: React.ReactNode;
  /**
   * Hold the running spinner and pulse on a still frame. Also automatic under
   * prefers-reduced-motion or when the page sets data-motion-paused on <html>.
   */
  paused?: boolean;
}

export const AIAgentActivity: React.FC<AIAgentActivityProps> = ({
  activities = [],
  isRunning = false,
  title,
  agentName,
  accentColor,
  defaultExpandedIds = [],
  className,
  children,
  paused = false,
}) => {
  const hold = useMotionHold(paused);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(defaultExpandedIds));

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    setExpandedIds(new Set(activities.map((a) => a.id)));
  };

  const collapseAll = () => {
    setExpandedIds(new Set());
  };

  const contextValue: AgentActivityContextValue = {
    activities,
    isRunning,
    expandedIds,
    toggleExpand,
    expandAll,
    collapseAll,
    accentColor,
    hold,
  };

  return (
    <AgentActivityContext.Provider value={contextValue}>
      <div
        style={{
          fontFamily: "var(--font-sans, 'Geist', sans-serif)",
          ...(accentColor ? ({ '--accent-custom': accentColor } as React.CSSProperties) : {}),
        }}
        className={cn(
          'mc-popup-frame w-full text-mc-50 overflow-hidden',

          className
        )}
      >
        {children || (
          <>
            <AgentActivityHeader title={title} agentName={agentName} />
            <AgentActivityTimeline />
          </>
        )}
      </div>
    </AgentActivityContext.Provider>
  );
};
