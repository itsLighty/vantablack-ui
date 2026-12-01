"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { motion, useSpring } from "framer-motion";

/* -------------------------------------------------------------------------- */
/*  Shared chart primitives                                                    */
/*                                                                             */
/*  Used by BarChart, DonutChart and ActivityHeatmap. Kept in src/lib so the   */
/*  registry generator ships it as a shared `registry:lib` dependency.         */
/* -------------------------------------------------------------------------- */

// Brand gold first, then categorical colours ordered for contrast between neighbouring series.
export const CHART_COLORS = ["#e1be7b", "#89afff", "#9ddf77", "#ad99e7", "#89ffe1", "#ff8a8a"];

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const SPRING = { type: "spring", duration: 0.5, bounce: 0 } as const;

export const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

const compactFmt = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
export const fullFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
export const defaultFormat = (n: number) => fullFmt.format(n);
export const defaultTick = (n: number) => compactFmt.format(n);

export const ring = "";
export const muted = "text-mc-300";
export const focus = "outline-none";

// "Nice" step so that step × 4 covers `raw × 4`
export function niceStep(raw: number) {
  if (!(raw > 0) || !isFinite(raw)) return 1;
  const exp = Math.floor(Math.log10(raw));
  const base = raw / 10 ** exp;
  const nice = base <= 1 ? 1 : base <= 2 ? 2 : base <= 2.5 ? 2.5 : base <= 5 ? 5 : 10;
  return nice * 10 ** exp;
}

/** Container width via ResizeObserver (initial value keeps SSR output sensible) */
export function useElementWidth<T extends HTMLElement>(initial: number) {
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

/** Clear a hover/tap selection when the user taps outside the chart (touch) */
export function useDismissOutside(ref: RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [ref, open, close]);
}

/* ---------------------------------- Tooltip -------------------------------- */

export function Tooltip({
  pos,
  boundsWidth,
  children,
}: {
  pos: { x: number; y: number } | null;
  boundsWidth: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const x = useSpring(0, { stiffness: 520, damping: 42, mass: 0.6 });
  const y = useSpring(0, { stiffness: 520, damping: 42, mass: 0.6 });

  useLayoutEffect(() => {
    if (!pos) {
      seen.current = false;
      return;
    }
    const w = ref.current?.offsetWidth ?? 130;
    const h = ref.current?.offsetHeight ?? 60;

    // Stay inside the chart, then nudge back inside the viewport so the
    // tooltip never gets clipped when the card sits near a screen edge.
    let tx = clamp(pos.x - w / 2, 0, Math.max(0, boundsWidth - w));

    // Prefer above the anchor, flip below when the top is cramped, and clamp
    // to the viewport when neither side has enough room.
    let ty = pos.y - h - 12;

    const host = ref.current?.offsetParent as HTMLElement | null;
    const box = host?.getBoundingClientRect();
    if (box && typeof window !== "undefined") {
      const pad = 8;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      tx = clamp(tx, pad - box.left, Math.max(pad - box.left, vw - pad - w - box.left));

      const anchorY = box.top + pos.y;
      const spaceAbove = anchorY - pad;
      const spaceBelow = vh - pad - anchorY;
      if (spaceAbove < h + 12 && spaceBelow > spaceAbove) ty = pos.y + 18;
      ty = clamp(ty, pad - box.top, Math.max(pad - box.top, vh - pad - h - box.top));
    } else if (ty < 0) {
      ty = pos.y + 18;
    }

    if (!seen.current) {
      x.jump(tx);
      y.jump(ty);
      seen.current = true;
    } else {
      x.set(tx);
      y.set(ty);
    }
  }, [pos, boundsWidth, x, y]);

  return (
    <motion.div
      ref={ref}
      aria-hidden
      // The game's item tooltip (tooltip/background + frame sprites).
      className="mc-tooltip pointer-events-none absolute left-0 top-0 z-20 min-w-[112px] text-base"
      style={{ x, y }}
      initial={false}
      animate={{ opacity: pos ? 1 : 0 }}
      transition={{ duration: 0.14, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

export function Dot({ color }: { color: string }) {
  return <span className="inline-block h-2 w-2 shrink-0" style={{ background: color }} aria-hidden />;
}

/* ---------------------------------- Card ----------------------------------- */

export function ChartCard({
  title,
  description,
  actions,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    // A dark popup panel (popup/background sprite), title white, description §7.
    <section className={`mc-popup min-w-0 p-3 text-mc-50 sm:p-4 ${className}`}>
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-normal text-mc-50">{title}</h3>
          {description && <p className={`mt-0.5 text-base ${muted}`}>{description}</p>}
        </div>
        {actions}
      </header>
      {children}
    </section>
  );
}

export function SegmentedControl<T extends string>({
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
  const id = useId();
  return (
    // Ore selectable button group: fused outlines, the current choice is the
    // green face sunk into its ledge with the white indicator bar.
    <div role="radiogroup" aria-label={label} className="relative inline-flex shrink-0 gap-0">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            data-group={id}
            onClick={() => onChange(o.value)}
            className={cx("mc-button mc-selectable relative h-[54px] min-w-[64px] px-3 text-base [-webkit-tap-highlight-color:transparent] [&:not(:first-child)]:-ml-[2px]", on ? "mc-button-current" : "mc-button-general")}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
