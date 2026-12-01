"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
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

/* -------------------------------------------------------------------------- */
/*  TrafficCard                                                               */
/*                                                                            */
/*  A compact traffic block: a big visit count, a Day / Week switcher, and a   */
/*  stacked column chart where every channel is its own square block.         */
/*  Ore UI: popup body, selectable buttons, flat tooltip, 2px Ore grid.        */
/* -------------------------------------------------------------------------- */

// Ore data palette: one accent (brand gold) for the first channel, then the
// neutral parchment-to-plum ramp, light to dark.
export const TRAFFIC_COLORS = ["#e1be7b", "#ebe3cb", "#dcd1bc", "#aba092", "#6e5c66"];

const TOOLTIP_W = 232;
const HOVER_SPRING = { type: "spring", stiffness: 380, damping: 34 } as const;

export interface TrafficChannel {
  /** Matches a key in every point's `values` record */
  id: string;
  label: string;
  /** Any CSS color. Defaults to the built-in traffic palette */
  color?: string;
}

export interface TrafficPoint {
  /** Axis label, e.g. "Oct 04" */
  label: string;
  /** Channel id → visits for this interval */
  values: Record<string, number>;
}

export interface TrafficRange {
  id: string;
  /** Segmented-control label, e.g. "Day" */
  label: string;
  /** Caption under the title, e.g. "Last 20 days" */
  caption?: string;
  /** Headline total. Defaults to the sum of all points */
  total?: number;
  /** One column per entry, oldest → newest */
  points: TrafficPoint[];
}

export interface TrafficCardProps {
  ranges: TrafficRange[];
  channels: TrafficChannel[];
  /** Initial range id (default: the first range) */
  defaultRange?: string;
  onRangeChange?: (id: string) => void;
  title?: string;
  /** Noun next to the headline number */
  unit?: string;
  /** Formats the headline, axis, tooltip, and screen-reader values */
  format?: (n: number) => string;
  /** Chart height in pixels */
  height?: number;
  /** Entrance animation (also disabled by prefers-reduced-motion) */
  animated?: boolean;
  className?: string;
}

/** Snap a CSS length to the 2px Minecraft GUI pixel grid. */
const px2 = (v: number) => Math.round(v / 2) * 2;

/* --------------------------------- switch --------------------------------- */

function RangeSwitch<T extends string>({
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
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (dir: number) => {
    const current = options.findIndex((o) => o.value === value);
    const next = (current + dir + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          move(1);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          move(-1);
        }
      }}
      className="relative inline-flex shrink-0 gap-0"
    >
      {options.map((o, index) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            // Ore selectable buttons: the current choice sinks in gold with
            // the white indicator bar; neighbours fuse their outlines.
            className={cx(
              "mc-button mc-selectable relative px-[10px] text-base leading-5 whitespace-nowrap [-webkit-tap-highlight-color:transparent]",
              index > 0 && "-ml-[2px]",
              on ? "mc-button-current z-[1]" : "mc-button-general",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* --------------------------------- number --------------------------------- */

function AnimatedNumber({
  value,
  format,
  animated,
}: {
  value: number;
  format: (n: number) => string;
  animated: boolean;
}) {
  const reduce = useReducedMotion();
  const shown = useMotionValue(value);
  const fmt = useRef(format);
  fmt.current = format;
  const text = useTransform(shown, (v) => fmt.current(v));
  const first = useRef(true);

  // Start the first browser frame at zero without flashing the final value
  // that the server rendered.
  useLayoutEffect(() => {
    if (!first.current) return;
    first.current = false;
    if (animated && !reduce) shown.jump(0);
  }, [animated, reduce, shown]);

  useEffect(() => {
    if (!animated || reduce) {
      shown.set(value);
      return;
    }
    const controls = animate(shown, value, { duration: 0.9, ease: EASE_OUT });
    return () => controls.stop();
  }, [value, animated, reduce, shown]);

  return <motion.span>{text}</motion.span>;
}

/* ---------------------------------- card ---------------------------------- */

const countFormat = (n: number) => defaultFormat(Math.round(n));

export function TrafficCard({
  ranges,
  channels,
  defaultRange,
  onRangeChange,
  title = "Traffic",
  unit = "visits",
  format = countFormat,
  height = 132,
  animated = true,
  className = "",
}: TrafficCardProps) {
  const reduce = useReducedMotion();
  const anim = animated && !reduce;
  const [rangeId, setRangeId] = useState(defaultRange ?? ranges[0]?.id ?? "");
  const [active, setActive] = useState<number | null>(null);
  const cardRef = useRef<HTMLElement>(null);
  const [boxRef, width] = useElementWidth<HTMLDivElement>(340);
  useDismissOutside(cardRef, active !== null, useCallback(() => setActive(null), []));

  const range = ranges.find((r) => r.id === rangeId) ?? ranges[0];

  const points = range?.points ?? [];
  const n = points.length;
  const valueOf = (point: TrafficPoint, channel: TrafficChannel) =>
    Math.max(0, Number(point.values[channel.id]) || 0);
  const columnTotals = points.map((point) =>
    channels.reduce((sum, channel) => sum + valueOf(point, channel), 0),
  );
  const total = range?.total ?? columnTotals.reduce((sum, v) => sum + v, 0);

  const padTop = 6;
  const gapY = 2;
  const maxTotal = Math.max(1, ...columnTotals);
  const maxSegments = Math.max(
    1,
    ...points.map((point) => channels.filter((channel) => valueOf(point, channel) > 0).length),
  );
  const scale = Math.max(1, height - padTop - gapY * (maxSegments - 1)) / maxTotal;
  const stepX = width / Math.max(1, n);
  const barW = clamp(px2(stepX * 0.44), 4, 10);

  const colorOf = (channel: TrafficChannel, index: number) =>
    channel.color ?? TRAFFIC_COLORS[index % TRAFFIC_COLORS.length];

  const columns = points.map((point, i) => {
    const segments: { id: string; y: number; h: number; color: string }[] = [];
    let cursor = height;
    channels.forEach((channel, ci) => {
      const value = valueOf(point, channel);
      if (value <= 0) return;
      const h = Math.max(2, px2(value * scale));
      segments.push({ id: channel.id, y: cursor - h, h, color: colorOf(channel, ci) });
      cursor -= h + gapY;
    });
    return {
      x: px2(stepX * i + stepX / 2 - barW / 2),
      // Segments stack upward, so the last one drawn sits at the top.
      top: segments[segments.length - 1]?.y ?? height,
      segments,
    };
  });

  const chooseRange = (id: string) => {
    setRangeId(id);
    setActive(null);
    onRangeChange?.(id);
  };

  /* hover ring + tooltip: placed at once when they appear, then glide */
  const ringX = useMotionValue(0);
  const ringY = useMotionValue(0);
  const ringH = useMotionValue(0);
  const tipX = useMotionValue(0);
  const hovered = useRef(false);
  useEffect(() => {
    const column = active !== null ? columns[active] : undefined;
    if (!column) {
      hovered.current = false;
      return;
    }
    const right = column.x + barW + 8;
    const target = {
      x: column.x - 4,
      y: column.top - 4,
      h: height - column.top + 8,
      tip: right + TOOLTIP_W <= width ? right : Math.max(4, column.x - 8 - TOOLTIP_W),
    };
    if (!hovered.current) {
      ringX.jump(target.x);
      ringY.jump(target.y);
      ringH.jump(target.h);
      tipX.jump(target.tip);
      hovered.current = true;
      return;
    }
    const transition = reduce ? { duration: 0 } : HOVER_SPRING;
    animate(ringX, target.x, transition);
    animate(ringY, target.y, transition);
    animate(ringH, target.h, transition);
    animate(tipX, target.tip, transition);
  }, [active, columns, width, height, barW, reduce, ringX, ringY, ringH, tipX]);

  const move = (e: ReactPointerEvent<SVGRectElement>) => {
    if (n < 1) return;
    const box = e.currentTarget.getBoundingClientRect();
    setActive(clamp(Math.floor((e.clientX - box.left) / stepX), 0, n - 1));
  };
  const onKey = (e: ReactKeyboardEvent) => {
    if (!n) return;
    if (e.key === "ArrowRight") setActive((a) => clamp((a ?? n - 2) + 1, 0, n - 1));
    else if (e.key === "ArrowLeft") setActive((a) => clamp((a ?? n) - 1, 0, n - 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(n - 1);
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  };

  return (
    <section
      ref={cardRef}
      aria-label={title}
      className={`mc-popup w-full min-w-0 select-none p-2 text-mc-300 ${className}`}
    >
      {/* header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-normal text-mc-50">
            {title}
          </h3>
          {range?.caption && <p className="mt-1 truncate text-base text-mc-300">{range.caption}</p>}
        </div>
        {ranges.length > 1 && (
          <RangeSwitch
            label="Traffic range"
            value={range?.id ?? ""}
            onChange={chooseRange}
            options={ranges.map((r) => ({ value: r.id, label: r.label }))}
          />
        )}
      </div>

      {/* headline */}
      <p className="mt-4 flex items-baseline gap-2">
        <span className="text-2xl font-normal text-mc-50">
          <AnimatedNumber value={total} format={format} animated={anim} />
        </span>
        <span className="text-base text-mc-300">{unit}</span>
      </p>

      {/* chart */}
      <div ref={boxRef} className="relative mt-4" style={{ height }}>
        {n > 1 && (
          <svg
            width={width}
            height={height}
            role="img"
            aria-label={`${title} by ${channels.map((c) => c.label).join(", ")} across ${n} intervals, from ${points[0].label} to ${points[n - 1].label}. Use the left and right arrow keys to inspect each interval.`}
            tabIndex={0}
            onKeyDown={onKey}
            onBlur={() => setActive(null)}
            shapeRendering="crispEdges"
            className="relative z-[1] block touch-pan-y overflow-visible outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-mc-50"
          >
            {/* stacked square blocks */}
            <g key={range?.id}>
              {columns.map((column, i) => (
                <g key={i}>
                  <motion.g
                    initial={anim ? { opacity: 0, scaleY: 0.9 } : false}
                    animate={{ opacity: 1, scaleY: 1 }}
                    transition={anim ? { duration: 0.55, ease: EASE_OUT, delay: i * 0.02 } : { duration: 0 }}
                    style={{ transformBox: "fill-box", transformOrigin: "bottom" }}
                  >
                    {column.segments.map((segment) => (
                      <rect
                        key={segment.id}
                        x={column.x}
                        y={segment.y}
                        width={barW}
                        height={segment.h}
                        fill={segment.color}
                        style={{
                          // Dim other columns the way the game shades text: a darker copy of the colour.
                          fill:
                            active !== null && active !== i
                              ? `color-mix(in srgb, ${segment.color} 35%, #0a0709)`
                              : segment.color,
                        }}
                      />
                    ))}
                  </motion.g>
                </g>
              ))}
            </g>

            {/* pointer surface */}
            <rect
              x={0}
              y={0}
              width={width}
              height={height}
              fill="transparent"
              onPointerMove={move}
              onPointerDown={move}
              onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
            />
          </svg>
        )}

        {/* Ore hover face behind the hovered stack (white is focus only) */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-0 bg-[#40303a]"
          style={{
            x: ringX,
            y: ringY,
            height: ringH,
            width: barW + 8,
          }}
          initial={false}
          animate={{ opacity: active === null ? 0 : 1 }}
          transition={{ duration: 0.12 }}
        />

        {/* one tooltip glides beside the hovered column */}
        <motion.div
          aria-hidden
          className="mc-tooltip pointer-events-none absolute left-0 top-0 z-20 text-base"
          style={{ x: tipX, width: TOOLTIP_W }}
          initial={false}
          animate={{ opacity: active === null ? 0 : 1 }}
          transition={{ duration: 0.14, ease: EASE_OUT }}
        >
          {active !== null && points[active] && (
            <>
              <p className="mb-1 flex items-baseline justify-between gap-2 text-mc-50">
                <span className="truncate">{points[active].label}</span>
                <span className="shrink-0">{format(columnTotals[active] ?? 0)}</span>
              </p>
              <ul>
                {channels.map((channel, ci) => {
                  const value = valueOf(points[active], channel);
                  if (value <= 0) return null;
                  return (
                    <li key={channel.id} className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2 text-mc-300">
                        <span
                          className="inline-block size-2 shrink-0"
                          style={{ background: colorOf(channel, ci) }}
                        />
                        <span className="truncate">{channel.label}</span>
                      </span>
                      <span className="shrink-0 text-mc-50">
                        {format(value)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </motion.div>

        {n < 2 && <p className="absolute inset-0 grid place-items-center text-base text-mc-300">Not enough data</p>}
      </div>

      {/* axis */}
      <div className="mt-2 flex items-center justify-between gap-2 text-base text-mc-300">
        <span>{points[0]?.label}</span>
        <span>{points[n - 1]?.label}</span>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {active !== null && points[active]
          ? `${points[active].label}: ${format(columnTotals[active] ?? 0)} ${unit}`
          : ""}
      </p>

      <table className="sr-only">
        <caption>{`${title} by channel, ${range?.label ?? ""} (${range?.caption ?? ""})`}</caption>
        <thead>
          <tr>
            <th scope="col">Interval</th>
            {channels.map((channel) => (
              <th key={channel.id} scope="col">
                {channel.label}
              </th>
            ))}
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point, i) => (
            <tr key={i}>
              <th scope="row">{point.label}</th>
              {channels.map((channel) => (
                <td key={channel.id}>{format(valueOf(point, channel))}</td>
              ))}
              <td>{format(columnTotals[i])}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">All</th>
            {channels.map((channel) => (
              <td key={channel.id}>{format(points.reduce((sum, p) => sum + valueOf(p, channel), 0))}</td>
            ))}
            <td>{format(total)}</td>
          </tr>
        </tfoot>
      </table>
    </section>
  );
}

export default TrafficCard;
