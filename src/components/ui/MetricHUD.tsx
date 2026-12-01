'use client';

import React, { useState, useMemo, useRef, useId, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, Activity, Copy, Check } from 'lucide-react';
import { cn, copyToClipboard } from '../../lib/utils';
import { copyMessage, useAnnounce } from '../../lib/use-announce';
import { motionTransitions } from '../../lib/motion-tokens';

export type MetricTrend = 'up' | 'down' | 'neutral';

export interface MetricDelta {
  value: string;
  trend: MetricTrend;
  isPositiveGood?: boolean;
}

export interface MetricItem {
  id: string;
  label: string;
  value: string;
  unit?: string;
  delta: MetricDelta;
  timeSeries: Record<string, number[]>;
  status?: 'normal' | 'warning' | 'critical';
  description?: string;
}

export interface MetricHUDProps extends React.HTMLAttributes<HTMLDivElement> {
  metrics: MetricItem[];
  timeRanges?: string[];
  defaultTimeRange?: string;
  className?: string;
}

// Sparkline surface height in CSS px (even, so it maps to whole GUI pixels).
const PLOT_H = 104;

export const MetricHUD: React.FC<MetricHUDProps> = ({
  metrics = [],
  timeRanges = ['1h', '24h', '7d', '30d'],
  defaultTimeRange = '24h',
  className,
  style,
  ...props
}) => {
  const [selectedMetricId, setSelectedMetricId] = useState<string>(metrics[0]?.id || '');
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>(defaultTimeRange);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { announce, region } = useAnnounce();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const plotRef = useRef<HTMLDivElement | null>(null);
  const hudId = useId();

  // The sparkline is drawn in GUI pixels (1 unit = 2 CSS px), so it needs the real width.
  const [plotW, setPlotW] = useState(400);
  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setPlotW(Math.max(40, Math.floor(e.contentRect.width / 2) * 2)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const activeMetric = useMemo(() => {
    return metrics.find((m) => m.id === selectedMetricId) || metrics[0];
  }, [metrics, selectedMetricId]);

  const activeData = useMemo(() => {
    if (!activeMetric) return [];
    const series = activeMetric.timeSeries[selectedTimeRange];
    if (series && series.length > 0) return series;
    const firstKey = Object.keys(activeMetric.timeSeries)[0];
    return firstKey ? activeMetric.timeSeries[firstKey] : [];
  }, [activeMetric, selectedTimeRange]);

  const minVal = useMemo(() => Math.min(...activeData, 0), [activeData]);
  const maxVal = useMemo(() => Math.max(...activeData, 1), [activeData]);

  // Pixel sparkline: points in GUI px, then one 1-GUI-px column per x joined
  // vertically into an unbroken staircase, with a flat translucent fill below.
  const gw = plotW / 2;
  const gh = PLOT_H / 2;
  const { pathD, areaD, points } = useMemo(() => {
    if (activeData.length < 2) {
      return { pathD: '', areaD: '', points: [] as { x: number; y: number; val: number }[] };
    }

    const padding = 4;
    const usableHeight = gh - padding * 2;
    const usableWidth = gw - padding * 2;

    const pts = activeData.map((val, idx) => {
      const x = Math.round(padding + (idx / (activeData.length - 1)) * usableWidth);
      const normalizedY = (val - minVal) / (maxVal - minVal || 1);
      const y = Math.round(gh - padding - normalizedY * usableHeight);
      return { x, y, val };
    });

    let d = '';
    let area = '';
    let prev: number | null = null;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      for (let x = a.x; x < b.x || (i === pts.length - 2 && x === b.x); x++) {
        const y = Math.round(a.y + ((x - a.x) / (b.x - a.x || 1)) * (b.y - a.y));
        const top = prev === null ? y : Math.min(prev, y);
        const bot = prev === null ? y : Math.max(prev, y);
        d += `M${x} ${top}h1v${bot - top + 1}h-1z`;
        area += `M${x} ${y + 1}h1v${gh - y - 1}h-1z`;
        prev = y;
      }
    }

    return { pathD: d, areaD: area, points: pts };
  }, [activeData, minVal, maxVal, gw, gh]);

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current || points.length === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const relativeX = (clientX / rect.width) * gw;

    let closestIdx = 0;
    let closestDist = Infinity;
    points.forEach((pt, i) => {
      const dist = Math.abs(pt.x - relativeX);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    });

    setHoverIndex(closestIdx);
  };

  const handleCopyStat = async (e: React.MouseEvent, val: string, id: string, label: string) => {
    e.stopPropagation();
    const ok = await copyToClipboard(val);
    announce(copyMessage(ok, `${label} ${val.trim()}`));
    if (!ok) return;
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const renderTrendIcon = (delta: MetricDelta) => {
    if (delta.trend === 'up') return <TrendingUp className="size-6 shrink-0" />;
    if (delta.trend === 'down') return <TrendingDown className="size-6 shrink-0" />;
    return <Minus className="size-6 shrink-0" />;
  };

  // Meaning only through §-colours: green good, red bad, grey neutral.
  const getDeltaStyle = (delta: MetricDelta) => {
    const isGood = delta.isPositiveGood !== false;
    if (delta.trend === 'up') {
      return isGood ? 'text-mc-green' : 'text-mc-red';
    }
    if (delta.trend === 'down') {
      return isGood ? 'text-mc-red' : 'text-mc-green';
    }
    return 'text-mc-300';
  };

  const getStatusIndicator = (status?: 'normal' | 'warning' | 'critical') => {
    switch (status) {
      case 'critical':
        return <span className="size-2 shrink-0 bg-mc-red animate-pulse" />;
      case 'warning':
        return <span className="size-2 shrink-0 bg-mc-yellow" />;
      case 'normal':
      default:
        return <span className="size-2 shrink-0 bg-mc-green" />;
    }
  };

  const hoveredPoint = hoverIndex !== null && points[hoverIndex] ? points[hoverIndex] : null;

  return (
    <div
      role="region"
      aria-label="Developer telemetry and metrics HUD"
      className={cn(
        // Ore popup: #4d3b45 header strip, #2a1d24 body with 20px padding.
        'mc-popup-frame w-full text-mc-50 overflow-hidden',
        className
      )}
      style={style}
      {...props}
    >
      {region}
      {/* HUD Header Strip (Ore 47px): Title + Status; the range picker sits in the body */}
      <div className="mc-popup-header flex min-h-[47px] items-center px-[14px] py-[6px]">
        <div className="flex min-w-0 items-center gap-3">
          <Activity className="size-6 shrink-0 text-mc-50" />
          <h3 className="text-base font-normal text-mc-50 truncate">System Telemetry HUD</h3>
          {getStatusIndicator(activeMetric?.status)}
        </div>
      </div>

      <div className="mc-popup-body">
        {/* Time Range Selector: Ore selectable group — stone options joined at one unit; current = sunk gold + ivory line */}
      <div className="mb-4 flex items-center self-start" role="tablist" aria-label="Time range">
        {timeRanges.map((range, i) => {
          const isSelected = selectedTimeRange === range;
          return (
            <button
              key={range}
              type="button"
              role="tab"
              aria-selected={isSelected}
              id={`${hudId}-tab-${range}`}
              onClick={() => setSelectedTimeRange(range)}
              className={cn(
                'mc-button mc-selectable relative h-[54px] min-w-14 px-3 text-base leading-5 cursor-pointer whitespace-nowrap focus-visible:z-10',
                i > 0 && '-ml-[2px]',
                isSelected ? 'mc-button-current z-[1]' : 'mc-button-general'
              )}
            >
              <span>{range}</span>
            </button>
          );
        })}
      </div>
      <p className="text-base text-mc-300 mb-4">Live hardware-accelerated telemetry</p>

      {/* Metrics: Ore list; the chosen entry is the Ore navbar selected face (mc-selected) */}
      <div className="mc-list grid grid-cols-1 sm:grid-cols-3 gap-2 p-1 mb-5" role="listbox" aria-label="Metrics">
        {metrics.map((m) => {
          const isSelected = selectedMetricId === m.id;
          return (
            <div
              key={m.id}
              role="option"
              aria-selected={isSelected}
              onClick={() => setSelectedMetricId(m.id)}
              className={cn(
                'min-w-0 px-3 py-2 cursor-pointer relative flex flex-col justify-between',
                isSelected && 'mc-selected'
              )}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-base text-mc-300 truncate">{m.label}</span>
                <button
                  type="button"
                  onClick={(e) => handleCopyStat(e, `${m.value} ${m.unit || ''}`, m.id, m.label)}
                  className="size-11 -m-[10px] shrink-0 flex items-center justify-center text-mc-300 hover:text-mc-50 hover:bg-white/10 cursor-pointer focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50"
                  title="Copy value"
                  aria-label={`Copy ${m.label}`}
                >
                  {copiedId === m.id ? (
                    <Check className="size-6 text-mc-50" />
                  ) : (
                    <Copy className="size-6" />
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-x-2">
                <div className="flex items-baseline gap-2 min-w-0">
                  <span className="text-2xl font-normal tabular-nums text-mc-50">{m.value}</span>
                  {m.unit && <span className="text-base text-mc-300">{m.unit}</span>}
                </div>

                <span
                  className={cn(
                    'inline-flex items-center gap-1 text-base tabular-nums',
                    getDeltaStyle(m.delta)
                  )}
                >
                  {renderTrendIcon(m.delta)}
                  <span>{m.delta.value}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Interactive Sparkline surface (black well) */}
      {activeMetric && (
        <div className="mc-slot p-3 pt-4 relative">
          {/* Sparkline Header & Scrub value display */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base text-mc-50 truncate">{activeMetric.label}</span>
              <span className="text-base text-mc-300 shrink-0">({selectedTimeRange})</span>
            </div>

            <div className="text-right">
              {hoveredPoint ? (
                <span className="text-base text-mc-50 tabular-nums">
                  Indexed: {hoveredPoint.val.toFixed(1)} {activeMetric.unit || ''}
                </span>
              ) : (
                <span className="text-base text-mc-300">Hover to inspect values</span>
              )}
            </div>
          </div>

          {/* Pixel sparkline */}
          <div ref={plotRef} className="relative w-full" style={{ height: PLOT_H }}>
            <svg
              ref={svgRef}
              width={plotW}
              height={PLOT_H}
              viewBox={`0 0 ${gw} ${gh}`}
              shapeRendering="crispEdges"
              className="block cursor-crosshair overflow-visible"
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setHoverIndex(null)}
            >
              <defs>
                <clipPath id={`reveal-${hudId}`}>
                  {/* Draw-on reveal, left to right (replaces the pathLength sweep) */}
                  <motion.rect
                    key={`${activeMetric.id}-${selectedTimeRange}`}
                    x={0}
                    y={0}
                    height={gh}
                    initial={{ width: 0 }}
                    animate={{ width: gw }}
                    transition={motionTransitions.springGentle}
                  />
                </clipPath>
              </defs>

              <g clipPath={`url(#reveal-${hudId})`}>
                {/* Area Under Curve */}
                {areaD && <path d={areaD} fill="#392a32" />}
                {/* Line */}
                {pathD && <path d={pathD} fill="#89afff" />}
              </g>

              {/* Interactive Scrub Hover Line and Indicator Block */}
              {hoveredPoint && (
                <g>
                  <line
                    x1={hoveredPoint.x + 0.5}
                    y1="0"
                    x2={hoveredPoint.x + 0.5}
                    y2={gh}
                    stroke="#fbf9de"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                  <rect x={hoveredPoint.x - 2} y={hoveredPoint.y - 2} width={5} height={5} fill="#120c10" />
                  <rect x={hoveredPoint.x - 1} y={hoveredPoint.y - 1} width={3} height={3} fill="#89afff" />
                </g>
              )}
            </svg>
          </div>

          {/* Min & Max Labels */}
          <div className="mc-separator-top mt-3" aria-hidden="true" />
          <div className="flex items-center justify-between pt-2 text-base text-mc-300 tabular-nums">
            <span>Min: {minVal.toFixed(1)}</span>
            <span>Max: {maxVal.toFixed(1)}</span>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
