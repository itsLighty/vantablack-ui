"use client";

import React, {
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  EASE_OUT,
  clamp,
  cx,
  defaultFormat,
  useDismissOutside,
  useElementWidth,
} from "../../lib/chart-primitives";
import { pctText } from "../../lib/dashboard-chart-utils";
import { useMotionHold } from "../../lib/motion-hold";

/* -------------------------------------------------------------------------- */
/*  StatCard / StatGrid                                                       */
/*                                                                            */
/*  KPI tiles with a count-up value, a delta pill, and a scrubable sparkline. */
/*  Hand-written pixel-grid SVG · measures its own container.                  */
/* -------------------------------------------------------------------------- */

export interface StatCardProps {
  label: string;
  /** The headline number (usually the latest point of `trend`) */
  value: number;
  /** Points for the sparkline, oldest → newest */
  trend: number[];
  /** Names for each trend point, shown while scrubbing (e.g. "Oct 12") */
  trendLabels?: string[];
  /** Previous-period value → the delta is computed from it */
  previous?: number;
  /** …or give the delta in percent directly */
  delta?: number;
  /** Which direction is good news. Use "down" for churn, latency, costs */
  goodWhen?: "up" | "down";
  /** Text under the number, e.g. "vs last 30 days" */
  period?: string;
  format?: (n: number) => string;
  color?: string;
  animated?: boolean;
  className?: string;
  /**
   * Hold still: no count-up and no blinking latest point. Also automatic under
   * prefers-reduced-motion or when the page sets data-motion-paused on <html>.
   */
  paused?: boolean;
}

export function StatCard({
  label,
  value,
  trend,
  trendLabels,
  previous,
  delta,
  goodWhen = "up",
  period = "vs previous period",
  format = defaultFormat,
  // neutral Ore grey by default; pass one Ore accent when the card needs one
  color = "#ebe3cb",
  animated = true,
  className = "",
  paused = false,
}: StatCardProps) {
  const hold = useMotionHold(paused);
  const reduce = useReducedMotion() || hold;
  const anim = animated && !reduce;
  const uid = useId().replace(/:/g, "");
  const [boxRef, width] = useElementWidth<HTMLDivElement>(220);
  const svgRef = useRef<SVGSVGElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  useDismissOutside(cardRef, active !== null, useCallback(() => setActive(null), []));

  const n = trend.length;
  const H = 52, padX = 0, padT = 8, padB = 6;
  const min = n ? Math.min(...trend) : 0;
  const span = (n ? Math.max(...trend) : 1) - min || 1;
  const stepX = n > 1 ? (width - padX * 2) / (n - 1) : 0;
  const pts = trend.map((v, i) => [padX + i * stepX, padT + (1 - (v - min) / span) * (H - padT - padB)] as [number, number]);

  const pct =
    delta ??
    (previous !== undefined && previous !== 0
      ? ((value - previous) / Math.abs(previous)) * 100
      : n > 1 && trend[0] !== 0
        ? ((trend[n - 1] - trend[0]) / Math.abs(trend[0])) * 100
        : 0);
  const rounded = Math.round(pct * 10) / 10;
  const good = rounded === 0 ? null : goodWhen === "up" ? rounded > 0 : rounded < 0;

  /* number: counts up on mount, follows the scrubber afterwards */
  const fmt = useRef(format);
  fmt.current = format;
  const shown = useMotionValue(anim ? 0 : value);
  const text = useTransform(shown, (v) => fmt.current(v));
  const mounted = useRef(false);
  useEffect(() => {
    const target = active === null ? value : trend[active];
    const intro = !mounted.current;
    mounted.current = true;
    const c = animate(shown, target, { duration: reduce ? 0 : intro ? 1.1 : 0.22, ease: EASE_OUT });
    return () => c.stop();
  }, [active, value, trend, shown, reduce]);

  /* scrub cursor */
  const curX = useSpring(0, { stiffness: 600, damping: 44, mass: 0.5 });
  const curY = useSpring(0, { stiffness: 600, damping: 44, mass: 0.5 });
  const seen = useRef(false);
  useEffect(() => {
    if (active === null || !pts[active]) {
      seen.current = false;
      return;
    }
    const [px, py] = pts[active];
    if (!seen.current) {
      curX.jump(px);
      curY.jump(py);
      seen.current = true;
    } else {
      curX.set(px);
      curY.set(py);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, width, curX, curY]);

  const move = (e: React.PointerEvent) => {
    if (n < 2 || !svgRef.current) return;
    const box = svgRef.current.getBoundingClientRect();
    setActive(clamp(Math.round((e.clientX - box.left - padX) / stepX), 0, n - 1));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") setActive((a) => clamp((a ?? n - 2) + 1, 0, n - 1));
    else if (e.key === "ArrowLeft") setActive((a) => clamp((a ?? n) - 1, 0, n - 1));
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  };

  const sub = active === null ? period : (trendLabels?.[active] ?? `Point ${active + 1}`);

  /* Pixel sparkline: points snapped to the 2px GUI grid, the line drawn as
     square 2px pixels (Bresenham), the area as a dithered checkerboard. */
  const GP = 2;
  const snap = (v: number) => Math.round(v / GP) * GP;
  const linePixels: string[] = [];
  const columns = new Map<number, number>(); // x → highest (smallest) y of the line
  for (let i = 0; i < n - 1; i++) {
    let x0 = Math.round(pts[i][0] / GP), y0 = Math.round(pts[i][1] / GP);
    const x1 = Math.round(pts[i + 1][0] / GP), y1 = Math.round(pts[i + 1][1] / GP);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (let guard = 0; guard < 2048; guard++) {
      linePixels.push(`M${x0 * GP} ${y0 * GP}h${GP}v${GP}h-${GP}Z`);
      const prev = columns.get(x0);
      if (prev === undefined || y0 < prev) columns.set(x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  const linePath = linePixels.join("");
  const areaPath = Array.from(columns, ([x, y]) => `M${x * GP} ${(y + 1) * GP}h${GP}V${H}h-${GP}Z`).join("");
  const last = n ? [snap(pts[n - 1][0]), snap(pts[n - 1][1])] : [0, 0];
  const curXs = useTransform(curX, snap);
  const curYs = useTransform(curY, snap);
  const curLineX = useTransform(curXs, (v) => v + 1);
  const curRectX = useTransform(curXs, (v) => v - 3);
  const curRectY = useTransform(curYs, (v) => v - 3);

  const deltaText = `${rounded > 0 ? "+" : rounded < 0 ? "-" : ""}${pctText(Math.abs(rounded))}`;

  return (
    <div
      ref={cardRef}
      tabIndex={0}
      role="group"
      aria-label={`${label}: ${format(value)}, ${rounded > 0 ? "up" : rounded < 0 ? "down" : "unchanged"} ${pctText(Math.abs(rounded))}`}
      onPointerMove={move}
      onPointerDown={move}
      onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
      onKeyDown={onKey}
      onBlur={() => setActive(null)}
      className={`group relative min-w-0 select-none overflow-hidden mc-popup pt-2 text-mc-50 outline-none focus-visible:mc-field-highlighted ${className}`}
    >
      <p className="truncate px-1 text-base leading-5 text-mc-300">{label}</p>

      <p className="mt-2 px-1 text-2xl leading-9 tabular-nums text-mc-50 truncate">
        <motion.span>{text}</motion.span>
      </p>
      <div className="mt-1 flex items-start justify-between gap-2 px-1 text-base leading-5">
        <p className="min-w-0 truncate text-mc-300">{sub}</p>
        {/* delta in Ore pastels: green = good news, red = bad news */}
        <span
          className={cx(
            "shrink-0 tabular-nums",
            good === null && "text-mc-300",
            good === true && "text-mc-green",
            good === false && "text-mc-red",
          )}
        >
          {deltaText}
        </span>
      </div>

      <div ref={boxRef} className="mt-4" style={{ height: H }}>
        {n > 1 && (
          <svg
            ref={svgRef}
            width={width}
            height={H}
            role="img"
            aria-label={`${label} trend from ${format(trend[0])} to ${format(trend[n - 1])}`}
            className="block overflow-visible"
            shapeRendering="crispEdges"
          >
            <defs>
              {/* 1-GUI-px checkerboard: the pixel-art way to draw a translucent fill */}
              <pattern id={`${uid}-d`} width={4} height={4} patternUnits="userSpaceOnUse">
                <rect x={0} y={0} width={2} height={2} fill={color} />
                <rect x={2} y={2} width={2} height={2} fill={color} />
              </pattern>
              {/* draw-in: a left-to-right reveal (replaces the pathLength stroke) */}
              <clipPath id={`${uid}-c`}>
                <motion.rect
                  x={0}
                  y={-8}
                  height={H + 16}
                  initial={anim ? { width: 0 } : false}
                  animate={{ width: width + 8 }}
                  transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.15 }}
                />
              </clipPath>
            </defs>
            <g clipPath={`url(#${uid}-c)`}>
              <motion.path
                d={areaPath}
                fill={`url(#${uid}-d)`}
                opacity={0.5}
                initial={anim ? { opacity: 0 } : false}
                animate={{ opacity: 0.5 }}
                transition={{ duration: 0.8, delay: 0.5 }}
              />
              <path d={linePath} fill={color} />
            </g>
            {/* latest point: a 3-GUI-px square that blinks */}
            <g style={{ opacity: active === null ? 1 : 0 }}>
              {anim && (
                <motion.rect
                  x={last[0] - 5}
                  y={last[1] - 5}
                  width={12}
                  height={12}
                  fill="none"
                  stroke={color}
                  strokeWidth={2}
                  animate={{ opacity: [1, 1, 0, 0] }}
                  transition={{ repeat: Infinity, duration: 1.8, times: [0, 0.5, 0.5, 1], ease: "linear" }}
                />
              )}
              <rect x={last[0] - 2} y={last[1] - 2} width={6} height={6} fill={color} />
            </g>
            {/* scrubber */}
            <motion.g initial={false} animate={{ opacity: active === null ? 0 : 1 }} transition={{ duration: 0.12 }}>
              <motion.line y1={0} y2={H} x1={curLineX} x2={curLineX} stroke="#dcd1bc" strokeWidth={2} strokeDasharray="2 2" />
              <motion.rect x={curRectX} y={curRectY} width={8} height={8} fill={color} stroke="#fbf9de" strokeWidth={2} />
            </motion.g>
          </svg>
        )}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {active !== null ? `${trendLabels?.[active] ?? `Point ${active + 1}`}: ${format(trend[active])}` : ""}
      </p>
    </div>
  );
}

export function StatGrid({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`grid gap-2 sm:gap-4 ${className}`}
      style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))" }}
    >
      {children}
    </div>
  );
}
