'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  animate,
  useReducedMotion,
  AnimatePresence,
} from 'framer-motion';
import { ArrowDown, ArrowUp, Check, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';
import { OreSpinner } from '../../lib/mc';

export type PullStatus = 'idle' | 'pulling' | 'ready' | 'refreshing' | 'complete';

export interface PullState {
  status: PullStatus;
  pullDistance: number;
  progress: number;
  threshold: number;
}

export interface FinancialDataPoint {
  value: number;
  displayValue: string;
  change: string;
  context: string;
  high?: string;
  low?: string;
  volume?: string;
  points: number[];
  timestamps?: string[];
}

export interface FinancialStatsCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Main formatted currency/stat value */
  mainValue?: string;
  /** Change percentage / delta text */
  change?: string;
  /** Context subtitle tag (e.g. "today", "last hour") */
  context?: string;
  /** Available time ranges */
  timeRanges?: string[];
  /** Currently selected time range */
  selectedTimeRange?: string;
  /** Callback when time range changes */
  onTimeRangeChange?: (range: string) => void;
  /** Custom data mapping per time range */
  dataMap?: Record<string, FinancialDataPoint>;
  /** External refreshing status flag */
  isRefreshing?: boolean;
  /** Whether to show the 24h High/Low/Volume micro stats row (default: true) */
  showMetrics?: boolean;
  /** Whether to show quick action buttons (default: false) */
  showActions?: boolean;
  /** Custom action buttons callback */
  onActionClick?: (action: 'deposit' | 'withdraw') => void;
  /** Custom wrapper class */
  className?: string;
}

export interface PullToRefreshProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Async or sync callback fired when pull passes threshold and is released */
  onRefresh?: () => Promise<void> | void;
  /** Pull threshold distance in pixels required to trigger refresh (default: 68) */
  threshold?: number;
  /** Maximum downward pull travel distance in pixels (default: 110) */
  maxPull?: number;
  /** Resistance elasticity multiplier (default: 0.45) */
  resistance?: number;
  /** Height in pixels to hold content at while refreshing (default: 48) */
  refreshingHoldOffset?: number;
  /** Disable the pull-to-refresh gesture */
  disabled?: boolean;
  /** Custom indicator renderer */
  pullIndicator?: (state: PullState) => React.ReactNode;
  /** Show the built-in minimal Vantablack UI indicator (default: true) */
  showDefaultIndicator?: boolean;
  /** Child content to be pulled. If omitted, renders the default financial statistics card */
  children?: React.ReactNode;
  /** Custom wrapper class name */
  className?: string;
}

/* =========================================================================
   DEFAULT FINANCIAL DATA & CHART CONFIGURATION
   ========================================================================= */

const DEFAULT_FINANCIAL_DATA: Record<string, FinancialDataPoint> = {
  '1H': {
    value: 42318.5,
    displayValue: '$42,318.50',
    change: '+128.30 · 0.3%',
    context: 'last hour',
    high: '$42,580.00',
    low: '$42,012.40',
    volume: '$180.6M',
    points: [35, 38, 42, 40, 48, 46, 54, 52, 60, 68, 72, 75],
    timestamps: ['11:00 AM', '11:05 AM', '11:10 AM', '11:15 AM', '11:20 AM', '11:25 AM', '11:30 AM', '11:35 AM', '11:40 AM', '11:45 AM', '11:50 AM', '12:00 PM'],
  },
  '4H': {
    value: 41742.85,
    displayValue: '$41,742.85',
    change: '+462.10 · 1.1%',
    context: 'last 4 hrs',
    high: '$42,150.00',
    low: '$40,920.50',
    volume: '$512.4M',
    points: [25, 28, 36, 32, 44, 42, 50, 48, 58, 64, 70, 78],
    timestamps: ['08:00 AM', '08:20 AM', '08:40 AM', '09:00 AM', '09:20 AM', '09:40 AM', '10:00 AM', '10:20 AM', '10:40 AM', '11:00 AM', '11:30 AM', '12:00 PM'],
  },
  '1D': {
    value: 43128.4,
    displayValue: '$43,128.40',
    change: '+982.55 · 2.3%',
    context: 'today',
    high: '$43,510.20',
    low: '$41,840.75',
    volume: '$1.08B',
    // Multi-crest wave climbing up to the top right endpoint
    points: [16, 20, 26, 24, 32, 36, 34, 52, 46, 60, 56, 62, 68, 80],
    timestamps: ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '21:00', '22:00', '23:59'],
  },
};

/* =========================================================================
   SMOOTH BEZIER CURVE GENERATOR
   ========================================================================= */

function generateSmoothPath(
  data: number[],
  width = 320,
  height = 110,
  paddingX = 12,
  paddingY = 14
) {
  if (!data || data.length < 2) return { pathD: '', areaD: '', points: [], endpoint: { x: 0, y: 0 } };

  const minVal = Math.min(...data);
  const maxVal = Math.max(...data);
  const range = maxVal - minVal || 1;

  const usableWidth = width - paddingX * 2;
  const usableHeight = height - paddingY * 2;

  const points = data.map((val, i) => {
    const x = paddingX + (i / (data.length - 1)) * usableWidth;
    const normalizedY = (val - minVal) / range;
    const y = height - paddingY - normalizedY * usableHeight;
    return { x, y, raw: val };
  });

  // Minecraft edition: points snap to a 2-unit grid and are joined with a
  // stepped (horizontal → vertical) line, so the chart reads as pixel art.
  for (const p of points) {
    p.x = Math.round(p.x / 2) * 2;
    p.y = Math.round(p.y / 2) * 2;
  }
  let pathD = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const mid = Math.round((points[i - 1].x + points[i].x) / 4) * 2;
    pathD += ` H ${mid} V ${points[i].y} H ${points[i].x}`;
  }

  const lastPoint = points[points.length - 1];
  const areaD = `${pathD} V ${height} H ${points[0].x} Z`;

  return { pathD, areaD, points, endpoint: lastPoint };
}

/* =========================================================================
   FINANCIAL STATISTICS CARD COMPONENT (Light & Dark Mode + Interactive Scrub)
   ========================================================================= */

export const FinancialStatsCard: React.FC<FinancialStatsCardProps> = ({
  mainValue,
  change,
  context,
  timeRanges = ['1H', '4H', '1D'],
  selectedTimeRange: controlledRange,
  onTimeRangeChange,
  dataMap = DEFAULT_FINANCIAL_DATA,
  isRefreshing = false,
  showMetrics = true,
  showActions = false,
  onActionClick,
  className,
  ...props
}) => {
  const [internalRange, setInternalRange] = useState('1D');
  const activeRange = controlledRange || internalRange;
  const prefersReducedMotion = useReducedMotion();

  const [scrubIndex, setScrubIndex] = useState<number | null>(null);
  const chartRef = useRef<SVGSVGElement>(null);

  const currentData = dataMap[activeRange] || DEFAULT_FINANCIAL_DATA['1D'];
  const { pathD, areaD, points, endpoint } = generateSmoothPath(currentData.points, 320, 110, 12, 14);

  // Scrubber data calculations
  const activePoint = scrubIndex !== null && points[scrubIndex] ? points[scrubIndex] : endpoint;
  const activeTimestamp =
    scrubIndex !== null && currentData.timestamps?.[scrubIndex]
      ? currentData.timestamps[scrubIndex]
      : null;

  // Formatted display values
  let displayMain = mainValue || currentData.displayValue;
  let displayChange = change || currentData.change;
  let displayContext = activeTimestamp || context || currentData.context;

  // Direction-agnostic by default; overridden to red when change is negative.
  // A `−` (U+2212) or `-` leading character means the value is down.
  const isNegative =
    displayChange.startsWith('−') || displayChange.startsWith('-');
  // Up = §a green, down = §c red.
  const trendStroke = isNegative ? '#ff8a8a' : '#9ddf77';
  const trendFill = trendStroke;
  const trendTextClass = isNegative ? 'text-mc-red' : 'text-mc-green';

  if (scrubIndex !== null && currentData.points[scrubIndex] !== undefined) {
    const minP = Math.min(...currentData.points);
    const maxP = Math.max(...currentData.points);
    const rawVal = currentData.points[scrubIndex];
    const pct = (rawVal - minP) / (maxP - minP || 1);
    const interpolatedVal = currentData.value * (0.98 + pct * 0.04);
    displayMain = `$${interpolatedVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  // Split integer and decimal parts for authentic typography treatment ($58,834 .75)
  const [integerPart, decimalPart] = displayMain.includes('.')
    ? displayMain.split('.')
    : [displayMain, '00'];

  const handleRangeSelect = (range: string) => {
    setScrubIndex(null);
    if (controlledRange === undefined) {
      setInternalRange(range);
    }
    onTimeRangeChange?.(range);
  };

  // Pointer scrubbing handler on SVG chart surface
  const handleChartPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!chartRef.current || points.length === 0) return;
    const rect = chartRef.current.getBoundingClientRect();
    const relativeX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const fraction = relativeX / rect.width;
    const closestIdx = Math.round(fraction * (points.length - 1));
    setScrubIndex(Math.max(0, Math.min(points.length - 1, closestIdx)));
  };

  const handleChartPointerLeave = () => {
    setScrubIndex(null);
  };

  return (
    <div
      role="region"
      aria-label="Financial asset performance card"
      className={cn(
        'mc-popup relative w-full max-w-[360px] select-none overflow-hidden p-[8px] text-base leading-[20px] text-mc-50',
        className
      )}
      {...props}
    >
      {/* Top Header: Main Value & Change Metric */}
      <div className="flex flex-col items-start gap-[4px] mb-[8px]">
        {/* Main Price / Balance Headline with soft Blur Crossfade on Update */}
        <div className="flex items-baseline font-sans relative overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={`val-${displayMain}`}
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 4 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-baseline"
            >
              <span className="text-2xl leading-[36px] font-normal text-mc-50">
                {integerPart}
              </span>
              {decimalPart && (
                <span className="text-2xl leading-[36px] font-normal text-[#aba092]">
                  .{decimalPart}
                </span>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Change Metric & Context Label */}
        <div className="flex flex-wrap items-center gap-x-[8px]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={`change-${displayChange}`}
              initial={prefersReducedMotion ? false : { opacity: 0.4 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.18 }}
              className={trendTextClass}
            >
              {displayChange}
            </motion.span>
          </AnimatePresence>
          <span className="text-[#dcd1bc]">
            {displayContext}
          </span>
        </div>
      </div>

      {/* Smooth Line Chart Surface with Touch/Pointer Scrubbing */}
      <div className="relative w-full h-[112px] my-2 overflow-visible flex items-center justify-center touch-none">
        <svg
          ref={chartRef}
          viewBox="0 0 320 110"
          className="w-full h-full overflow-visible cursor-crosshair"
          shapeRendering="crispEdges"
          preserveAspectRatio="none"
          aria-hidden="true"
          onPointerMove={handleChartPointerMove}
          onPointerLeave={handleChartPointerLeave}
        >
          {/* Flat fill under the stepped line (no gradient, no glow) */}
          {areaD && (
            <motion.path
              key={`area-${activeRange}`}
              d={areaD}
              fill={trendFill}
              fillOpacity={0.12}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            />
          )}

          {/* Smooth Bezier Stroke Path.
              Direction-aware: stroke is red when the value is trending down
              (`#ff8a8a`), otherwise the calm monochrome `#f3eed5`. */}
          {pathD && (
            <motion.path
              key={`path-${activeRange}-${displayMain}`}
              d={pathD}
              fill="none"
              stroke={trendStroke}
              strokeWidth="2"
              strokeLinecap="square"
              strokeLinejoin="miter"
              vectorEffect="non-scaling-stroke"
              initial={prefersReducedMotion ? false : { pathLength: 0.3, opacity: 0.6 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
              }
            />
          )}

          {/* Vertical Guide Line on Scrub */}
          {scrubIndex !== null && activePoint && (
            <line
              x1={activePoint.x}
              y1="0"
              x2={activePoint.x}
              y2="110"
              stroke="#aba092"
              strokeWidth="2"
              strokeDasharray="4 4"
              vectorEffect="non-scaling-stroke"
            />
          )}

          {/* Endpoint / Scrubbed Indicator Dot */}
          {activePoint && (
            <g>
              {/* Live refresh: a square outline that blinks on/off (no scaling) */}
              {isRefreshing && (
                <motion.rect
                  x={activePoint.x - 8}
                  y={activePoint.y - 8}
                  width="16"
                  height="16"
                  fill="none"
                  stroke={trendStroke}
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.6, repeat: Infinity, ease: (t: number) => (t < 0.5 ? 0 : 1) }}
                />
              )}

              {/* Endpoint marker: a square texel */}
              <motion.rect
                key={`point-${activeRange}-${scrubIndex ?? 'end'}`}
                x={activePoint.x - 4}
                y={activePoint.y - 4}
                width="8"
                height="8"
                fill={trendStroke}
                stroke="#120c10"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={motionTransitions.springSnappy}
              />
            </g>
          )}
        </svg>
      </div>

      {/* Time Range Selector Tabs */}
      <div
        role="tablist"
        aria-label="Time range filters"
        className="flex mt-[8px]"
      >
        {timeRanges.map((range, i) => {
          const isSelected = activeRange === range;
          return (
            <button
              key={range}
              type="button"
              role="tab"
              aria-selected={isSelected}
              tabIndex={0}
              onClick={() => handleRangeSelect(range)}
              // Ore selectable button group (outlines fused): every option is
              // 27 units tall; the current one is the sunk gold face itself.
              className={cn(
                'mc-button mc-selectable relative flex min-w-0 flex-1 items-center justify-center px-[10px] text-base leading-[20px] font-normal select-none cursor-pointer',
                i > 0 && '-ml-[2px]',
                isSelected ? 'mc-button-current z-[1]' : 'mc-button-general'
              )}
            >
              <span className={isSelected ? 'text-[#1e1418]' : 'text-mc-50'}>{range}</span>
            </button>
          );
        })}
      </div>

      {/* Minimal Key Metrics Row (High / Low / Volume) */}
      {showMetrics && (
        <div className="mc-separator-top mt-[12px]" aria-hidden />
        )}
      {showMetrics && (
        <div className="flex flex-col pt-[4px]">
          <div className="flex min-h-[28px] items-center justify-between gap-[8px]">
            <span className="text-[#dcd1bc]">
              24h High
            </span>
            <span className="text-mc-50">
              {currentData.high || '$59,140.00'}
            </span>
          </div>
          <div className="flex min-h-[28px] items-center justify-between gap-[8px]">
            <span className="text-[#dcd1bc]">
              24h Low
            </span>
            <span className="text-mc-50">
              {currentData.low || '$57,410.80'}
            </span>
          </div>
          <div className="flex min-h-[28px] items-center justify-between gap-[8px]">
            <span className="text-[#dcd1bc]">
              Volume
            </span>
            <span className="text-mc-50">
              {currentData.volume || '$1.42B'}
            </span>
          </div>
        </div>
      )}

      {/* Optional Minimal Action Buttons */}
      {showActions && (
        <div className="grid grid-cols-2 gap-[8px] mt-[12px]">
          <button
            type="button"
            onClick={() => onActionClick?.('deposit')}
            className="mc-button mc-button-colored flex h-[52px] items-center justify-center gap-[8px] px-[10px] text-base leading-[20px] whitespace-nowrap"
          >
            <ArrowDownLeft className="size-6 shrink-0" />
            <span>Deposit</span>
          </button>
          <button
            type="button"
            onClick={() => onActionClick?.('withdraw')}
            className="mc-button flex h-[52px] items-center justify-center gap-[8px] px-[10px] text-base leading-[20px] whitespace-nowrap"
          >
            <ArrowUpRight className="size-6 shrink-0" />
            <span>Transfer</span>
          </button>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   PULL TO REFRESH CONTAINER COMPONENT
   ========================================================================= */

export const PullToRefresh: React.FC<PullToRefreshProps> = ({
  onRefresh,
  threshold = 68,
  maxPull = 110,
  resistance = 0.45,
  refreshingHoldOffset = 48,
  disabled = false,
  pullIndicator,
  showDefaultIndicator = true,
  children,
  className,
  ...props
}) => {
  const [status, setStatus] = useState<PullStatus>('idle');
  const [pullProgress, setPullProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startYRef = useRef(0);
  const startXRef = useRef(0);
  const startTimeRef = useRef(0);
  const currentPullYRef = useRef(0);
  const prefersReducedMotion = useReducedMotion();

  // Internal simulated financial data update when default demo is refreshed
  const [demoValues, setDemoValues] = useState(DEFAULT_FINANCIAL_DATA);

  // Raw gesture target motion value
  const rawTranslateY = useMotionValue(0);

  // Physical critical-damped spring for liquid smoothness (eliminates touch sensor micro-jitter)
  const smoothTranslateY = useSpring(rawTranslateY, {
    stiffness: 380,
    damping: 28,
    mass: 0.65,
  });

  // Calculate damped non-linear pull distance (logarithmic resistance curve)
  const calculateDampedPull = useCallback(
    (rawDeltaY: number) => {
      if (rawDeltaY <= 0) return 0;
      const factor = 1 - Math.exp(-(rawDeltaY * resistance) / threshold);
      return Math.min(maxPull, maxPull * factor);
    },
    [maxPull, resistance, threshold]
  );

  // Execute refresh lifecycle routine
  const executeRefresh = useCallback(async () => {
    if (disabled || status === 'refreshing') return;

    setStatus('refreshing');
    setPullProgress(1);

    // Hold content at hold offset smoothly
    animate(rawTranslateY, refreshingHoldOffset, {
      type: 'spring',
      stiffness: 300,
      damping: 26,
      mass: 0.75,
    });

    try {
      if (onRefresh) {
        await onRefresh();
      } else {
        // Simulated network refresh with realistic delay
        await new Promise((resolve) => setTimeout(resolve, 1100));
        // Fluctuate prices realistically. The sign of the change drives the
        // chart's semantic coloring — red (`#ff8a8a`) on a downtick, monochrome
        // (`#f3eed5`) on an uptick — matching Vantablack UI's directional convention.
        setDemoValues((prev) => {
          const deltaMultiplier = Math.random() * 0.035 - 0.018;
          const base1D = prev['1D'].value * (1 + deltaMultiplier);
          const changeVal = base1D - 42145.85;
          const changePct = (changeVal / 42145.85) * 100;
          const sign = changeVal >= 0 ? '+' : '−'; // U+2212 minus, never "+-"
          const pctSign = changePct >= 0 ? '+' : '−';
          return {
            ...prev,
            '1D': {
              ...prev['1D'],
              value: base1D,
              displayValue: `$${base1D.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
              change: `${sign}${Math.abs(changeVal).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} · ${pctSign}${Math.abs(changePct).toFixed(1)}%`,
              points: prev['1D'].points.map((p) =>
                Math.max(12, Math.min(92, p + (Math.random() * 6 - 3)))
              ),
            },
          };
        });
      }

      setStatus('complete');
      // Gentle settle in complete state
      await new Promise((resolve) => setTimeout(resolve, 380));
    } catch {
      setStatus('idle');
    } finally {
      // Soft physical snapback return to rest position
      animate(rawTranslateY, 0, {
        type: 'spring',
        stiffness: 260,
        damping: 28,
        mass: 0.85,
      });
      setStatus('idle');
      setPullProgress(0);
      currentPullYRef.current = 0;
    }
  }, [disabled, status, rawTranslateY, refreshingHoldOffset, onRefresh]);

  // Pointer / Touch Event Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || status === 'refreshing' || status === 'complete') return;

    // Check if target is inside an interactive tab button or scrub chart
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('svg.cursor-crosshair')) {
      return;
    }

    const scrollContainer = target.closest('[data-scrollable="true"]');
    if (scrollContainer && scrollContainer.scrollTop > 0) {
      return;
    }

    isDraggingRef.current = true;
    startYRef.current = e.clientY;
    startXRef.current = e.clientX;
    startTimeRef.current = Date.now();
  };

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!isDraggingRef.current || disabled || status === 'refreshing' || status === 'complete') {
        return;
      }

      const deltaY = e.clientY - startYRef.current;
      const deltaX = e.clientX - startXRef.current;

      // Ignore horizontal swipes
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 12) {
        return;
      }

      if (deltaY > 0) {
        const dampedY = calculateDampedPull(deltaY);
        currentPullYRef.current = dampedY;
        rawTranslateY.set(dampedY);

        const progress = Math.min(1, dampedY / threshold);
        setPullProgress(progress);

        if (dampedY >= threshold) {
          if (status !== 'ready') setStatus('ready');
        } else {
          if (status !== 'pulling') setStatus('pulling');
        }
      } else {
        rawTranslateY.set(0);
        setPullProgress(0);
        if (status !== 'idle') setStatus('idle');
      }
    },
    [disabled, status, calculateDampedPull, threshold, rawTranslateY]
  );

  const handlePointerUp = useCallback(() => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;

    const timeDiff = Math.max(1, Date.now() - startTimeRef.current);
    const velocity = currentPullYRef.current / timeDiff;

    // Trigger refresh if threshold reached OR fast downward flick velocity achieved
    if (status === 'ready' || currentPullYRef.current >= threshold || velocity > 0.35) {
      executeRefresh();
    } else {
      // Smooth spring snap back to 0
      animate(rawTranslateY, 0, {
        type: 'spring',
        stiffness: 300,
        damping: 26,
        mass: 0.7,
      });
      setStatus('idle');
      setPullProgress(0);
      currentPullYRef.current = 0;
    }
  }, [status, threshold, executeRefresh, rawTranslateY]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => handlePointerMove(e);
    const onUp = () => handlePointerUp();

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [handlePointerMove, handlePointerUp]);

  // Keyboard shortcut trigger
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      executeRefresh();
    }
  };

  const pullState: PullState = {
    status,
    pullDistance: currentPullYRef.current,
    progress: pullProgress,
    threshold,
  };

  // Transform opacity and scale for default indicator
  const indicatorOpacity = useTransform(
    rawTranslateY,
    [0, threshold * 0.3, threshold],
    [0, 0.75, 1]
  );
  // Pull progress as a 1-GUI-px white outlined bar (16 GUI px wide), filled in 2px steps.
  const barFill = Math.round(Math.min(1, pullProgress) * 14) * 2;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      tabIndex={disabled ? -1 : 0}
      role="region"
      aria-label="Pull to refresh panel. Press R to refresh when focused."
      aria-busy={status === 'refreshing'}
      className={cn(
        'relative isolate flex flex-col items-center justify-start',
        'w-full max-w-sm select-none touch-pan-y outline-none',
        disabled ? 'cursor-default' : 'cursor-grab active:cursor-grabbing',
        className
      )}
      {...props}
    >
      {/* Top Floating Refresh Pill Indicator (Seamless Light & Dark Mode) */}
      {showDefaultIndicator && !pullIndicator && (
        <motion.div
          aria-hidden="true"
          style={{
            opacity: status === 'refreshing' || status === 'complete' ? 1 : indicatorOpacity,
          }}
          className="absolute -top-14 left-0 right-0 h-12 flex items-center justify-center pointer-events-none z-20"
        >
          {/* Ore toast: one-line 16px pixel message (inherited from
              mc-toast) after a 16px leading slot */}
          <div className="mc-toast flex h-12 items-center gap-[8px] px-[4px] text-mc-50">
            <AnimatePresence mode="wait">
              {status === 'refreshing' ? (
                <span key="refreshing" className="flex items-center text-mc-50">
                  <OreSpinner cell={2} />
                </span>
              ) : status === 'complete' ? (
                <motion.div
                  key="complete"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={motionTransitions.springSnappy}
                  className="size-4 flex items-center justify-center text-mc-green"
                >
                  <Check className="size-4" />
                </motion.div>
              ) : (
                <div key="progress" className="flex items-center gap-[8px]">
                  {status === 'ready' ? <ArrowUp className="size-4 text-mc-50" /> : <ArrowDown className="size-4 text-[#dcd1bc]" />}
                  {/* Ore progress bar: #392a32 track, #6e5c66 frame, gold fill */}
                  <span className="mc-progress block w-[32px]">
                    <span className="mc-progress-fill block" style={{ width: barFill }} />
                  </span>
                </div>
              )}
            </AnimatePresence>

            <span className="whitespace-nowrap text-mc-50">
              {status === 'refreshing'
                ? 'Refreshing...'
                : status === 'complete'
                ? 'Updated'
                : status === 'ready'
                ? 'Release to refresh'
                : 'Pull to refresh'}
            </span>
          </div>
        </motion.div>
      )}

      {/* Custom Indicator Slot */}
      {pullIndicator && pullIndicator(pullState)}

      {/* Draggable Card Content Body Driven by Mass Spring */}
      <motion.div
        style={{ y: prefersReducedMotion ? 0 : smoothTranslateY }}
        className="w-full relative z-10 will-change-transform"
      >
        {children || (
          <FinancialStatsCard
            dataMap={demoValues}
            isRefreshing={status === 'refreshing'}
            showMetrics
          />
        )}
      </motion.div>

      {/* Accessible screen-reader fallback button */}
      <button
        type="button"
        onClick={executeRefresh}
        disabled={disabled || status === 'refreshing'}
        className="sr-only"
      >
        Refresh financial statistics
      </button>
    </div>
  );
};

export default PullToRefresh;
