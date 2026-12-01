'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Focus, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';
import { useMotionHold } from '../../lib/motion-hold';

export interface FocusModeItem {
  id: string;
  title: string;
  category?: string;
  metric?: string;
  delta?: string;
  content: React.ReactNode;
}

export interface FocusModeProps {
  /** Array of cards or sections */
  items?: FocusModeItem[];
  /** Controlled active focused item ID */
  focusedId?: string | null;
  /** Callback when focused item changes */
  onFocusChange?: (id: string | null) => void;
  /** Background opacity level when item is focused (0.15 - 0.35) */
  dimOpacity?: number;
  /** Custom class name */
  className?: string;
  /**
   * Hold decorative motion (the live pulse). It also holds under
   * prefers-reduced-motion or when the page sets `data-motion-paused` on <html>.
   */
  paused?: boolean;
}

const FocusModeHoldContext = createContext(false);

/** Decorative live dot: pulses, or holds solid while motion is held. */
function LiveDot() {
  const hold = useMotionHold(useContext(FocusModeHoldContext));
  return <span className={cn('size-2 shrink-0 bg-mc-green', !hold && 'animate-pulse')} />;
}

// Ore UI: every card is an Ore popup — #4d3b45 header strip, #2a1d24 body
// (20px padding), #4d3b45 action strip. Inner tiles are sunken #1a1216 wells;
// positive figures use the Ore green pastel.
const defaultItems: FocusModeItem[] = [
  {
    id: 'revenue',
    title: 'Monthly Recurring Revenue',
    category: 'Financials',
    metric: '$148,290',
    delta: '+18.4% vs last month',
    content: (
      <div className="space-y-3">
        <p className="text-base leading-5 text-mc-300">
          Gross expansion revenue driven by 42 net-new enterprise team conversions this cycle.
        </p>
        <div className="mc-slot flex h-[72px] items-end gap-[4px] px-3 pb-2 pt-3">
          {[35, 45, 60, 50, 75, 90, 85, 100].map((h, i, a) => (
            <div
              key={i}
              className={i === a.length - 1 ? 'flex-1 bg-[#e1be7b] shadow-[inset_2px_2px_0_rgb(255_255_255/0.2)]' : 'flex-1 bg-[#978a90] hover:bg-[#dcd1bc]'}
              style={{ height: `${Math.round((h / 100) * 24) * 2}px` }}
            />
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'traffic',
    title: 'Edge API Throughput',
    category: 'Infrastructure',
    metric: '42.8M req/s',
    delta: '99.998% uptime',
    content: (
      <div className="space-y-3">
        <p className="text-base leading-5 text-mc-300">
          Global Anycast network serving p99 latencies under 14ms across all regions.
        </p>
        <div className="grid grid-cols-2 gap-2 text-base leading-5">
          <div className="mc-slot px-3 pb-2 pt-3">
            <span className="block text-mc-400">Cache Hit</span>
            <span className="mt-1 block text-mc-green">96.4%</span>
          </div>
          <div className="mc-slot px-3 pb-2 pt-3">
            <span className="block text-mc-400">P99 TTFB</span>
            <span className="mt-1 block text-mc-50">12.1ms</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'users',
    title: 'Active Developers',
    category: 'Adoption',
    metric: '18,450',
    delta: '+2,100 this week',
    content: (
      <div className="space-y-3">
        <p className="text-base leading-5 text-mc-300">
          Weekly active engineers utilizing CLI component scaffolding across 140+ countries.
        </p>
        <div className="mc-slot flex items-center gap-3 px-3 pb-2 pt-3">
          <LiveDot />
          <span className="text-base leading-5 text-mc-50">892 live deployment pipelines</span>
        </div>
      </div>
    ),
  },
];

export const FocusMode: React.FC<FocusModeProps> = ({
  items = defaultItems,
  focusedId: controlledFocusedId,
  onFocusChange,
  dimOpacity = 0.2,
  className,
  paused = false,
}) => {
  const [activeId, setActiveId] = useState<string | null>(controlledFocusedId || null);

  useEffect(() => {
    if (controlledFocusedId !== undefined) {
      setActiveId(controlledFocusedId);
    }
  }, [controlledFocusedId]);

  const setFocus = useCallback((id: string | null) => {
    setActiveId(id);
    onFocusChange?.(id);
  }, [onFocusChange]);

  // Listen for Escape key to exit focus mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeId) {
        e.preventDefault();
        setFocus(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeId, setFocus]);

  return (
    <FocusModeHoldContext.Provider value={paused}>
    <div className={cn('relative w-full select-none font-sans', className)}>
      {/* Top banner: the advancement-toast frame used as a status bar */}
      <AnimatePresence>
        {activeId && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={motionTransitions.springSnappy}
            // Ore toast status bar, all in the 16px pixel face: a gold "Focus
            // Mode" tag (active state), the focused card's title in ivory, and
            // a muted "Press [ESC] to exit" hint with the key drawn as a dark tag.
            className="mc-toast mb-4 flex flex-wrap items-center justify-between gap-x-[12px] gap-y-[8px] px-[8px] py-[4px]"
          >
            <div className="flex min-w-0 flex-wrap items-center gap-x-[12px] gap-y-[4px]">
              <span className="mc-tag mc-tag-gold shrink-0 text-base">
                <Focus className="size-4 shrink-0" />
                <span>Focus Mode</span>
              </span>
              <strong className="mc-toast-title min-w-0 break-words font-normal">
                {items.find((i) => i.id === activeId)?.title}
              </strong>
            </div>

            <div className="ml-auto flex items-center gap-[12px]">
              <span className="hidden items-center gap-[8px] text-base leading-5 text-mc-400 sm:inline-flex">
                <span>Press</span>
                <kbd className="mc-tag mc-tag-dark [font-family:inherit] text-base">ESC</kbd>
                <span>to exit</span>
              </span>
              <button
                type="button"
                onClick={() => setFocus(null)}
                className="mc-button inline-flex h-11 items-center gap-[8px] whitespace-nowrap px-[10px] font-sans text-base leading-5"
              >
                <X className="size-6" />
                <span>Exit</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid of Focusable Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {items.map((item) => {
          const isFocused = activeId === item.id;
          const isDimmed = activeId !== null && !isFocused;

          return (
            <motion.div
              key={item.id}
              layout
              animate={{
                opacity: isDimmed ? dimOpacity : 1,
                y: isFocused ? -4 : 0,
                // Focused = lifted 2 units with Ore's hard 2-unit drop shadow
                // (white stays reserved for keyboard focus); the rest dim.
                boxShadow: isFocused
                  ? '4px 4px 0 0 rgba(10,7,9,0.5)'
                  : '0px 0px 0 0 rgba(10,7,9,0)',
              }}
              transition={motionTransitions.springGentle}
              className={cn(
                'mc-popup-frame relative flex flex-col overflow-hidden',
                isDimmed && 'pointer-events-none'
              )}
            >
              {/* Header strip: category title + seamless focus toggle */}
              <div className="mc-popup-header flex min-h-[47px] items-center gap-2 pl-[14px] pr-[14px]">
                <span className="min-w-0 flex-1 break-words text-base leading-5 text-mc-50">
                  {item.category ?? item.title}
                </span>
                <button
                  type="button"
                  onClick={() => setFocus(isFocused ? null : item.id)}
                  tabIndex={isDimmed ? -1 : undefined}
                  className="mc-seamless-icon"
                  title={isFocused ? 'Exit Focus' : 'Focus on this card'}
                  aria-label={isFocused ? `Exit focus on ${item.title}` : `Focus on ${item.title}`}
                >
                  {isFocused ? <X className="size-6" /> : <Focus className="size-6" />}
                </button>
              </div>

              {/* Body */}
              <div className="mc-popup-body flex flex-1 flex-col">
                {item.category && <h4 className="break-words text-base font-normal leading-5 text-mc-heading">{item.title}</h4>}

                {item.metric && (
                  <div className="mt-[8px]">
                    <p className="text-2xl font-normal text-mc-50">{item.metric}</p>
                    {item.delta && <p className="mt-[4px] text-base leading-5 text-mc-green">{item.delta}</p>}
                  </div>
                )}

                <div className="mc-separator-top my-4 w-full" />
                <div className="flex-1">{item.content}</div>
              </div>

              {/* Action strip */}
              <div className="mc-popup-actions px-2 py-3">
                <button
                  type="button"
                  onClick={() => setFocus(isFocused ? null : item.id)}
                  tabIndex={isDimmed ? -1 : undefined}
                  className="mc-button flex h-[52px] w-full items-center justify-center gap-2 whitespace-nowrap px-[10px] text-base leading-5"
                >
                  {isFocused ? <X className="size-6" /> : <Focus className="size-6" />}
                  <span>{isFocused ? 'Exit Focus' : 'Focus View'}</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
    </FocusModeHoldContext.Provider>
  );
};
