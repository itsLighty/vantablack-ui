"use client";

import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import {
  clamp,
  cx,
  defaultFormat,
  useDismissOutside,
  useElementWidth,
} from "../../lib/chart-primitives";
import { pctText } from "../../lib/dashboard-chart-utils";

/* -------------------------------------------------------------------------- */
/*  FunnelChart                                                               */
/*                                                                            */
/*  Conversion funnel with drop-off bridges and loss chips per stage.         */
/*  Ore UI edition: every stage is an Ore progress bar — #392a32 track in a   */
/*  1-unit #6e5c66 frame with a 1-unit dark right/bottom edge — whose         */
/*  full-height fill (one Ore accent, light top/left bevel) is centred so the */
/*  stages still read as a funnel. Stair-stepped #1a1216 bridges join the     */
/*  fills, drop-offs are dark-gray Ore tags, the tooltip is the Ore tooltip.  */
/* -------------------------------------------------------------------------- */

export interface FunnelStage {
  label: string;
  value: number;
  color?: string;
}

export interface FunnelChartProps {
  stages: FunnelStage[];
  formatValue?: (n: number) => string;
  /** Overall conversion + biggest drop-off line above the chart (default true) */
  showSummary?: boolean;
  animated?: boolean;
  ariaLabel?: string;
  className?: string;
}

/** Row heights in px (all multiples of one Ore unit = 2px). */
const F = { text: 28, bar: 24, bridge: 36 };
const STEP = 2;
const snap = (v: number) => Math.round(v / STEP) * STEP;

/** One Ore accent for every stage (brand gold, the progress-bar fill). */
const ACCENT = "#e1be7b";
const ACCENT_HOT = "#ebcd92";

/** SVG text in the Ore body font (no text shadow); `color` mirrors `fill`. */
function ShadowText({
  fill,
  children,
  style,
  ...rest
}: Omit<React.SVGProps<SVGTextElement>, "children"> & {
  fill: string;
  /** Either content, or a render function that styles a tspan in a colour. */
  children: React.ReactNode | ((tint: (c: string) => React.CSSProperties) => React.ReactNode);
}) {
  const tint = (c: string) => ({ fill: c, color: c });
  return (
    <text fill={fill} style={{ color: fill, ...style }} {...rest}>
      {typeof children === "function" ? children(tint) : children}
    </text>
  );
}

/** Ore tooltip that follows the hovered stage. */
function McTooltip({
  pos,
  boundsWidth,
  children,
}: {
  pos: { x: number; y: number } | null;
  boundsWidth: number;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const x = useSpring(0, { stiffness: 520, damping: 42, mass: 0.6 });
  const y = useSpring(0, { stiffness: 520, damping: 42, mass: 0.6 });
  // Small overhang allowed past the chart edges.
  const M = 0;

  useLayoutEffect(() => {
    if (!pos) {
      seen.current = false;
      return;
    }
    const w = ref.current?.offsetWidth ?? 160;
    const h = ref.current?.offsetHeight ?? 90;
    const tx = snap(clamp(pos.x - w / 2, -M, Math.max(-M, boundsWidth - w + M)));
    let ty = pos.y - h - 8;
    if (ty < 0) ty = pos.y + F.bar + 8;
    if (!seen.current) {
      x.jump(tx);
      y.jump(snap(ty));
      seen.current = true;
    } else {
      x.set(tx);
      y.set(snap(ty));
    }
  }, [pos, boundsWidth, x, y]);

  return (
    <motion.div
      ref={ref}
      aria-hidden
      className="mc-tooltip pointer-events-none absolute left-0 top-0 z-20 min-w-[200px] whitespace-nowrap text-base leading-5"
      style={{ x, y }}
      initial={false}
      animate={{ opacity: pos ? 1 : 0 }}
      transition={{ duration: 0.1 }}
    >
      {children}
    </motion.div>
  );
}

export function FunnelChart({
  stages,
  formatValue = defaultFormat,
  showSummary = true,
  animated = true,
  ariaLabel,
  className = "",
}: FunnelChartProps) {
  const reduce = useReducedMotion();
  const anim = animated && !reduce;
  const [rootRef, rawWidth] = useElementWidth<HTMLDivElement>(480);
  const width = Math.floor(rawWidth / STEP) * STEP;
  const [active, setActive] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  useDismissOutside(wrapRef, active !== null, useCallback(() => setActive(null), []));

  const n = stages.length;
  const top = Math.max(1e-9, stages[0]?.value ?? 1);
  const maxV = Math.max(top, ...stages.map((s) => s.value));
  // Narrow charts stack the value under the label instead of beside it.
  const narrow = width < 380;
  const TXT = narrow ? 48 : F.text;
  const block = TXT + F.bar + F.bridge;
  const H = n * (TXT + F.bar) + Math.max(0, n - 1) * F.bridge + STEP;
  const color = (i: number, hot = false) => stages[i].color ?? (hot ? ACCENT_HOT : ACCENT);
  // Track = chart width minus the 1-unit dark right edge. Fill widths are
  // snapped to 4px so the centred fills stay on the 2px grid.
  const trackW = width - STEP;
  const w = (i: number) => clamp(Math.round((trackW * Math.max(0, stages[i].value)) / maxV / 4) * 4, 16, trackW);
  const bx = (i: number) => snap((trackW - w(i)) / 2);
  const pct = (i: number) => (stages[i].value / top) * 100;
  const drop = (i: number) => (stages[i].value > 0 ? (1 - stages[i + 1].value / stages[i].value) * 100 : 0);

  // Stair-stepped bridge: the old S-curve, sampled every GUI pixel row and
  // snapped to the 2px grid (always the same number of points so `d` tweens).
  const bridge = (i: number) => {
    const yb = i * block + TXT + F.bar + STEP;
    const l1 = bx(i), r1 = l1 + w(i), l2 = bx(i + 1), r2 = l2 + w(i + 1);
    const rows = (F.bridge - STEP) / STEP;
    const ease = (t: number) => t * t * (3 - 2 * t);
    const right: string[] = [];
    const left: string[] = [];
    for (let k = 0; k < rows; k++) {
      const t = ease((k + 0.5) / rows);
      const y0 = yb + k * STEP;
      const xr = snap(r1 + (r2 - r1) * t);
      const xl = snap(l1 + (l2 - l1) * t);
      right.push(`L${xr} ${y0}L${xr} ${y0 + STEP}`);
      left.unshift(`L${xl} ${y0 + STEP}L${xl} ${y0}`);
    }
    return `M${l1} ${yb}L${r1} ${yb}${right.join("")}${left.join("")}Z`;
  };

  const summary = useMemo(() => {
    if (n < 2) return null;
    let worst = 0;
    for (let i = 0; i < n - 1; i++) if (drop(i) > drop(worst)) worst = i;
    return { conv: pct(n - 1), worst, dropPct: drop(worst) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stages]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") setActive((a) => clamp((a ?? -1) + 1, 0, n - 1));
    else if (e.key === "ArrowUp") setActive((a) => clamp((a ?? n) - 1, 0, n - 1));
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  };

  if (!n) return <p className="py-10 text-center text-base text-mc-300">No data</p>;
  const spring = reduce ? { duration: 0 } : ({ type: "spring", duration: 0.7, bounce: 0.1 } as const);
  const cur = active !== null ? stages[active] : null;
  const chipW = 84;
  const chipH = 28;

  return (
    <div ref={rootRef} className={cx("w-full", className)}>
      {showSummary && summary && (
        <div className="mb-5 flex flex-wrap items-baseline gap-x-6 gap-y-2 text-base leading-5">
          <p className="text-mc-50">
            <span>{pctText(summary.conv)}</span> <span className="text-mc-300">overall conversion</span>
          </p>
          <p className="text-mc-300">
            Biggest drop: {stages[summary.worst].label} → {stages[summary.worst + 1].label}{" "}
            <span className="text-mc-red">−{pctText(summary.dropPct)}</span>
          </p>
        </div>
      )}

      <div ref={wrapRef} className="relative" style={{ height: H }}>
        <svg
          width={width}
          height={H}
          role="img"
          aria-label={ariaLabel ?? `Funnel with ${n} stages from ${stages[0].label} to ${stages[n - 1].label}`}
          tabIndex={0}
          onKeyDown={onKey}
          onBlur={() => setActive(null)}
          shapeRendering="crispEdges"
          className="block touch-pan-y overflow-visible text-base outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-mc-50"
        >
          {/* bridges: the "lost" users between two stages (sunken #1a1216) */}
          {stages.slice(0, -1).map((_, i) => (
            <motion.path
              key={i}
              fill={active === i ? "#392a32" : "#1a1216"}
              initial={anim ? { opacity: 0, d: bridge(i) } : false}
              animate={{ opacity: active === null ? 1 : active === i ? 1 : 0.5, d: bridge(i) }}
              transition={anim ? { opacity: { duration: 0.4, delay: 0.3 + i * 0.1 }, d: spring } : { d: spring, opacity: { duration: 0.2 } }}
            />
          ))}

          {stages.map((s, i) => {
            const y = i * block;
            const dim = active !== null && active !== i;
            return (
              <g key={i} style={{ opacity: dim ? 0.5 : 1, transition: "opacity .2s" }}>
                <ShadowText x={0} y={y + 16} fill={active === i ? "#fbf9de" : "#dcd1bc"}>
                  {s.label}
                </ShadowText>
                <ShadowText x={narrow ? 0 : width} y={y + (narrow ? 38 : 16)} textAnchor={narrow ? "start" : "end"} fill="#fbf9de">
                  {(tint) => (
                    <>
                      {formatValue(s.value)}
                      <tspan style={tint("#dcd1bc")}> · {pctText(pct(i))}</tspan>
                    </>
                  )}
                </ShadowText>
                {/* Ore progress track: #6e5c66 frame, #392a32 well, dark right/bottom edge */}
                <rect x={0} y={y + TXT} width={trackW} height={F.bar} fill="#6e5c66" />
                <rect x={STEP} y={y + TXT + STEP} width={trackW - 2 * STEP} height={F.bar - 2 * STEP} fill="#392a32" />
                <rect x={trackW} y={y + TXT + STEP} width={STEP} height={F.bar} fill="rgb(10 7 9 / 0.5)" />
                <rect x={STEP} y={y + TXT + F.bar} width={trackW - STEP} height={STEP} fill="rgb(10 7 9 / 0.5)" />
                {/* full-height fill with the 1-unit light top/left bevel */}
                <motion.rect
                  y={y + TXT}
                  height={F.bar}
                  fill={color(i, active === i)}
                  initial={anim ? { x: trackW / 2, width: 0 } : false}
                  animate={{ x: bx(i), width: w(i) }}
                  transition={anim ? { type: "spring", duration: 0.9, bounce: 0.12, delay: i * 0.09 } : spring}
                />
                <motion.rect
                  y={y + TXT}
                  height={STEP}
                  fill="rgba(255,255,255,0.2)"
                  initial={anim ? { x: trackW / 2, width: 0 } : false}
                  animate={{ x: bx(i), width: w(i) }}
                  transition={anim ? { type: "spring", duration: 0.9, bounce: 0.12, delay: i * 0.09 } : spring}
                />
                <motion.rect
                  y={y + TXT + STEP}
                  width={STEP}
                  height={F.bar - STEP}
                  fill="rgba(255,255,255,0.2)"
                  initial={anim ? { x: trackW / 2 } : false}
                  animate={{ x: bx(i) }}
                  transition={anim ? { type: "spring", duration: 0.9, bounce: 0.12, delay: i * 0.09 } : spring}
                />
              </g>
            );
          })}

          {/* drop-off chips */}
          {stages.slice(0, -1).map((_, i) => {
            const yc = i * block + TXT + F.bar + STEP / 2 + F.bridge / 2;
            const hot = active === i;
            return (
              <motion.g
                key={i}
                initial={anim ? { opacity: 0 } : false}
                animate={{ opacity: active === null || hot ? 1 : 0.4 }}
                transition={{ duration: 0.3, delay: anim && active === null ? 0.6 + i * 0.1 : 0 }}
              >
                {/* Ore tag (dark-gray): 1-unit #120c10 frame, #2a1d24 face */}
                <rect x={snap(trackW / 2 - chipW / 2)} y={yc - chipH / 2} width={chipW} height={chipH} fill="#120c10" />
                <rect x={snap(trackW / 2 - chipW / 2) + STEP} y={yc - chipH / 2 + STEP} width={chipW - 2 * STEP} height={chipH - 2 * STEP} fill={hot ? "#392a32" : "#2a1d24"} />
                <ShadowText x={snap(trackW / 2)} y={yc + 6} textAnchor="middle" fill={hot ? "#ff8a8a" : "#fbf9de"}>
                  −{pctText(drop(i))}
                </ShadowText>
              </motion.g>
            );
          })}

          {/* hit areas */}
          {stages.map((_, i) => (
            <rect
              key={i}
              x={0}
              y={i * block}
              width={width}
              height={i === n - 1 ? TXT + F.bar : block}
              fill="transparent"
              onPointerEnter={() => setActive(i)}
              onPointerDown={() => setActive(i)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
            />
          ))}
        </svg>

        <McTooltip
          pos={active === null ? null : { x: width / 2, y: active * block + TXT }}
          boundsWidth={width}
        >
          {cur && active !== null && (
            <>
              <p className="mb-1 text-mc-50">{cur.label}</p>
              <p className="flex justify-between gap-4">
                <span className="text-mc-300">Users</span>
                <span className="text-mc-50">{formatValue(cur.value)}</span>
              </p>
              <p className="flex justify-between gap-4">
                <span className="text-mc-300">Of top</span>
                <span className="text-mc-50">{pctText(pct(active))}</span>
              </p>
              {active < n - 1 && (
                <p className="flex justify-between gap-4">
                  <span className="text-mc-300">Lost next</span>
                  <span className="text-mc-red">
                    −{formatValue(cur.value - stages[active + 1].value)} ({pctText(drop(active))})
                  </span>
                </p>
              )}
            </>
          )}
        </McTooltip>
      </div>

      <table className="sr-only">
        <caption>{ariaLabel ?? "Funnel data"}</caption>
        <thead>
          <tr>
            <th scope="col">Stage</th>
            <th scope="col">Users</th>
            <th scope="col">% of first stage</th>
          </tr>
        </thead>
        <tbody>
          {stages.map((s, i) => (
            <tr key={i}>
              <th scope="row">{s.label}</th>
              <td>{formatValue(s.value)}</td>
              <td>{pctText(pct(i))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
