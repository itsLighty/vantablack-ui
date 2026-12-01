"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useMotionHold } from "../../lib/motion-hold";
import {
  clamp,
  cx,
  defaultFormat,
  defaultTick,
  useDismissOutside,
  useElementWidth,
} from "../../lib/chart-primitives";
import {
  buildFrame,
  pctText,
  valueAt,
  visibleExtent,
  type TimestampedPoint,
} from "../../lib/dashboard-chart-utils";

export { buildFrame, valueAt, visibleExtent } from "../../lib/dashboard-chart-utils";

/* -------------------------------------------------------------------------- */
/*  LiveLineChart                                                             */
/*                                                                            */
/*  A real-time line that scrolls right-to-left. Hover to pause and inspect.   */
/*  Draws straight into the DOM at 60fps without re-rendering React.           */
/* -------------------------------------------------------------------------- */

export interface LiveLineChartProps {
  /**
   * Your data feed. Called once; call `push(value)` whenever a new reading arrives
   * and return a cleanup function (close the socket, clear the timer…).
   */
  source?: (push: (value: number, time?: number) => void) => void | (() => void);
  /** Values already known, oldest → newest, spaced `intervalMs` apart and ending now */
  initial?: number[];
  /** How often readings arrive, roughly. Also the small delay that makes motion silky (default 1000) */
  intervalMs?: number;
  /** Seconds visible on screen (default 60) */
  windowSeconds?: number;
  height?: number;
  color?: string;
  unit?: string;
  formatValue?: (n: number) => string;
  /** Fix the y-range instead of auto-scaling */
  domain?: [number, number];
  /** Big current value + pause button above the chart (default true) */
  showReadout?: boolean;
  ariaLabel?: string;
  className?: string;
  /**
   * Hold the chart still: no scrolling, no new points, no blinking lamp.
   * Readings that arrive while held are dropped. The chart also holds, live,
   * under prefers-reduced-motion or while the host page sets
   * data-motion-paused on <html>.
   */
  paused?: boolean;
}

// Margins in CSS px, all even so the plot sits on the 2px GUI-pixel grid. The
// left gutter is wide enough for five glyphs of the pixel font ("754.7").
const LIVE_M = { l: 72, t: 10, r: 12, b: 28 };

/** Plot geometry, snapped to whole GUI pixels (2px). */
const plotGeom = (w: number, h: number) => ({
  l: LIVE_M.l,
  t: LIVE_M.t,
  iw: Math.max(10, Math.floor((w - LIVE_M.l - LIVE_M.r) / 2) * 2),
  ih: Math.max(10, Math.floor((h - LIVE_M.t - LIVE_M.b) / 2) * 2),
});
/** y of grid row i (0..2) in CSS px, on the GUI grid. */
const gridY = (g: { t: number; ih: number }, i: number) => g.t + Math.round(g.ih / 4) * 2 * i;
const snap = (n: number) => Math.round(n / 2) * 2;

export function LiveLineChart({
  source,
  initial,
  intervalMs = 1000,
  windowSeconds = 60,
  height = 220,
  color = "#e1be7b", // primary series = brand gold
  unit = "",
  formatValue = defaultFormat,
  domain,
  showReadout = true,
  ariaLabel,
  className = "",
  paused: pausedProp = false,
}: LiveLineChartProps) {
  const reduce = useReducedMotion();
  // paused prop, live reduced motion, or the host page's data-motion-paused
  const hold = useMotionHold(pausedProp);
  const uid = useId().replace(/:/g, "");
  const [rootRef, width] = useElementWidth<HTMLDivElement>(640);
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  // The series is rasterised onto a canvas at GUI resolution (1 canvas px = 2 CSS px).
  const plotEl = useRef<HTMLCanvasElement>(null);
  const colorRef = useRef(color);
  colorRef.current = color;
  const headEl = useRef<SVGRectElement>(null);
  const haloEl = useRef<SVGRectElement>(null);
  const crossLine = useRef<SVGLineElement>(null);
  const crossDot = useRef<SVGRectElement>(null);
  const tickEls = useRef<(SVGTextElement | null)[]>([]);

  const buf = useRef<TimestampedPoint[]>([]);
  const size = useRef({ w: width, h: height });
  const live = useRef({ delay: intervalMs, win: windowSeconds * 1000, domain, reduce: !!reduce, fmt: formatValue });
  const flags = useRef({ paused: false, held: false, hoverX: null as number | null, dirty: true });
  // Newest reading that arrived while the readout was frozen (manual pause / hover).
  const pendingLatest = useRef<number | null>(null);
  const fmtTick = useRef(defaultTick);

  const [latest, setLatest] = useState<number | null>(initial?.length ? initial[initial.length - 1] : null);
  const [first, setFirst] = useState<number | null>(initial?.length ? initial[0] : null);
  const [manualPause, setManualPause] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [scrub, setScrub] = useState<{ x: number; y: number; v: number; ago: number } | null>(null);
  const paused = manualPause || hovering || hold;

  useDismissOutside(wrapRef, hovering, useCallback(() => {
    flags.current.hoverX = null;
    setHovering(false);
    setScrub(null);
  }, []));

  // keep the animation loop's view of props / state fresh without restarting it
  useEffect(() => {
    live.current = { delay: reduce ? 0 : intervalMs, win: windowSeconds * 1000, domain, reduce: !!reduce, fmt: formatValue };
    size.current = { w: width, h: height };
    flags.current.paused = paused;
    flags.current.held = hold;
    flags.current.dirty = true;
    // Resumed: show the newest reading that arrived while the readout was frozen.
    if (!paused && pendingLatest.current !== null) {
      setLatest(pendingLatest.current);
      pendingLatest.current = null;
    }
  }, [intervalMs, windowSeconds, domain, reduce, formatValue, width, height, paused, hold]);

  const push = useCallback((value: number, time?: number) => {
    if (!Number.isFinite(value)) return;
    // Held (animations paused): no automatic updates, the reading is dropped.
    if (flags.current.held) return;
    const b = buf.current;
    let t = time ?? Date.now();
    if (b.length && t <= b[b.length - 1].t) t = b[b.length - 1].t + 1;
    b.push({ t, v: value });
    if (b.length > 6000) b.splice(0, b.length - 6000);
    flags.current.dirty = true;
    setFirst((f) => f ?? value);
    // Paused by the user (button / hover): keep buffering so Resume catches up,
    // but freeze the big readout until then.
    if (flags.current.paused) pendingLatest.current = value;
    else setLatest(value);
  }, []);

  // seed history + subscribe to the feed
  useEffect(() => {
    if (initial?.length) {
      const end = Date.now();
      buf.current = initial.map((v, i) => ({ t: end - (initial.length - 1 - i) * intervalMs, v }));
      flags.current.dirty = true;
    }
    const stop = source?.(push);
    return () => {
      if (typeof stop === "function") stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the render loop: draws straight into the DOM (no React re-renders at 60 fps)
  useEffect(() => {
    let raf = 0;
    let last = 0;
    let dc = Date.now() - live.current.delay; // the moment currently on screen
    let visible = true;
    let lastLabels = 0;
    let lastScrub = "";
    const dom = { lo: 0, hi: 1, init: false };

    const geom = () => {
      const { w, h } = size.current;
      return plotGeom(w, h);
    };

    const draw = (dt: number, now: number) => {
      const b = buf.current;
      const { win, domain: fixed } = live.current;
      const g = geom();
      const cv = plotEl.current;
      const ctx = cv?.getContext("2d");
      if (b.length < 2 || !cv || !ctx) return;

      // y-range eases toward what's on screen
      let lo: number, hi: number;
      if (fixed) {
        [lo, hi] = fixed;
        dom.lo = lo; dom.hi = hi; dom.init = true;
      } else {
        const ext = visibleExtent(b, dc, win);
        const pad = (ext.max - ext.min) * 0.16 || Math.max(1, Math.abs(ext.max) * 0.05);
        lo = ext.min - pad;
        hi = ext.max + pad;
        if (!dom.init) { dom.lo = lo; dom.hi = hi; dom.init = true; }
        else {
          const k = live.current.reduce ? 1 : 1 - Math.exp((-dt / 1000) * 5);
          dom.lo += (lo - dom.lo) * k;
          dom.hi += (hi - dom.hi) * k;
        }
      }

      const f = buildFrame(b, dc, win, dom, g);

      // Pixel plot: one GUI-px column per sample, joined vertically so the line
      // is an unbroken 1-GUI-px staircase; translucent flat fill underneath.
      const L = g.l / 2, T = g.t / 2, IW = g.iw / 2, IH = g.ih / 2;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#4d3b45";
      for (let i = 0; i < 3; i++) ctx.fillRect(L, gridY(g, i) / 2, IW, 1);
      const span = dom.hi - dom.lo || 1;
      const rowOf = (v: number) => clamp(Math.round(T + IH - ((v - dom.lo) / span) * IH), T, T + IH);
      let prev: number | null = null;
      for (let c = 0; c < IW; c++) {
        const v = valueAt(b, f.tStart + ((c + 0.5) / IW) * win);
        if (v === null) { prev = null; continue; }
        const y = rowOf(v);
        // Flat neutral Ore fill under the line; the line carries the accent.
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#392a32";
        ctx.fillRect(L + c, y + 1, 1, T + IH - y);
        ctx.globalAlpha = 1;
        ctx.fillStyle = colorRef.current;
        const a = prev === null ? y : Math.min(prev, y);
        const z = prev === null ? y : Math.max(prev, y);
        ctx.fillRect(L + c, a, 1, z - a + 1);
        prev = y;
      }
      if (f.head && headEl.current && haloEl.current) {
        // 8x8 block on the GUI grid, centred on the line's newest pixel. The
        // head's 2px stroke is centred on its edge, hence the +1 / 6x6 inner rect.
        const hx = (L + IW) * 2 - 4;
        const hy = rowOf(valueAt(b, dc) ?? dom.lo) * 2 - 4;
        headEl.current.setAttribute("x", String(hx + 1));
        headEl.current.setAttribute("y", String(hy + 1));
        haloEl.current.setAttribute("x", String(hx));
        haloEl.current.setAttribute("y", String(hy));
      }

      // y-axis labels (updated ~5×/s so the numbers stay readable while the range eases)
      if (now - lastLabels > 200 || flags.current.dirty) {
        lastLabels = now;
        for (let i = 0; i < 3; i++) {
          const el = tickEls.current[i];
          if (el) el.textContent = fmtTick.current(dom.hi - ((dom.hi - dom.lo) * i) / 2);
        }
      }

      // scrubbing (hover / touch): crosshair follows the pointer on the frozen frame
      const hx = flags.current.hoverX;
      if (hx !== null && crossLine.current && crossDot.current) {
        const x = clamp(snap(hx), g.l, g.l + g.iw - 2);
        const t = f.tStart + ((x / 2 - L + 0.5) / IW) * win;
        const v = valueAt(b, t);
        if (v !== null) {
          const y = rowOf(v) * 2;
          crossLine.current.setAttribute("x1", String(x + 1));
          crossLine.current.setAttribute("x2", String(x + 1));
          crossDot.current.setAttribute("x", String(x - 3));
          crossDot.current.setAttribute("y", String(y - 3));
          const ago = Math.max(0, (dc - t) / 1000);
          const key = `${Math.round(x)}|${v.toFixed(2)}|${ago.toFixed(1)}`;
          if (key !== lastScrub) {
            lastScrub = key;
            setScrub({ x, y, v, ago });
          }
        }
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(now - last, 100);
      last = now;
      const b = buf.current;
      const { delay, win, reduce: rm } = live.current;
      const f = flags.current;
      if (rm) {
        if (!f.dirty) return;
        if (!f.paused && b.length) dc = b[b.length - 1].t;
      } else if (!f.paused) {
        const target = Date.now() - delay;
        // resume smoothly: run slightly faster until we've caught up with live
        dc += dt * (1 + clamp((target - dc) / 2000, 0, 1.5));
        if (dc > target) dc = target;
        if (target - dc > win) dc = target;
      }
      // forget what has scrolled far out of view
      const keep = dc - win - 5000;
      while (b.length > 2 && b[1].t < keep) b.shift();
      draw(dt, now);
      f.dirty = false;
    };

    const shouldRun = () => visible && !document.hidden;
    const start = () => {
      if (raf || !shouldRun()) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const sync = () => (shouldRun() ? start() : stop());

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    if (wrapRef.current) io.observe(wrapRef.current);
    document.addEventListener("visibilitychange", sync);
    start();
    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  /* pointer: hovering pauses the stream and lets you scrub it */
  const pointer = (e: React.PointerEvent<SVGRectElement>) => {
    const box = svgRef.current?.getBoundingClientRect();
    if (!box) return;
    flags.current.hoverX = e.clientX - box.left;
    flags.current.paused = true;
    flags.current.dirty = true;
    setHovering(true);
  };
  const leave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    flags.current.hoverX = null;
    flags.current.dirty = true;
    setHovering(false);
    setScrub(null);
  };

  const g = plotGeom(width, height);
  const delta = latest !== null && first !== null && first !== 0 ? ((latest - first) / Math.abs(first)) * 100 : null;
  const winS = windowSeconds;

  return (
    <div ref={rootRef} className={cx("w-full", className)}>
      {showReadout && (
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-2xl font-normal tabular-nums text-mc-50">
              {latest === null ? "—" : formatValue(latest)}
              {unit && <span className="ml-2 font-sans text-base text-mc-300">{unit}</span>}
            </p>
            {delta !== null && (
              <p className="mt-1 text-base tabular-nums text-mc-300">
                <span className={delta >= 0 ? "text-mc-green" : "text-mc-red"}>
                  {delta >= 0 ? "▲" : "▼"} {pctText(Math.abs(delta))}
                </span>{" "}
                over the last {winS >= 120 ? `${Math.round(winS / 60)} min` : `${winS}s`}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setManualPause((p) => !p)}
            aria-pressed={manualPause}
            aria-label={manualPause ? "Resume live updates" : "Pause live updates"}
            className="mc-button inline-flex h-[52px] min-w-28 items-center justify-center gap-2 px-[10px] text-base leading-5 text-mc-50"
          >
            {/* Status lamp: a 3x3 GUI-px square, blinking while live */}
            <span
              className={cx(
                "size-[6px] shrink-0",
                paused ? "bg-mc-gold" : "bg-mc-green",
                !paused && !reduce && "animate-pulse"
              )}
            />
            {paused ? "Paused" : "Live"}
          </button>
        </div>
      )}

      <div ref={wrapRef} className="relative" style={{ height }}>
        <canvas
          ref={plotEl}
          width={Math.max(1, Math.ceil(width / 2))}
          height={Math.max(1, Math.ceil(height / 2))}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 [image-rendering:pixelated]"
          style={{ width: Math.ceil(width / 2) * 2, height: Math.ceil(height / 2) * 2 }}
        />
        <svg
          ref={svgRef}
          width={width}
          height={height}
          role="img"
          aria-label={ariaLabel ?? `Live chart of the last ${winS} seconds${latest !== null ? `, currently ${formatValue(latest)} ${unit}` : ""}`}
          className="relative block touch-pan-y overflow-visible"
          shapeRendering="crispEdges"
        >
          <defs>
            <clipPath id={`${uid}-c`}>
              <rect x={g.l} y={0} width={g.iw + LIVE_M.r} height={height} />
            </clipPath>
          </defs>

          {[0, 1, 2].map((i) => {
            const gy = gridY(g, i) + 1;
            return (
              <g key={i}>
                <text
                  ref={(el) => {
                    tickEls.current[i] = el;
                  }}
                  x={g.l - 8}
                  y={gy}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="fill-mc-300 text-base tabular-nums"
                />
              </g>
            );
          })}
          {[0, 0.5, 1].map((p, i) => (
            <text
              key={i}
              x={g.l + g.iw * p}
              y={height - 6}
              textAnchor={i === 0 ? "start" : i === 2 ? "end" : "middle"}
              className="fill-mc-300 text-base"
            >
              {i === 2 ? "now" : `−${Math.round(winS * (1 - p))}s`}
            </text>
          ))}

          {/* head of the line: a 4x4 GUI-px block with a black outline */}
          <g clipPath={`url(#${uid}-c)`}>
            <motion.rect
              ref={haloEl}
              width={8}
              height={8}
              fill={color}
              style={{ transformBox: "fill-box", transformOrigin: "center", opacity: hovering ? 0 : 1 }}
              animate={paused || reduce ? { scale: 1, opacity: 0 } : { scale: [1, 3], opacity: [0.4, 0] }}
              transition={paused || reduce ? { duration: 0 } : { repeat: Infinity, duration: 1.6, ease: "easeOut" }}
            />
          </g>
          <rect ref={headEl} width={6} height={6} fill={color} stroke="#120c10" strokeWidth={2} />

          {/* scrubber: dashed 1-GUI-px white rule + outlined block on the line */}
          <g style={{ opacity: hovering ? 1 : 0 }} pointerEvents="none">
            <line ref={crossLine} y1={g.t} y2={g.t + g.ih} strokeWidth={2} strokeDasharray="4 4" stroke="#fbf9de" />
            <rect ref={crossDot} width={8} height={8} fill={color} stroke="#fbf9de" strokeWidth={2} />
          </g>

          <rect
            x={g.l}
            y={g.t}
            width={g.iw}
            height={g.ih}
            fill="transparent"
            onPointerMove={pointer}
            onPointerDown={pointer}
            onPointerLeave={leave}
          />
        </svg>

        {/* Item-style tooltip, 12px (6 GUI px) right of / above the cursor, flipped near the right edge */}
        {scrub && hovering && (
          <div
            className={cx(
              "mc-tooltip pointer-events-none absolute z-20 whitespace-nowrap text-base",
              scrub.x > width / 2 ? "-translate-x-full" : ""
            )}
            style={{
              left: snap(scrub.x > width / 2 ? scrub.x - 12 : scrub.x + 12),
              top: Math.max(0, snap(scrub.y - 48)),
            }}
          >
            <p className="mb-1 tabular-nums text-mc-50">
              {formatValue(scrub.v)}
              {unit && <span className="ml-2 text-mc-300">{unit}</span>}
            </p>
            <p className="tabular-nums text-mc-300">{scrub.ago < 0.5 ? "now" : `${scrub.ago.toFixed(1)}s ago`}</p>
          </div>
        )}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {paused ? "Live updates paused" : ""}
      </p>
    </div>
  );
}
