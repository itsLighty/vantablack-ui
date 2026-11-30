"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import {
  EASE_OUT,
  cx,
  defaultFormat,
  useDismissOutside,
  useElementWidth,
} from "../../lib/chart-primitives";

const muted = "text-mc-300";

export interface DonutDatum {
  label: string;
  value: number;
  color?: string;
}

export interface DonutChartProps {
  data: DonutDatum[];
  /** donut: full ring · semi: half-ring gauge */
  variant?: "donut" | "semi";
  /** Largest diameter in px (it shrinks to fit its container) */
  size?: number;
  thickness?: number;
  /** Text above the total in the centre */
  centerLabel?: string;
  formatValue?: (n: number) => string;
  showLegend?: boolean;
  animated?: boolean;
  ariaLabel?: string;
  className?: string;
}

const pt = (cxp: number, cyp: number, r: number, a: number) => ({ x: cxp + r * Math.sin(a), y: cyp - r * Math.cos(a) });
function arcPath(cxp: number, cyp: number, r: number, a0: number, a1: number) {
  const p0 = pt(cxp, cyp, r, a0);
  const p1 = pt(cxp, cyp, r, a1);
  return `M${p0.x.toFixed(2)} ${p0.y.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
}

function AnimatedNumber({ value, format, fromZero }: { value: number; format: (n: number) => string; fromZero?: boolean }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(fromZero && !reduce ? 0 : value);
  const fmt = useRef(format);
  fmt.current = format;
  const text = useTransform(mv, (v) => fmt.current(v));
  useEffect(() => {
    const c = animate(mv, value, { duration: reduce ? 0 : 0.8, ease: EASE_OUT });
    return () => c.stop();
  }, [value, mv, reduce]);
  return <motion.span>{text}</motion.span>;
}

/* Minecraft GUI port: the ring is rasterised onto the 2px GUI grid (one canvas
   pixel = one GUI pixel, scaled up with image-rendering: pixelated), so arcs
   are stepped like the game's own round sprites. The animation is unchanged:
   start / end angle and stroke width are still springs on motion values. */

// Ore data palette for series without a colour: ONE accent (Ore pastel green)
// + neutral greys; further series fall back to Ore pastels.
const MC_SERIES = ["#9ddf77", "#e3e3e5", "#a3a4a6", "#6d6d6e", "#89afff", "#ffec72", "#ad99e7", "#89ffe1"];

/** Snap pixel art to the page"s even-pixel grid: if the (untransformed)
 *  anchor lands on an odd CSS pixel, the art is nudged back by 1px, so its
 *  2px cells line up with the 2px grid of the frames and text around it. */
function useEvenGridOffset(anchor: RefObject<HTMLElement | null>) {
  const [off, setOff] = useState({ x: 0, y: 0 });
  useLayoutEffect(() => {
    const el = anchor.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const x = Math.round(r.left + window.scrollX);
      const y = Math.round(r.top + window.scrollY);
      const next = { x: -(((x % 2) + 2) % 2), y: -(((y % 2) + 2) % 2) };
      setOff((o) => (o.x === next.x && o.y === next.y ? o : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.parentElement) ro.observe(el.parentElement);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [anchor]);
  return off;
}

/** Paint the cells of a ring segment [a0, a1] (radians, 0 = 12 o'clock, clockwise). */
function paintRing(
  ctx: CanvasRenderingContext2D,
  centre: { x: number; y: number },
  r: number,
  width: number,
  a0: number,
  a1: number,
  color: string,
) {
  const { width: gw, height: gh } = ctx.canvas;
  ctx.clearRect(0, 0, gw, gh);
  if (width <= 0 || a1 <= a0) return;
  ctx.fillStyle = color;
  const half = width / 2;
  for (let gy = 0; gy < gh; gy++) {
    const dy = gy * 2 + 1 - centre.y;
    for (let gx = 0; gx < gw; gx++) {
      const dx = gx * 2 + 1 - centre.x;
      const dist = Math.hypot(dx, dy);
      if (Math.abs(dist - r) > half) continue;
      let a = Math.atan2(dx, -dy); // (-π, π], 0 at the top, clockwise
      if (a < a0) a += Math.PI * 2;
      if (a >= a0 && a <= a1) ctx.fillRect(gx, gy, 1, 1);
    }
  }
}

function Arc({
  centre,
  r,
  a0,
  a1,
  color,
  width,
  dim,
  animated,
  delay,
  label,
  size,
  onEnter,
  onLeave,
  onClick,
}: {
  centre: { x: number; y: number };
  r: number;
  a0: number;
  a1: number;
  color: string;
  width: number;
  dim: boolean;
  animated: boolean;
  delay: number;
  label: string;
  size: { w: number; h: number };
  onEnter: () => void;
  onLeave: () => void;
  onClick: () => void;
}) {
  const s = useMotionValue(a0);
  const e = useMotionValue(animated ? a0 : a1);
  const w = useMotionValue(width);
  const first = useRef(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const d = useTransform<number, string>([s, e], ([x, y]) => arcPath(centre.x, centre.y, r, x, Math.max(y, x + 0.0004)));

  useEffect(() => {
    const intro = first.current && animated;
    const spring = { type: "spring", duration: 0.7, bounce: 0 } as const;
    const c1 = animate(s, a0, intro ? { duration: 0 } : spring);
    const c2 = animate(e, a1, intro ? { duration: 1, ease: EASE_OUT, delay } : spring);
    first.current = false;
    return () => {
      c1.stop();
      c2.stop();
    };
  }, [a0, a1, animated, delay, s, e]);
  useEffect(() => {
    const c = animate(w, width, { type: "spring", duration: 0.35, bounce: 0.15 });
    return () => c.stop();
  }, [width, w]);

  // Redraw the pixel ring whenever any of the animated values move.
  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      // snap the stroke width to whole GUI pixels so the ring edge stays crisp
      paintRing(ctx, centre, r, Math.round(w.get() / 2) * 2, s.get(), Math.max(e.get(), s.get()), color);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    draw();
    const unsub = [s.on("change", schedule), e.on("change", schedule), w.on("change", schedule)];
    return () => {
      unsub.forEach((u) => u());
      if (raf) cancelAnimationFrame(raf);
    };
  }, [centre.x, centre.y, r, color, size.w, size.h, s, e, w]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <canvas
        ref={canvasRef}
        width={size.w / 2}
        height={size.h / 2}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0"
        style={{ width: size.w, height: size.h, opacity: dim ? 0.35 : 1, transition: "opacity .2s", imageRendering: "pixelated" }}
      />
      <svg width={size.w} height={size.h} className="absolute top-0 left-0 overflow-visible">
        <motion.path
          d={d}
          fill="none"
          stroke="transparent"
          strokeWidth={30}
          pointerEvents="stroke"
          style={{ cursor: "pointer" }}
          onPointerEnter={onEnter}
          onPointerLeave={onLeave}
          onClick={onClick}
          aria-label={label}
        />
      </svg>
    </>
  );
}

/** Static ring (the track) on the same pixel grid. */
function Track({ centre, r, width, a0, a1, size }: { centre: { x: number; y: number }; r: number; width: number; a0: number; a1: number; size: { w: number; h: number } }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (ctx) paintRing(ctx, centre, r, width, a0, a1, "#1e1e1f");
  }, [centre.x, centre.y, r, width, a0, a1, size.w, size.h]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <canvas
      ref={ref}
      width={size.w / 2}
      height={size.h / 2}
      aria-hidden
      className="pointer-events-none absolute top-0 left-0"
      style={{ width: size.w, height: size.h, imageRendering: "pixelated" }}
    />
  );
}

export function DonutChart({
  data,
  variant = "donut",
  size = 240,
  thickness = 16,
  centerLabel = "Total",
  formatValue = defaultFormat,
  showLegend = true,
  animated = true,
  ariaLabel,
  className = "",
}: DonutChartProps) {
  const reduce = useReducedMotion();
  const anim = animated && !reduce;
  const [rootRef, rootW] = useElementWidth<HTMLDivElement>(560);
  const [hidden, setHidden] = useState<number[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  useDismissOutside(wrapRef, active !== null, useCallback(() => setActive(null), []));
  const snap = useEvenGridOffset(wrapRef);

  const semi = variant === "semi";
  const side = showLegend && rootW >= 520;
  // every dimension on the 2px GUI grid
  const D = Math.round(Math.max(120, Math.min(size, side ? rootW * 0.42 : rootW)) / 4) * 4;
  const grow = thickness + 6;
  const r = Math.round((D / 2 - grow / 2 - 2) / 2) * 2;
  const cy = D / 2;
  const H = semi ? Math.round((cy + grow / 2 + 4) / 2) * 2 : D;
  const centre = { x: D / 2, y: cy };

  const items = data.map((d, i) => ({ ...d, i, color: d.color ?? MC_SERIES[i % MC_SERIES.length], off: hidden.includes(i) }));
  const total = items.reduce((s, x) => s + (x.off ? 0 : Math.max(0, x.value)), 0);
  const S = semi ? -Math.PI / 2 : 0;
  const A = semi ? Math.PI : Math.PI * 2;
  const pad = 3.5 / r + thickness / 2 / r; // arc gap + round cap
  let acc = 0;
  const segs = items.map((it) => {
    const f = it.off || total === 0 ? 0 : Math.max(0, it.value) / total;
    const a0 = S + acc * A;
    acc += f;
    const a1 = S + acc * A;
    const room = a1 - a0 - 2 * pad;
    const mid = (a0 + a1) / 2;
    return { ...it, f, a0: room > 0 ? a0 + pad : mid, a1: room > 0 ? a1 - pad : mid };
  });

  const toggle = (i: number) =>
    setHidden((h) => (h.includes(i) ? h.filter((x) => x !== i) : items.length - h.length > 1 ? [...h, i] : h));
  const act = active !== null ? segs[active] : null;
  // 32px (2×) hero number when the hole is big enough, else 16px (1×)
  const big = 2 * r - thickness >= 200;
  const box = { w: D, h: H };

  if (!data.length) return <p className={`py-10 text-center text-base ${muted}`}>No data</p>;

  return (
    <div ref={rootRef} className={cx("w-full", side ? "flex items-center gap-8" : "flex flex-col items-center gap-5", className)}>
      <div ref={wrapRef} className="relative shrink-0" style={{ width: D, height: H }}>
        <div role="img" aria-label={ariaLabel ?? `${semi ? "Gauge" : "Donut"} chart. Total ${formatValue(total)}`} className="absolute inset-0" style={{ transform: `translate(${snap.x}px, ${snap.y}px)` }}>
          {/* track: a black well */}
          <Track
            centre={centre}
            r={r}
            width={thickness}
            a0={semi ? S + pad : 0}
            a1={semi ? S + A - pad : Math.PI * 2}
            size={box}
          />
          {segs.map((sg, i) => (
            <Arc
              key={i}
              centre={centre}
              r={r}
              a0={sg.a0}
              a1={sg.a1}
              color={sg.color}
              width={sg.off ? 0 : active === i ? thickness + 4 : thickness}
              dim={active !== null && active !== i}
              animated={anim}
              delay={0.12 + i * 0.09}
              label={`${sg.label}: ${formatValue(sg.value)}`}
              size={box}
              onEnter={() => setActive(i)}
              onLeave={() => setActive(null)}
              onClick={() => setActive((a) => (a === i ? null : i))}
            />
          ))}
        </div>

        {/* centre readout */}
        <div className={cx("pointer-events-none absolute inset-x-0 flex flex-col items-center text-center", semi ? "bottom-0 justify-end" : "inset-y-0 justify-center")}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active ?? "total"}
              className="max-w-[70%]"
              initial={{ opacity: 0, y: reduce ? 0 : 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -4 }}
              transition={{ duration: 0.16, ease: EASE_OUT }}
            >
              <p className={`truncate text-base ${muted}`}>{act ? act.label : centerLabel}</p>
              <p className={cx("truncate tabular-nums text-[#ffffff]", big ? "text-2xl" : "text-base")}>
                {act ? formatValue(act.value) : <AnimatedNumber value={total} format={formatValue} fromZero={anim} />}
              </p>
              {act && <p className={`text-base tabular-nums ${muted}`}>{Math.round(act.f * 100)}%</p>}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {showLegend && (
        <ul className={cx("w-full", side ? "max-w-[280px] flex-1" : "max-w-sm")} aria-label="Legend">
          {segs.map((sg, i) => (
            <li key={i}>
              <button
                type="button"
                aria-pressed={!sg.off}
                onClick={() => toggle(i)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                // list row: the hovered/focused series takes the Ore row hover
                // face; white is keyboard focus only.
                className={cx(
                  "flex h-[44px] w-full items-center gap-3 px-[10px] text-left text-base outline-none focus-visible:shadow-[inset_0_0_0_2px_#ffffff] [-webkit-tap-highlight-color:transparent]",
                  active === i && "bg-[#424444]",
                )}
              >
                <span
                  className="size-4 shrink-0 shadow-[0_0_0_2px_#1e1e1f]"
                  style={{ background: sg.off ? "#48494a" : sg.color }}
                  aria-hidden
                />
                <span className={cx("min-w-0 flex-1 truncate", sg.off ? "text-[#8c8d90] line-through" : "text-[#ffffff]")}>{sg.label}</span>
                <span className={cx("tabular-nums", sg.off ? "text-[#8c8d90]" : "text-[#ffffff]")}>{formatValue(sg.value)}</span>
                <span className={`w-12 text-right text-base tabular-nums ${muted}`}>{sg.off ? "—" : `${Math.round(sg.f * 100)}%`}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
