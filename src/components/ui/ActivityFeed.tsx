'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Rocket,
  Shield,
  Zap,
  Server,
  AlertTriangle,
  Radio,
  Search,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  RotateCw,
  Terminal,
} from 'lucide-react';
import { cn, copyToClipboard } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export type ActivityEventType = 'deploy' | 'security' | 'api' | 'system' | 'error';
export type ActivityEventStatus = 'success' | 'warning' | 'error' | 'info';

export interface ActivityActor {
  name: string;
  avatar?: string;
  email?: string;
}

export interface ActivityEvent {
  id: string;
  type: ActivityEventType;
  status: ActivityEventStatus;
  title: string;
  timestamp: string;
  isoTimestamp?: string;
  description?: string;
  actor?: ActivityActor;
  traceId?: string;
  duration?: string;
  payload?: Record<string, any>;
}

export interface ActivityFeedProps extends React.HTMLAttributes<HTMLDivElement> {
  events: ActivityEvent[];
  enableLiveSimulation?: boolean;
  enableFilters?: boolean;
  enableSearch?: boolean;
  maxEntries?: number;
  onEventReplay?: (event: ActivityEvent) => void;
  className?: string;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  events: initialEvents = [],
  enableLiveSimulation = true,
  enableFilters = true,
  enableSearch = true,
  maxEntries = 20,
  onEventReplay,
  className,
  ...props
}) => {
  const [events, setEvents] = useState<ActivityEvent[]>(initialEvents);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLiveStreaming, setIsLiveStreaming] = useState(false);
  const [expandedPayloadIds, setExpandedPayloadIds] = useState<Set<string>>(new Set());
  const [copiedTraceId, setCopiedTraceId] = useState<string | null>(null);

  // Sync if initialEvents change
  useEffect(() => {
    setEvents(initialEvents);
  }, [initialEvents]);

  // Live simulation generator
  useEffect(() => {
    if (!isLiveStreaming) return;

    const interval = setInterval(() => {
      const mockTypes: ActivityEventType[] = ['deploy', 'api', 'security', 'system'];
      const randomType = mockTypes[Math.floor(Math.random() * mockTypes.length)];
      const randomId = `live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      let newEvent: ActivityEvent;
      if (randomType === 'deploy') {
        newEvent = {
          id: randomId,
          type: 'deploy',
          status: 'success',
          title: 'Cloudflare Worker deployed',
          timestamp: 'Just now',
          description: 'Production branch merged into main. SSL cert auto-renewed.',
          duration: '412ms',
          traceId: `trc_${Math.random().toString(36).slice(2, 8)}`,
          actor: { name: 'Bot Pipeline', email: 'ci@vantablack4.com' },
          payload: { commit: '7a29e1f', region: 'iad1', buildTimeMs: 1420 },
        };
      } else if (randomType === 'api') {
        newEvent = {
          id: randomId,
          type: 'api',
          status: 'success',
          title: 'POST /v1/auth/session 200 OK',
          timestamp: 'Just now',
          description: 'JWT token rotation completed for client.',
          duration: '18ms',
          traceId: `trc_${Math.random().toString(36).slice(2, 8)}`,
          actor: { name: 'User session' },
          payload: { method: 'POST', status: 200, ip: '192.168.1.1' },
        };
      } else {
        newEvent = {
          id: randomId,
          type: randomType,
          status: randomType === 'security' ? 'warning' : 'info',
          title: randomType === 'security' ? 'Rate limit throttle triggered' : 'Cache purged across edge',
          timestamp: 'Just now',
          description: randomType === 'security' ? 'IP exceeded 100 req/s bucket window.' : 'Global CDN stale cache invalidated.',
          duration: '4ms',
          traceId: `trc_${Math.random().toString(36).slice(2, 8)}`,
          payload: { action: 'throttle', limit: 100, window: '60s' },
        };
      }

      setEvents((prev) => [newEvent, ...prev.slice(0, maxEntries - 1)]);
    }, 3500);

    return () => clearInterval(interval);
  }, [isLiveStreaming, maxEntries]);

  const togglePayload = (id: string) => {
    setExpandedPayloadIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCopyTrace = (e: React.MouseEvent, traceId: string) => {
    e.stopPropagation();
    copyToClipboard(traceId);
    setCopiedTraceId(traceId);
    setTimeout(() => setCopiedTraceId(null), 2000);
  };

  const getTypeIcon = (type: ActivityEventType) => {
    switch (type) {
      case 'deploy':
        return <Rocket className="size-6 text-mc-50" />;
      case 'security':
        return <Shield className="size-6 text-mc-yellow" />;
      case 'api':
        return <Zap className="size-6 text-mc-aqua" />;
      case 'system':
        return <Server className="size-6 text-mc-green" />;
      case 'error':
        return <AlertTriangle className="size-6 text-mc-red" />;
      default:
        return <Terminal className="size-6 text-mc-50" />;
    }
  };

  const getStatusDot = (status: ActivityEventStatus) => {
    switch (status) {
      case 'success':
        return 'bg-mc-green';
      case 'warning':
        return 'bg-mc-yellow';
      case 'error':
        return 'bg-mc-red';
      case 'info':
      default:
        return 'bg-mc-aqua';
    }
  };

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchType = selectedType === 'all' || ev.type === selectedType;
      const matchSearch =
        !searchQuery.trim() ||
        ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (ev.description && ev.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (ev.traceId && ev.traceId.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (ev.actor?.name && ev.actor.name.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchType && matchSearch;
    });
  }, [events, selectedType, searchQuery]);

  const categories: Array<{ id: string; label: string; count: number }> = useMemo(() => {
    const counts: Record<string, number> = { all: events.length };
    events.forEach((e) => {
      counts[e.type] = (counts[e.type] || 0) + 1;
    });
    return [
      { id: 'all', label: 'All', count: counts.all || 0 },
      { id: 'deploy', label: 'Deploy', count: counts.deploy || 0 },
      { id: 'security', label: 'Security', count: counts.security || 0 },
      { id: 'api', label: 'API', count: counts.api || 0 },
      { id: 'system', label: 'System', count: counts.system || 0 },
    ];
  }, [events]);

  return (
    <div
      role="region"
      aria-label="Activity and telemetry event feed"
      className={cn('w-full mc-popup p-2 text-mc-50', className)}
      {...props}
    >
      {/* Feed Top Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {enableSearch && (
            <div className="mc-field relative flex-1 sm:w-72 h-[52px] flex items-center">
              <Search className="size-6 text-mc-300 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search audit trace..."
                className="w-full h-full pl-11 pr-3 text-base leading-5 bg-transparent text-mc-50 placeholder:text-mc-300 outline-none"
              />
            </div>
          )}
        </div>

        {/* Live Simulation Switch */}
        {enableLiveSimulation && (
          <button
            type="button"
            onClick={() => setIsLiveStreaming((prev) => !prev)}
            aria-pressed={isLiveStreaming}
            className={cn(
              'mc-button h-[52px] px-[10px] inline-flex items-center justify-center gap-2 text-base whitespace-nowrap',
              // toggled on = Ore current choice (gold, sunk)
              isLiveStreaming && 'mc-button-current'
            )}
          >
            <Radio className={cn('size-6', isLiveStreaming && 'animate-pulse')} />
            <span>{isLiveStreaming ? 'Live Stream Active' : 'Start Live Stream'}</span>
          </button>
        )}
      </div>

      {/* Filter Category Tabs: Ore horizontal navbar on a header separator */}
      {enableFilters && (
        <div className="mt-4">
          <div role="tablist" className="flex items-end overflow-x-auto scrollbar-none p-[2px]">
            {categories.map((cat, catIndex) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedType === cat.id}
                onClick={() => setSelectedType(cat.id)}
                className={cn(
                  'mc-tab relative h-[54px] px-3 inline-flex shrink-0 items-center gap-2 text-base text-mc-50 whitespace-nowrap cursor-pointer focus-visible:z-10',
                  // joined at one unit; selected = sunk #2a1d24 face + white line, white text
                  catIndex > 0 && '-ml-[2px]',
                  selectedType === cat.id && 'mc-tab-selected z-[1]'
                )}
              >
                <span>{cat.label}</span>
                <span className="mc-tab-badge">{cat.count}</span>
              </button>
            ))}
          </div>
          <div className="mc-separator-top" />
        </div>
      )}

      {/* Events List with Framer Motion Layout & Entry Animations */}
      <div
        className={cn(
          'mc-list p-2 space-y-1 max-h-[320px] sm:max-h-[360px] overflow-y-auto',
          !enableFilters && 'mt-4'
        )}
      >
        {filteredEvents.length === 0 ? (
          <div className="py-12 text-center text-base text-mc-300">
            No activity events recorded matching filters.
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {filteredEvents.map((ev) => {
              const isPayloadOpen = expandedPayloadIds.has(ev.id);

              return (
                <motion.div
                  key={ev.id}
                  layout
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={motionTransitions.springSnappy}
                  className={cn(
                    'overflow-hidden px-3 py-3',
                    isPayloadOpen ? 'mc-selected' : 'hover:bg-white/5'
                  )}
                >
                  {/* Event Main Row */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      {/* Icon slot */}
                      <div className="mc-slot size-11 flex items-center justify-center shrink-0">
                        {getTypeIcon(ev.type)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 min-h-5">
                          <span className="text-base text-mc-50 truncate">{ev.title}</span>
                          <span
                            aria-hidden="true"
                            className={cn('size-2 inline-block shrink-0', getStatusDot(ev.status))}
                          />
                        </div>

                        {ev.description && (
                          <p className="text-base text-mc-200 truncate mt-1">{ev.description}</p>
                        )}

                        <div className="flex flex-wrap items-center gap-x-2 text-base text-mc-300 mt-1">
                          <span>{ev.timestamp}</span>
                          {ev.duration && (
                            <>
                              <span className="text-mc-500">|</span>
                              <span>{ev.duration}</span>
                            </>
                          )}
                          {ev.actor && (
                            <>
                              <span className="text-mc-500">|</span>
                              <span className="text-mc-200">{ev.actor.name}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions: Trace copy + Payload Expand + Replay */}
                    <div className="flex items-center gap-2 shrink-0">
                      {ev.traceId && (
                        <button
                          type="button"
                          onClick={(e) => handleCopyTrace(e, ev.traceId!)}
                          className="mc-button h-[44px] px-3 text-base inline-flex items-center gap-2"
                          title="Copy Trace ID"
                        >
                          <span>{ev.traceId}</span>
                          {copiedTraceId === ev.traceId ? (
                            <Check className="size-6" />
                          ) : (
                            <Copy className="size-6" />
                          )}
                        </button>
                      )}

                      {onEventReplay && (
                        <button
                          type="button"
                          onClick={() => onEventReplay(ev)}
                          className="mc-button size-11 inline-flex items-center justify-center"
                          title="Replay event"
                        >
                          <RotateCw className="size-6" />
                        </button>
                      )}

                      {ev.payload && (
                        <button
                          type="button"
                          onClick={() => togglePayload(ev.id)}
                          aria-expanded={isPayloadOpen}
                          className="mc-button size-11 inline-flex items-center justify-center"
                          title="Toggle JSON payload"
                        >
                          {/* pixel art never rotates: swap the arrow sprite instead */}
                          <span className="size-6 flex items-center justify-center">
                            {isPayloadOpen ? <ChevronUp className="size-6" /> : <ChevronDown className="size-6" />}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expandable JSON Inspector */}
                  <AnimatePresence>
                    {isPayloadOpen && ev.payload && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={motionTransitions.springGentle}
                        className="overflow-hidden"
                      >
                        <div className="mt-3 pt-2 border-t-2 border-[#120c10]">
                          <div className="flex items-center justify-between gap-2 mb-2 text-base text-mc-200">
                            <span className="truncate">Payload Snapshot (JSON)</span>
                            <button
                              type="button"
                              onClick={(e) =>
                                handleCopyTrace(e, JSON.stringify(ev.payload, null, 2))
                              }
                              className="h-11 px-2 text-mc-50 hover:bg-white/10 flex items-center gap-2 cursor-pointer shrink-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50"
                            >
                              <Copy className="size-6" />
                              <span>Copy JSON</span>
                            </button>
                          </div>
                          <pre className="mc-field px-3 py-3 text-base leading-5 text-mc-50 overflow-x-auto">
                            <code>{JSON.stringify(ev.payload, null, 2)}</code>
                          </pre>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};
