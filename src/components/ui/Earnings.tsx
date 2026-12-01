"use client";

import React, {
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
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

/* -------------------------------------------------------------------------- */
/*  Earnings — "how much did I make, and from where?"                          */
/*                                                                             */
/*  • Big total that counts up, with a delta vs the previous period            */
/*  • Trend line you can scrub (the number follows your finger / cursor)       */
/*  • One split bar + a row per income source; hover or tap a source to        */
/*    highlight it and see just its share                                      */
/*  • Period switcher (7D / 30D / 12M): numbers count, the bar and the         */
/*    trend line morph                                                         */
/*                                                                             */
/*  One file · deps: react 19, framer-motion, tailwindcss · light + dark ·     */
/*  fully responsive.                                                          */
/* -------------------------------------------------------------------------- */

/* ========================================================================== */
/*  Types                                                                     */
/* ========================================================================== */

export interface EarningsSource {
  id: string;
  label: string;
  amount: number;
  /** % change vs the previous period (shown as a small ▲/▼) */
  change?: number;
  /** Any CSS color */
  color?: string;
  /** Your own icon. Defaults to a colored initial */
  icon?: ReactNode;
}

export interface EarningsPeriod {
  id: string;
  /** Segmented-control label, e.g. "30D" */
  label: string;
  /** Under the delta, e.g. "vs previous 30 days" */
  comparison?: string;
  /** Defaults to the sum of the sources */
  total?: number;
  /** Total of the previous period → the delta is computed from it */
  previous?: number;
  /** Earnings per point (day, week, month…), oldest → newest */
  trend: number[];
  /** Name for each trend point, shown while scrubbing ("Oct 12") */
  trendLabels?: string[];
  sources: EarningsSource[];
}

export interface EarningsProps {
  periods: EarningsPeriod[];
  /** Initial period id (default: second one if there are 3+, else the first) */
  defaultPeriod?: string;
  onPeriodChange?: (id: string) => void;
  title?: string;
  currency?: string;
  locale?: string;
  /** Footer line, e.g. { label: "Next payout", date: "Nov 5", amount: 1240 } */
  payout?: { label?: string; date: string; amount?: number };
  animated?: boolean;
  className?: string;
}

/* ========================================================================== */
/*  Helpers                                                                   */
/* ========================================================================== */

// Ore series fills: the primary source is brand gold, then two light
// neutrals, then categorical pastels (every fill keeps 3:1 on the card). The
// trend line uses the same gold; up/down deltas keep green/red for meaning.
export const SOURCE_COLORS = ["#e1be7b", "#ebe3cb", "#aba092", "#89afff", "#ad99e7"];
const ACCENT_TEXT = "#e1be7b";
/** Readable label colour on a series fill: whichever ink has more contrast. */
const inkOn = (fill: string) => {
  const m = /^#([0-9a-f]{6})$/i.exec(fill.trim());
  if (!m) return "#fbf9de";
  const n = parseInt(m[1], 16);
  const lin = (c: number) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return L > 0.19 ? "#1e1418" : "#fbf9de";
};

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");
const pct = (x: number) => `${Math.abs(x) >= 10 ? Math.round(Math.abs(x)) : Math.abs(x).toFixed(1)}%`;

const muted = "text-mc-300";

function useElementWidth<T extends HTMLElement>(initial: number) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(initial);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(Math.round(el.clientWidth) || initial);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [initial]);
  return [ref, width] as const;
}

/** Smooth monotone cubic (never overshoots the data) */
export function monotonePath(p: [number, number][]): string {
  const n = p.length;
  if (n < 2) return n ? `M${p[0][0]} ${p[0][1]}` : "";
  const dx: number[] = [], m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = p[i + 1][0] - p[i][0];
    m[i] = (p[i + 1][1] - p[i][1]) / (dx[i] || 1e-9);
  }
  const t: number[] = new Array(n);
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
    } else {
      const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
      if (s > 9) {
        const k = 3 / Math.sqrt(s);
        t[i] = k * a * m[i];
        t[i + 1] = k * b * m[i];
      }
    }
  }
  let d = `M${p[0][0].toFixed(2)} ${p[0][1].toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += `C${(p[i][0] + h).toFixed(2)} ${(p[i][1] + t[i] * h).toFixed(2)} ${(p[i + 1][0] - h).toFixed(2)} ${(p[i + 1][1] - t[i + 1] * h).toFixed(2)} ${p[i + 1][0].toFixed(2)} ${p[i + 1][1].toFixed(2)}`;
  }
  return d;
}

/** Linear resample to a fixed number of points so any two trends can morph into each other */
export function resample(v: number[], n: number): number[] {
  if (!v.length) return Array(n).fill(0);
  if (v.length === 1) return Array(n).fill(v[0]);
  return Array.from({ length: n }, (_, i) => {
    const x = (i / (n - 1)) * (v.length - 1);
    const i0 = Math.floor(x), i1 = Math.min(v.length - 1, i0 + 1);
    return v[i0] + (v[i1] - v[i0]) * (x - i0);
  });
}

/**
 * Rasterise a polyline onto the 2px GUI grid (Bresenham). Returns the path of
 * 2×2 squares for the line and, per grid column, the topmost line cell
 * (used for the dithered area under the line).
 */
export function pixelTrend(pts: [number, number][]): { line: string; tops: Map<number, number> } {
  const seen = new Set<string>();
  const tops = new Map<number, number>();
  let line = "";
  const cells = pts.map(([x, y]) => [Math.round(x / 2), Math.round(y / 2)] as [number, number]);
  for (let i = 0; i < cells.length - 1; i++) {
    let [x0, y0] = cells[i];
    const [x1, y1] = cells[i + 1];
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      const k = `${x0},${y0}`;
      if (!seen.has(k)) {
        seen.add(k);
        line += `M${x0 * 2} ${y0 * 2}h2v2h-2z`;
        const t = tops.get(x0);
        if (t === undefined || y0 < t) tops.set(x0, y0);
      }
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  return { line, tops };
}

/** Area under a pixel trend: one column per 2px, from just below the line to the bottom. */
export function pixelArea(tops: Map<number, number>, height: number): string {
  let d = "";
  tops.forEach((y, x) => {
    d += `M${x * 2} ${y * 2 + 2}h2V${height}h-2z`;
  });
  return d;
}

/** 5×3 GUI-px triangle, drawn (never rotated). */
function PixelArrow({ down = false }: { down?: boolean }) {
  const rows = down ? [0, 2, 4] : [4, 2, 0];
  return (
    <svg viewBox="0 0 10 6" width={10} height={6} className="shrink-0" fill="currentColor" aria-hidden shapeRendering="crispEdges">
      <rect x="0" y={rows[0]} width="10" height="2" />
      <rect x="2" y={rows[1]} width="6" height="2" />
      <rect x="4" y={rows[2]} width="2" height="2" />
    </svg>
  );
}

function AnimatedNumber({
  value,
  format,
  duration = 0.9,
  fromZero,
}: {
  value: number;
  format: (n: number) => string;
  duration?: number;
  fromZero?: boolean;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(fromZero && !reduce ? 0 : value);
  const fmt = useRef(format);
  fmt.current = format;
  const text = useTransform(mv, (v) => fmt.current(v));
  useEffect(() => {
    const c = animate(mv, value, { duration: reduce ? 0 : duration, ease: EASE_OUT });
    return () => c.stop();
  }, [value, duration, mv, reduce]);
  return <motion.span>{text}</motion.span>;
}

/** Period switcher, Minecraft-style: a row of tabs (widget/tab sprites). */
function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="relative inline-flex shrink-0 py-[2px]">
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            // Ore segmented choice: joined light stone buttons, current = gold & sunk
            className={cx(
              "mc-button mc-selectable min-w-[52px] px-[12px] text-base whitespace-nowrap [-webkit-tap-highlight-color:transparent]",
              i > 0 && "-ml-[2px]",
              on ? "mc-button-current" : "mc-button-general",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ========================================================================== */
/*  Earnings                                                                  */
/* ========================================================================== */

const N_POINTS = 32;
const SPARK_H = 76;

export function Earnings({
  periods,
  defaultPeriod,
  onPeriodChange,
  title = "Earnings",
  currency = "USD",
  locale = "en-US",
  payout,
  animated = true,
  className = "",
}: EarningsProps) {
  const reduce = useReducedMotion();
  const anim = animated && !reduce;
  const uid = useId().replace(/:/g, "");
  const [sparkRef, width] = useElementWidth<HTMLDivElement>(480);
  const svgRef = useRef<SVGSVGElement>(null);
  const cardRef = useRef<HTMLElement>(null);

  const [periodId, setPeriodId] = useState(defaultPeriod ?? periods[periods.length > 2 ? 1 : 0]?.id ?? "");
  const [activeSource, setActiveSource] = useState<string | null>(null);
  const [scrub, setScrub] = useState<number | null>(null);

  const period = periods.find((p) => p.id === periodId) ?? periods[0];

  // tap outside clears a tap-selected source / scrub (touch)
  useEffect(() => {
    if (activeSource === null && scrub === null) return;
    const down = (e: PointerEvent) => {
      if (!cardRef.current?.contains(e.target as Node)) {
        setActiveSource(null);
        setScrub(null);
      }
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [activeSource, scrub]);

  const money = useMemo(() => {
    const big = (period?.total ?? period?.sources.reduce((s, x) => s + x.amount, 0) ?? 0) >= 10000;
    const nf = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: big ? 0 : 2, maximumFractionDigits: big ? 0 : 2 });
    return (n: number) => nf.format(n);
  }, [locale, currency, period]);
  const moneyExact = useMemo(() => {
    const nf = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (n: number) => nf.format(n);
  }, [locale, currency]);

  /* ------------------------------- numbers ------------------------------- */
  const sources = period?.sources ?? [];
  const sum = sources.reduce((s, x) => s + Math.max(0, x.amount), 0);
  const total = period?.total ?? sum;
  const trend = period?.trend ?? [];
  const n = trend.length;

  const delta =
    period?.previous !== undefined && period.previous !== 0
      ? ((total - period.previous) / Math.abs(period.previous)) * 100
      : n > 1 && trend[0] !== 0
        ? ((trend[n - 1] - trend[0]) / Math.abs(trend[0])) * 100
        : 0;
  const deltaRounded = Math.round(delta * 10) / 10;

  const src = sources.find((s) => s.id === activeSource) ?? null;
  const maxAmount = Math.max(1e-9, ...sources.map((s) => s.amount));

  // what the big readout shows right now: a source, a scrubbed point, or the total
  const readout = src
    ? { label: src.label, value: src.amount, change: src.change, note: `${pct(sum ? (src.amount / sum) * 100 : 0)} of earnings` }
    : scrub !== null && n
      ? { label: period.trendLabels?.[scrub] ?? `Point ${scrub + 1}`, value: trend[scrub], change: undefined, note: "earned" }
      : { label: "Total", value: total, change: deltaRounded, note: period?.comparison ?? "vs previous period" };

  /* -------------------------------- trend -------------------------------- */
  const padX = 2, padT = 10, padB = 6;
  const min = n ? Math.min(...trend) : 0;
  const span = (n ? Math.max(...trend) : 1) - min || 1;
  const yOf = (v: number) => padT + (1 - (v - min) / span) * (SPARK_H - padT - padB);
  const xOf = (f: number) => padX + f * (width - padX * 2);
  const smooth = resample(trend, N_POINTS);
  const pts = smooth.map((v, i) => [xOf(i / (N_POINTS - 1)), yOf(v)] as [number, number]);
  const accent = ACCENT_TEXT;

  // Morph between periods: spring a 0→1 mix from the previous points to the new
  // ones and re-rasterise each frame, so the line stays on the pixel grid.
  const fromPts = useRef(pts);
  const shownPts = useRef(pts);
  const mix = useMotionValue(1);
  const [shape, setShape] = useState(() => pixelTrend(pts));
  const ptsKey = pts.map(([x, y]) => `${Math.round(x)},${Math.round(y)}`).join(";");
  useEffect(() => {
    fromPts.current = shownPts.current;
    const target = pts;
    const draw = (t: number) => {
      const cur = target.map(([x, y], i) => {
        const f = fromPts.current[i] ?? [x, y];
        return [f[0] + (x - f[0]) * t, f[1] + (y - f[1]) * t] as [number, number];
      });
      shownPts.current = cur;
      setShape(pixelTrend(cur));
    };
    mix.set(0);
    const unsub = mix.on("change", draw);
    const c = animate(mix, 1, reduce ? { duration: 0 } : { type: "spring", duration: 0.6, bounce: 0 });
    draw(reduce ? 1 : 0);
    return () => {
      unsub();
      c.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ptsKey]);
  const line = shape.line;
  const area = n > 1 ? pixelArea(shape.tops, SPARK_H) : "";

  const curX = useSpring(0, { stiffness: 600, damping: 44, mass: 0.5 });
  const curY = useSpring(0, { stiffness: 600, damping: 44, mass: 0.5 });
  // the scrub cursor moves in whole GUI pixels
  const curXs = useTransform(curX, (v) => Math.round(v / 2) * 2);
  const curYs = useTransform(curY, (v) => Math.round(v / 2) * 2 - 4);
  const markOuterX = useTransform(curXs, (v) => v - 4);
  const markInnerX = useTransform(curXs, (v) => v - 2);
  const markInnerY = useTransform(curYs, (v) => v + 2);
  const seen = useRef(false);
  useEffect(() => {
    if (scrub === null || n < 2) {
      seen.current = false;
      return;
    }
    const f = scrub / (n - 1);
    const i0 = Math.min(N_POINTS - 2, Math.floor(f * (N_POINTS - 1)));
    const lf = f * (N_POINTS - 1) - i0;
    const y = pts[i0][1] + (pts[i0 + 1][1] - pts[i0][1]) * lf;
    if (!seen.current) {
      curX.jump(xOf(f));
      curY.jump(y);
      seen.current = true;
    } else {
      curX.set(xOf(f));
      curY.set(y);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrub, width, periodId]);

  const scrubTo = (e: React.PointerEvent) => {
    if (n < 2 || !svgRef.current) return;
    const box = svgRef.current.getBoundingClientRect();
    const f = clamp((e.clientX - box.left - padX) / (width - padX * 2), 0, 1);
    setScrub(Math.round(f * (n - 1)));
    setActiveSource(null);
  };
  const onSparkKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") setScrub((s) => clamp((s ?? n - 2) + 1, 0, n - 1));
    else if (e.key === "ArrowLeft") setScrub((s) => clamp((s ?? n) - 1, 0, n - 1));
    else if (e.key === "Escape") setScrub(null);
    else return;
    e.preventDefault();
  };

  const choosePeriod = (id: string) => {
    setPeriodId(id);
    setActiveSource(null);
    setScrub(null);
    onPeriodChange?.(id);
  };

  if (!period) return null;

  const spring = reduce ? { duration: 0 } : ({ type: "spring", duration: 0.6, bounce: 0 } as const);
  const good = readout.change === undefined ? null : readout.change === 0 ? null : readout.change > 0;
  const colorOf = (s: EarningsSource, i: number) => s.color ?? SOURCE_COLORS[i % SOURCE_COLORS.length];

  return (
    <section
      ref={cardRef}
      aria-label={title}
      // Ore UI: popup frame + 47px #4d3b45 header strip (title), 20px body
      // (period selector on top), #4d3b45 action strip for the payout.
      // 16px text except the total.
      className={`mc-popup-frame w-full min-w-0 ${className}`}
    >
      {/* header strip */}
      <div className="mc-popup-header flex min-h-[47px] items-center px-[14px] py-[6px]">
        <h3 className="truncate text-base text-[#fbf9de]">{title}</h3>
      </div>

      <div className="mc-popup-body">
      {/* period selector (54px Ore selectable group) */}
      {periods.length > 1 && (
        <div className="mb-4 flex">
          <SegmentedControl label="Period" value={period.id} onChange={choosePeriod} options={periods.map((p) => ({ value: p.id, label: p.label }))} />
        </div>
      )}

      {/* readout */}
      <div aria-live="polite">
        <p className={`h-[18px] truncate text-base ${muted}`}>{readout.label}</p>
        <p className="mt-1 truncate text-2xl tabular-nums text-[#fbf9de] sm:text-5xl">
          <AnimatedNumber
            value={readout.value}
            format={readout.value === total && !src && scrub === null ? money : moneyExact}
            duration={src || scrub !== null ? 0.25 : 0.9}
            fromZero={anim}
          />
        </p>
        <p className="mt-1 flex min-h-[24px] flex-wrap items-center gap-x-3 gap-y-1 text-base">
          {good !== null && (
            <span className={cx("inline-flex items-center gap-2 tabular-nums", good ? "text-[#9ddf77]" : "text-[#ff8a8a]")}>
              <PixelArrow down={!good} />
              {pct(readout.change as number)}
            </span>
          )}
          <span className={muted}>{readout.note}</span>
        </p>
      </div>

      {/* trend */}
      <div ref={sparkRef} className="mt-4" style={{ height: SPARK_H }}>
        {n > 1 && (
          <svg
            ref={svgRef}
            width={width}
            height={SPARK_H}
            role="img"
            aria-label={`Earnings trend, ${period.label}. Use left and right arrow keys to inspect.`}
            tabIndex={0}
            onKeyDown={onSparkKey}
            onPointerMove={scrubTo}
            onPointerDown={scrubTo}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") setScrub(null);
            }}
            onBlur={() => setScrub(null)}
            shapeRendering="crispEdges"
            className="block touch-pan-y overflow-visible outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[#fbf9de]"
          >
            <defs>
              {/* 50% ordered dither instead of a gradient */}
              <pattern id={`${uid}-a`} width="4" height="4" patternUnits="userSpaceOnUse">
                <rect x="0" y="0" width="2" height="2" fill={accent} />
                <rect x="2" y="2" width="2" height="2" fill={accent} />
              </pattern>
              <clipPath id={`${uid}-r`}>
                {/* draw-in: left-to-right wipe in place of pathLength */}
                <motion.rect
                  x={0}
                  y={-8}
                  height={SPARK_H + 16}
                  initial={anim ? { width: 0 } : false}
                  animate={{ width: width + 8 }}
                  transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.1 }}
                />
              </clipPath>
            </defs>
            <g clipPath={`url(#${uid}-r)`}>
              <motion.path
                d={area}
                fill={`url(#${uid}-a)`}
                initial={anim ? { opacity: 0 } : false}
                animate={{ opacity: 0.35 }}
                transition={{ duration: 0.8, delay: anim ? 0.4 : 0 }}
              />
              <path d={line} fill={accent} />
            </g>
            <motion.g initial={false} animate={{ opacity: scrub === null ? 0 : 1 }} transition={{ duration: 0.12 }}>
              {/* dotted 1-GUI-px cursor line + a square marker with a black outline */}
              <motion.rect x={curXs} y={0} width={2} height={SPARK_H} fill="#dcd1bc" opacity={0.5} />
              <motion.rect x={markOuterX} y={curYs} width={10} height={10} fill="#120c10" />
              <motion.rect x={markInnerX} y={markInnerY} width={6} height={6} fill={accent} />
            </motion.g>
          </svg>
        )}
      </div>

      {/* split bar: Ore progress frame holding one segment per source */}
      <div className="mt-6 flex h-[16px] w-full gap-[2px] border-2 border-[#120c10] bg-[#120c10]" role="presentation">
        {sources.map((s, i) => {
          const share = sum ? Math.max(0, s.amount) / sum : 0;
          const dim = activeSource !== null && activeSource !== s.id;
          return (
            <motion.div
              key={s.id}
              className="h-full min-w-[2px] cursor-pointer shadow-[inset_2px_2px_0_rgb(255_255_255/0.2)]"
              style={{ background: colorOf(s, i), opacity: dim ? 0.3 : 1, transition: "opacity .2s" }}
              initial={anim ? { flexGrow: 0 } : false}
              animate={{ flexGrow: Math.max(share, 0.004) }}
              transition={anim ? { type: "spring", duration: 0.8, bounce: 0.1, delay: i * 0.06 } : spring}
              onPointerEnter={(e) => e.pointerType === "mouse" && (setActiveSource(s.id), setScrub(null))}
              onPointerLeave={(e) => e.pointerType === "mouse" && setActiveSource(null)}
              onClick={() => {
                setActiveSource((a) => (a === s.id ? null : s.id));
                setScrub(null);
              }}
            />
          );
        })}
      </div>

      {/* sources: a selection list (no hover fill; the active row gets the selection box) */}
      <ul className="@container mt-3" aria-label="Earnings by source">
        {sources.map((s, i) => {
          const c = colorOf(s, i);
          const on = activeSource === s.id;
          const share = sum ? (Math.max(0, s.amount) / sum) * 100 : 0;
          const up = (s.change ?? 0) > 0;
          return (
            <li key={s.id}>
              <button
                type="button"
                aria-pressed={on}
                onPointerEnter={(e) => e.pointerType === "mouse" && (setActiveSource(s.id), setScrub(null))}
                onPointerLeave={(e) => e.pointerType === "mouse" && setActiveSource(null)}
                onFocus={() => setActiveSource(s.id)}
                onBlur={() => setActiveSource(null)}
                onClick={() => {
                  setActiveSource((a) => (a === s.id ? null : s.id));
                  setScrub(null);
                }}
                className={cx(
                  "group relative flex min-h-[60px] w-full items-center gap-3 px-[10px] py-[8px] text-left outline-none [-webkit-tap-highlight-color:transparent]",
                  on && "mc-selected",
                  activeSource !== null && !on && "opacity-55",
                )}
              >
                {/* series badge: flat Ore chip in the series fill, so the legend matches the bar */}
                <span
                  className="grid size-[40px] shrink-0 place-items-center border-2 border-[#120c10] text-base shadow-[inset_2px_2px_0_rgb(255_255_255/0.2)]"
                  style={{ background: c, color: inkOn(c) }}
                  aria-hidden
                >
                  {s.icon ?? s.label.slice(0, 1).toUpperCase()}
                </span>

                {/* Wide: label | amount over bar | change+share. Narrow cards
                    (container < 360px) stack the full label, then the amount, each on
                    its own line, over bar | change+share, so nothing truncates. */}
                <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-[6px] [grid-template-areas:'label_amount'_'bar_meta'] @max-[360px]:[grid-template-areas:'label_label'_'amount_amount'_'bar_meta']">
                  <span className="min-w-0 text-base break-words text-[#fbf9de] [grid-area:label]">{s.label}</span>
                  <span className="justify-self-end text-base tabular-nums text-[#fbf9de] [grid-area:amount] @max-[360px]:justify-self-start">
                    <AnimatedNumber value={s.amount} format={moneyExact} fromZero={anim} />
                  </span>
                  {/* Ore progress bar: #392a32 track, #6e5c66 frame, fill laid over the frame */}
                  <span className="mc-progress block min-w-0 overflow-hidden [grid-area:bar]">
                    <motion.span
                      className="mc-progress-fill absolute! inset-y-0 left-0 block"
                      style={{ background: c }}
                      initial={anim ? { width: "0%" } : false}
                      animate={{ width: `${Math.max(1, (s.amount / maxAmount) * 100)}%` }}
                      transition={anim ? { duration: 0.9, ease: EASE_OUT, delay: 0.1 + i * 0.06 } : spring}
                    />
                  </span>
                  <span className="flex items-center justify-end gap-2 justify-self-end text-base tabular-nums text-[#dcd1bc] [grid-area:meta]">
                    {s.change !== undefined && s.change !== 0 && (
                      <span className={cx("inline-flex items-center gap-1", up ? "text-[#9ddf77]" : "text-[#ff8a8a]")}>
                        <PixelArrow down={!up} />
                        {pct(s.change)}
                      </span>
                    )}
                    <span className="w-12 text-right">{pct(share)}</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      </div>

      {payout && (
        <div className="mc-popup-actions flex min-h-[44px] items-center justify-between gap-3 px-[20px] py-[8px] text-base">
          <span className="min-w-0 text-[#f3eed5]">
            {payout.label ?? "Next payout"} · <span className="text-[#fbf9de]">{payout.date}</span>
          </span>
          {payout.amount !== undefined && <span className="shrink-0 tabular-nums text-[#fbf9de]">{moneyExact(payout.amount)}</span>}
        </div>
      )}

      <table className="sr-only">
        <caption>{`${title}, ${period.label}`}</caption>
        <thead>
          <tr>
            <th scope="col">Source</th>
            <th scope="col">Amount</th>
            <th scope="col">Share</th>
          </tr>
        </thead>
        <tbody>
          {sources.map((s) => (
            <tr key={s.id}>
              <th scope="row">{s.label}</th>
              <td>{moneyExact(s.amount)}</td>
              <td>{pct(sum ? (s.amount / sum) * 100 : 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default Earnings;
