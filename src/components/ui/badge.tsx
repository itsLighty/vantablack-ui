"use client";

import * as React from "react";
import { AnimatePresence, motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "../../lib/utils";
import { useMotionHold } from "../../lib/motion-hold";

const spring = { type: "spring", stiffness: 520, damping: 36, mass: 0.6 } as const;

export type BadgeVariant = "soft" | "solid" | "outline";
export type BadgeTone = "neutral" | "success" | "warning" | "danger";

// Ore UI tags (OreTag, the shared mc-tag primitive): 32px tall, flat face,
// 1-unit #120c10 outline, no rounding. Ore tags are always pastel with
// #1e1418 ink (never vibrant fills with white text); the only dark tag is
// #2a1d24 with white ink.
// soft    = pastel tone; neutral = grey #ebe3cb
// solid   = pastel tone; neutral = dark #2a1d24
// outline = pastel tone; neutral = dark #2a1d24
const tones: Record<Exclude<BadgeTone, "neutral">, string> = {
  success: "mc-tag mc-tag-green",
  warning: "mc-tag [--tag-bg:#d9a441] [--tag-text:#1e1418]",
  danger: "mc-tag mc-tag-red",
};
const styles: Record<BadgeVariant, Record<BadgeTone, string>> = {
  soft: { neutral: "mc-tag", ...tones },
  solid: { neutral: "mc-tag mc-tag-dark", ...tones },
  outline: { neutral: "mc-tag mc-tag-dark", ...tones },
};

export type BadgeProps = Omit<HTMLMotionProps<"span">, "children"> & {
  variant?: BadgeVariant;
  tone?: BadgeTone;
  /** Leading status dot. */
  dot?: boolean;
  /** Soft ping on the dot, use for live status only. */
  pulse?: boolean;
  /**
   * Hold the ping still. Also automatic under prefers-reduced-motion or when
   * the page sets data-motion-paused on <html>.
   */
  paused?: boolean;
  /** Shows an × button (chip). */
  onRemove?: () => void;
  children?: React.ReactNode;
};

export function Badge({
  variant = "soft",
  tone = "neutral",
  dot,
  pulse,
  paused = false,
  onRemove,
  className,
  style,
  children,
  ...props
}: BadgeProps) {
  const hold = useMotionHold(paused);
  // strings & numbers roll when they change (counts, status labels)
  const roll = typeof children === "string" || typeof children === "number";
  const tag = styles[variant][tone];

  return (
    <motion.span
      style={style}
      className={cn(
        "relative whitespace-nowrap text-base font-normal",
        tag,
        // chip: the 28px seamless close fills the tag height (32px minus the 4px outline)
        onRemove && "py-0 pr-0",
        className
      )}
      {...props}
    >
      {dot && (
        <span className="relative flex size-2 shrink-0">
          {pulse && !hold && (
            <span className="absolute inset-0 animate-ping bg-current opacity-60 motion-reduce:animate-none" />
          )}
          <span className="relative size-2 bg-current" />
        </span>
      )}

      {roll ? (
        <span className="relative inline-flex overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={String(children)}
              initial={{ y: "70%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-70%", opacity: 0 }}
              transition={spring}
              className="inline-block tabular-nums"
            >
              {children}
            </motion.span>
          </AnimatePresence>
        </span>
      ) : (
        children
      )}

      {onRemove && (
        <button
          type="button"
          aria-label="Remove"
          onClick={onRemove}
          // Ore light seamless close: 10px pixel cross in the tag ink,
          // rgba(0,0,0,.3) face on hover, 1-unit ring in the tag ink on focus
          className="-ml-[4px] grid size-[28px] cursor-pointer place-items-center text-current outline-none hover:bg-mc-950/30 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-solid focus-visible:outline-current"
        >
          <svg viewBox="0 0 5 5" width={10} height={10} fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
            <path d="M0 0h1v1H0zM1 1h1v1H1zM2 2h1v1H2zM3 1h1v1H3zM4 0h1v1H4zM1 3h1v1H1zM0 4h1v1H0zM3 3h1v1H3zM4 4h1v1H4z" />
          </svg>
        </button>
      )}
    </motion.span>
  );
}
