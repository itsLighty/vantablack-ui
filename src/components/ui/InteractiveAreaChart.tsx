"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

/* -------------------------------------------------------------------------- */
/*  Interactive Area Chart — hand-written SVG, no chart library                */
/*  Deps: react 19, framer-motion, tailwindcss.                                */
/*                                                                            */
/*  Ore UI edition: the line is a stair-stepped run of 2px Ore units, the     */
/*  area is a gold 2px dither (no alpha, no gradient), markers are      */
/*  squares, the tooltip is the Ore tooltip and the range switch is an Ore    */
/*  selectable-button group (sunken gold current choice).                    */
/* -------------------------------------------------------------------------- */

export type ChartPoint = { date: number; value: number }; // date = UTC ms
export type AreaChartData = Record<string, ChartPoint[]>;

export interface InteractiveAreaChartProps {
  data?: AreaChartData;
  defaultRange?: string;
  title?: string;
  height?: number;
  className?: string;
}

const N = 72; // every dataset is resampled to N points so ranges can morph 1:1
const PAD = { t: 48, r: 12, b: 28, l: 72 };
const TIP_W = 168; // Ore tooltip width
const GP = 2; // one GUI pixel
const COL = 2 * GP; // the line is sampled every 2 GUI px
const snap = (v: number) => Math.round(v / GP) * GP;
const LINE = "#ebcd92";
const FILL = "#be9a6e";
const GRID = "#2a1d24";
const MUTED = "#dcd1bc";
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

/* ------------------------------- Demo data --------------------------------- */

const DAY = 86_400_000;
const END = Date.UTC(2026, 9, 13);

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeSeries(n: number, seed: number, start: number, drift: number, vol: number): ChartPoint[] {
  const r = rng(seed);
  let v = start;
  return Array.from({ length: n }, (_, i) => {
    v += drift + (r() - 0.5) * vol + Math.sin(i / (n / 6)) * vol * 0.15;
    v = Math.max(v, start * 0.4);
    return { date: END - (n - 1 - i) * DAY, value: Math.round(v) };
  });
}

export const DEFAULT_AREA_CHART_DATA: AreaChartData = {
  "7D": makeSeries(7, 11, 11800, 180, 900),
  "30D": makeSeries(30, 7, 9200, 95, 1100),
  "1Y": makeSeries(365, 3, 4200, 28, 700),
};

/* --------------------------------- Maths ----------------------------------- */

// Catmull-Rom sample so sparse datasets (7 points) resample smoothly
function spline(v: number[], pos: number) {
  const n = v.length;
  if (n === 1) return v[0];
  const i = Math.min(Math.floor(pos), n - 2);
  const t = pos - i;
  const p0 = v[Math.max(i - 1, 0)];
  const p1 = v[i];
  const p2 = v[i + 1];
  const p3 = v[Math.min(i + 2, n - 1)];
  return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
}

function niceScale(min: number, max: number, count = 4) {
  const raw = ((max - min) || 1) / (count - 1);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(v);
  return { lo, hi, ticks };
}

function buildModel(data: AreaChartData) {
  const out: Record<string, { pts: ChartPoint[]; ny: Float64Array; lo: number; hi: number; ticks: number[] }> = {};
  for (const [key, pts] of Object.entries(data)) {
    const vals = pts.map((p) => p.value);
    const { lo, hi, ticks } = niceScale(Math.min(...vals), Math.max(...vals));
    const ny = new Float64Array(N);
    for (let k = 0; k < N; k++) ny[k] = (spline(vals, (k / (N - 1)) * (vals.length - 1)) - lo) / (hi - lo);
    out[key] = { pts, ny, lo, hi, ticks };
  }
  return out;
}

const fmtFull = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const fmtCompact = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 });
const fmtTip = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const axisFmt = (len: number, isNarrow = false) =>
  new Intl.DateTimeFormat(
    "en-US",
    len <= 10
      ? { weekday: "short", timeZone: "UTC" }
      : isNarrow
        ? { month: "numeric", day: "numeric", timeZone: "UTC" }
        : len <= 60
          ? { month: "short", day: "numeric", timeZone: "UTC" }
          : { month: "short", timeZone: "UTC" },
  );

/* -------------------------------- Component -------------------------------- */

export function InteractiveAreaChart({
  data = DEFAULT_AREA_CHART_DATA,
  defaultRange = "30D",
  title = "Revenue",
  height = 280,
  className = "",
}: InteractiveAreaChartProps) {
  const uid = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const model = useMemo(() => buildModel(data), [data]);
  const keys = Object.keys(model);

  const [range, setRange] = useState(keys.includes(defaultRange) ? defaultRange : keys[0]);
  const [hover, setHover] = useState<number | null>(null);
  const [width, setWidth] = useState(0);

  const wrapRef = useRef<HTMLDivElement>(null);
  const fromRef = useRef<Float64Array>(model[range].ny);
  const toRef = useRef<Float64Array>(model[range].ny);
  const morphCtl = useRef<{ stop: () => void } | null>(null);
  const started = useRef(false);
  const lastHover = useRef(0);

  const t = useMotionValue(1); // morph progress between datasets
  const ver = useMotionValue(0); // bumps on every range change
  const wMV = useMotionValue(0);
  const reveal = useMotionValue(reduce ? 1 : 0); // intro draw progress
  const cx = useMotionValue(0);
  const cxS = useSpring(cx, { stiffness: 520, damping: 42, mass: 0.6 });

  const innerH = height - PAD.t - PAD.b;
  const bottom = PAD.t + innerH;
  const yPx = (n: number) => PAD.t + (1 - n) * innerH;
  const disp = (k: number) => {
    const a = fromRef.current[k];
    return a + (toRef.current[k] - a) * t.get();
  };
  const sampleY = (frac: number) => {
    const k = clamp(frac, 0, 1) * (N - 1);
    const i = Math.min(Math.floor(k), N - 2);
    const a = disp(i);
    return yPx(a + (disp(i + 1) - a) * (k - i));
  };

  // Stair-stepped pixel line: one sample per 2 GUI px column, y snapped to the grid.
  const stepPath = (w: number) => {
    const iw = Math.max(COL, w - PAD.l - PAD.r);
    const cols = Math.max(1, Math.floor(iw / COL));
    let d = `M${PAD.l} ${snap(sampleY(0))}`;
    for (let c = 1; c <= cols; c++) d += `H${PAD.l + c * COL}V${snap(sampleY(c / cols))}`;
    return { d, end: PAD.l + cols * COL };
  };
  const lineD = useTransform([t, wMV, ver], () => {
    const w = wMV.get();
    return w ? stepPath(w).d : "M0 0";
  });
  const areaD = useTransform([t, wMV, ver], () => {
    const w = wMV.get();
    if (!w) return "M0 0";
    const { d } = stepPath(w);
    return `${d}V${bottom}H${PAD.l}Z`;
  });
  const clipW = useTransform([reveal, wMV], ([r, w]: number[]) =>
    r >= 0.999 ? w : PAD.l + Math.max(0, w - PAD.l - PAD.r) * r,
  );
  const leadX = useTransform([reveal, wMV], ([r, w]: number[]) => snap(PAD.l + Math.max(0, w - PAD.l - PAD.r) * r) - 3 * GP / 2);
  const leadY = useTransform([reveal, t, wMV, ver], ([r]: number[]) => snap(sampleY(r)) - GP);
  const leadO = useTransform(reveal, [0, 0.02, 0.96, 1], [0, 1, 1, 0]);
  const dotY = useTransform([cxS, t, wMV, ver], ([c]: number[]) =>
    snap(sampleY((c - PAD.l) / Math.max(1, wMV.get() - PAD.l - PAD.r))) - 4 * GP / 2 + GP / 2,
  );
  const cxSnap = useTransform(cxS, (c: number) => snap(c));
  const dotX = useTransform(cxS, (c: number) => snap(c) - 4 * GP / 2 + GP / 2);
  const crossX = useTransform(cxSnap, (c: number) => c - GP / 2);
  const tipX = useTransform([cxS, wMV], ([c, w]: number[]) => snap(clamp(c - TIP_W / 2, 0, Math.max(0, w - TIP_W))));

  // Track width + start the intro draw once we know it
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const initialW = Math.round(el.getBoundingClientRect().width || el.offsetWidth || 500);
    if (initialW > 0 && width === 0) {
      setWidth(initialW);
      wMV.set(initialW);
      if (!started.current) {
        started.current = true;
        if (reduce) reveal.set(1);
        else animate(reveal, 1, { duration: 1.1, ease: EASE_IN_OUT });
      }
    }

    if (typeof ResizeObserver === "undefined") return;

    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width || initialW);
      if (w > 0) {
        setWidth(w);
        wMV.set(w);
        if (!started.current) {
          started.current = true;
          if (reduce) reveal.set(1);
          else animate(reveal, 1, { duration: 1.1, ease: EASE_IN_OUT });
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const m = model[range];
  const len = m.pts.length;

  // Morph: interruptible — always starts from what's currently on screen
  const changeRange = (next: string) => {
    if (next === range) return;
    morphCtl.current?.stop();
    const e = t.get();
    const cur = new Float64Array(N);
    for (let k = 0; k < N; k++) cur[k] = fromRef.current[k] + (toRef.current[k] - fromRef.current[k]) * e;
    fromRef.current = cur;
    toRef.current = model[next].ny;
    t.set(0);
    ver.set(ver.get() + 1);
    morphCtl.current = animate(t, 1, { duration: reduce ? 0 : 0.55, ease: EASE_IN_OUT });
    setRange(next);
    setHover(null);
  };

  // Scrubbing: snap to the nearest real data point, spring the visuals
  const moveTo = (idx: number) => {
    const iw = Math.max(1, width - PAD.l - PAD.r);
    const target = PAD.l + (len > 1 ? idx / (len - 1) : 0.5) * iw;
    cx.set(target);
    if (hover === null) cxS.jump(target); // don't sweep in from the left on first hover
    lastHover.current = idx;
    setHover(idx);
  };
  const onScrub = (e: React.PointerEvent<SVGRectElement>) => {
    const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
    const frac = clamp((e.clientX - box.left - PAD.l) / Math.max(1, width - PAD.l - PAD.r), 0, 1);
    moveTo(Math.round(frac * (len - 1)));
  };

  const shown = m.pts[hover ?? len - 1];
  const tipPt = m.pts[Math.min(lastHover.current, len - 1)];
  const delta = (shown.value - m.pts[0].value) / m.pts[0].value;
  const isNarrow = width > 0 && width < 380;
  const axis = axisFmt(len, isNarrow);
  const labelCount = isNarrow ? 3 : width < 520 ? 4 : 5;
  const xLabels = [...new Set(
    Array.from({ length: labelCount }, (_, j) => Math.round((j / (labelCount - 1)) * (len - 1)))
  )];

  return (
    <div className={`w-full ${className}`}>
      {/* Header */}
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          {title && <p className="mb-1 text-base leading-5 text-mc-300">{title}</p>}
          <p className="text-2xl font-normal text-mc-50">
            {fmtFull.format(shown.value)}
          </p>
          <p className={`mt-1 text-base leading-5 ${delta >= 0 ? "text-mc-green" : "text-mc-red"}`}>
            {delta >= 0 ? "+" : ""}
            {(delta * 100).toFixed(1)}%{" "}
            <span className="text-mc-300">
              {hover !== null ? fmtTip.format(shown.date) : `last ${range}`}
            </span>
          </p>
        </div>

        <div role="tablist" aria-label="Range" className="flex shrink-0 self-start p-[2px]">
          {keys.map((k, i) => (
            <button
              key={k}
              role="tab"
              type="button"
              aria-selected={k === range}
              onClick={() => changeRange(k)}
              className={`mc-button mc-selectable h-[54px] min-w-[56px] px-3 text-base leading-5 ${i > 0 ? "-ml-[2px]" : ""} ${
                k === range ? "mc-button-current" : "mc-button-general"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div ref={wrapRef} className="relative" style={{ height }}>
        {width > 0 && (
          <>
            <svg
              width={width}
              height={height}
              role="img"
              tabIndex={0}
              aria-label={`${title}, last ${range}: from ${fmtFull.format(m.pts[0].value)} to ${fmtFull.format(m.pts[len - 1].value)}. Use left and right arrow keys to inspect values.`}
              shapeRendering="crispEdges"
              className="block select-none text-base outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-mc-50"
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                  e.preventDefault();
                  moveTo(clamp((hover ?? len - 1) + (e.key === "ArrowRight" ? 1 : -1), 0, len - 1));
                } else if (e.key === "Escape") setHover(null);
              }}
              onBlur={() => setHover(null)}
            >
              <defs>
                {/* 2px checkerboard dither (gold ramp) instead of a translucent gradient */}
                <pattern id={`${uid}-fill`} width={2 * GP} height={2 * GP} patternUnits="userSpaceOnUse">
                  <rect x={0} y={0} width={GP} height={GP} fill={FILL} />
                  <rect x={GP} y={GP} width={GP} height={GP} fill={FILL} />
                </pattern>
                <clipPath id={`${uid}-clip`}>
                  <motion.rect x={0} y={0} height={height} width={clipW} />
                </clipPath>
              </defs>

              {/* Grid + axes: crossfade per range */}
              <AnimatePresence>
                <motion.g
                  key={range}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                >
                  {m.ticks.map((v) => {
                    const y = yPx((v - m.lo) / (m.hi - m.lo));
                    return (
                      <g key={v}>
                        <rect x={PAD.l} width={Math.max(0, width - PAD.l - PAD.r)} y={snap(y) - GP / 2} height={GP} fill={GRID} />
                        <text
                          x={PAD.l - 8}
                          y={snap(y) + 6}
                          textAnchor="end"
                          fill={MUTED}
                          style={{ color: MUTED }}
                        >
                          {fmtCompact.format(v)}
                        </text>
                      </g>
                    );
                  })}
                  {xLabels.map((idx, j) => (
                    <text
                      key={idx}
                      x={snap(PAD.l + (idx / (len - 1)) * (width - PAD.l - PAD.r))}
                      y={height - 6}
                      textAnchor={j === 0 ? "start" : j === xLabels.length - 1 ? "end" : "middle"}
                      fill={MUTED}
                      style={{ color: MUTED }}
                    >
                      {axis.format(m.pts[idx].date)}
                    </text>
                  ))}
                </motion.g>
              </AnimatePresence>

              {/* Area + line (revealed left→right on load) */}
              <g clipPath={`url(#${uid}-clip)`}>
                <motion.path d={areaD} fill={`url(#${uid}-fill)`} />
                <motion.path
                  d={lineD}
                  fill="none"
                  stroke={LINE}
                  strokeWidth={GP}
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                />
              </g>
              {/* leading "pen" while the line draws in: a 3×3 GUI px square */}
              <motion.rect x={leadX} y={leadY} width={3 * GP} height={3 * GP} fill="#fbf9de" style={{ opacity: leadO }} />

              {/* Crosshair + dot */}
              <motion.g
                initial={false}
                animate={{ opacity: hover !== null ? 1 : 0 }}
                transition={{ duration: 0.15, ease: EASE_OUT }}
                pointerEvents="none"
              >
                <motion.rect
                  x={crossX}
                  y={PAD.t - 6}
                  width={GP}
                  height={bottom - PAD.t + 6}
                  fill="#6e5c66"
                />
                {/* marker: #120c10 4×4-unit square with a white 1-unit frame */}
                <motion.rect
                  x={dotX}
                  y={dotY}
                  width={4 * GP}
                  height={4 * GP}
                  fill="#120c10"
                  stroke="#fbf9de"
                  strokeWidth={GP}
                />
              </motion.g>

              {/* Pointer surface */}
              <rect
                x={0}
                y={0}
                width={width}
                height={height}
                fill="transparent"
                style={{ touchAction: "pan-y", cursor: "crosshair" }}
                onPointerMove={onScrub}
                onPointerDown={onScrub}
                onPointerLeave={() => setHover(null)}
              />
            </svg>

            {/* Tooltip */}
            <motion.div
              className="mc-tooltip pointer-events-none absolute left-0 top-0 whitespace-nowrap text-base leading-5"
              style={{ x: tipX, width: TIP_W }}
              initial={false}
              animate={{ opacity: hover !== null ? 1 : 0 }}
              transition={{ duration: 0.15, ease: EASE_OUT }}
            >
              <p className="mb-1 text-mc-50">{fmtFull.format(tipPt.value)}</p>
              <p className="text-mc-300">{fmtTip.format(tipPt.date)}</p>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}

export default InteractiveAreaChart;
