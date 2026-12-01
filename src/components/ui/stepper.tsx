"use client";

import * as React from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { cn } from "../../lib/utils";

const spring = { type: "spring", stiffness: 420, damping: 34, mass: 0.8 } as const;
const fill = { duration: 0.35, ease: [0.32, 0.72, 0, 1] } as const;

export interface Step {
  title: string;
  description?: string;
}

export interface StepperProps {
  steps: Step[];
  /** Zero-based index of the active step. */
  current: number;
  /** Makes completed steps clickable (jump back). */
  onStepChange?: (index: number) => void;
  orientation?: "horizontal" | "vertical";
  className?: string;
}

export function Stepper({ steps, current, onStepChange, orientation = "horizontal", className }: StepperProps) {
  const uid = React.useId();
  const vertical = orientation === "vertical";
  const last = steps.length - 1;

  // don't replay the check fade-in for steps that are already done on first paint
  const ready = React.useRef(false);
  React.useEffect(() => {
    ready.current = true;
  }, []);

  return (
    <ol aria-label="Progress" className={cn(vertical ? "flex flex-col" : "flex w-full min-w-0 items-center", className)}>
      {steps.map((step, i) => {
        const state = i < current ? "complete" : i === current ? "current" : "upcoming";
        const clickable = !!onStepChange && state === "complete";

        const indicator = (
          // Each step is an Ore selectable icon tile (#120c10 frame, #45343d
          // face, #4d3b45 ledge). The current step is a full raised gold tile
          // covering the whole box (#e1be7b face, light top-left, #c9a463
          // right edge, #8a6a36 ledge) that slides between tiles (layoutId).
          <span className="relative flex size-11 shrink-0 flex-col bg-[#120c10] p-[2px]">
            <span
              className={cn(
                "grid flex-1 place-items-center border-b-2 border-r-2 border-[#58464f] bg-[#45343d] shadow-[inset_2px_2px_0_rgb(255_255_255/0.2)]",
                clickable && "group-hover:bg-[#4d3b45] group-focus-visible:bg-[#4d3b45]"
              )}
            />
            <span className="block h-1 shrink-0 bg-[#4d3b45]" />
            {state === "current" && (
              <motion.span
                layoutId={`${uid}-ring`}
                transition={spring}
                className="pointer-events-none absolute inset-[2px] bg-[#e1be7b] shadow-[inset_2px_2px_0_rgb(255_255_255/0.35),inset_0_-4px_0_#8a6a36,inset_0_-6px_0_#c9a463,inset_-2px_0_0_#c9a463]"
              />
            )}
            <span
              className={cn(
                "absolute inset-x-0 grid place-items-center text-base leading-5 tabular-nums",
                "bottom-[6px] top-[2px]",
                state === "upcoming" ? "text-mc-300" : state === "current" ? "text-[#1e1418]" : "text-mc-50"
              )}
            >
              {state === "complete" ? (
                <motion.span
                  aria-hidden
                  className="grid place-items-center text-mc-green"
                  initial={ready.current ? { opacity: 0, y: -2 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.08, ease: "easeOut" }}
                >
                  {/* 7×7 Ore pixel check */}
                  <svg viewBox="0 0 7 7" width={14} height={14} fill="currentColor">
                    <path d="M6 1h1v1H6zM5 2h1v1H5zM4 3h1v1H4zM3 4h1v1H3zM2 5h1v1H2zM1 4h1v1H1zM0 3h1v1H0z" />
                  </svg>
                </motion.span>
              ) : (
                i + 1
              )}
            </span>
          </span>
        );

        const label = (
          <span
            className={cn(
              "flex flex-col gap-1 text-left text-base leading-5",
              // horizontal labels never truncate: the connectors give up the space
              !vertical && "hidden shrink-0 whitespace-nowrap md:flex",
              vertical && "min-w-0",
              vertical && "pt-3"
            )}
          >
            <span className={cn(vertical && "truncate", state === "upcoming" ? "text-mc-300" : "text-mc-50")}>
              {step.title}
              {state === "complete" && <span className="sr-only"> (completed)</span>}
            </span>
            {step.description && vertical && (
              <span className={cn("truncate", state === "upcoming" ? "text-mc-400" : "text-mc-300")}>
                {step.description}
              </span>
            )}
          </span>
        );

        const row = clickable ? (
          <button
            type="button"
            onClick={() => onStepChange!(i)}
            className={cn(
              "group flex gap-3 text-left outline-none cursor-pointer focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50 focus-visible:outline-offset-2",
              vertical ? "min-w-0 items-start" : "shrink-0 items-center"
            )}
          >
            {indicator}
            {label}
          </button>
        ) : (
          <div className={cn("flex gap-3", vertical ? "min-w-0 items-start" : "shrink-0 items-center")}>
            {indicator}
            {label}
          </div>
        );

        return (
          <li
            key={i}
            aria-current={state === "current" ? "step" : undefined}
            className={cn(
              vertical ? "relative pb-8 last:pb-0" : "flex items-center",
              // every non-last step grows by the same amount from its content
              // width, so all connectors end up exactly the same length
              !vertical && (i < last ? "min-w-0 flex-auto" : "flex-none")
            )}
          >
            {row}

            {i < last && (
              // Ore progress bar (#392a32 track, #6e5c66 frame, fill over the frame)
              <span
                aria-hidden
                className={cn(
                  "mc-progress block",
                  vertical ? "absolute! bottom-2 left-[18px] top-[52px] w-2" : "mx-3 min-w-6 flex-1"
                )}
                style={vertical ? { height: "auto" } : undefined}
              >
                <motion.span
                  initial={false}
                  animate={vertical ? { scaleX: 1, scaleY: i < current ? 1 : 0 } : { scaleX: i < current ? 1 : 0, scaleY: 1 }}
                  transition={fill}
                  className={cn(
                    "mc-progress-fill absolute! inset-0 block",
                    vertical ? "origin-top" : "origin-left"
                  )}
                />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ───────────── panels: slide in the direction you're travelling ───────────── */

const slide: Variants = {
  enter: (d: number) => ({ x: d * 24, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: d * -24, opacity: 0 }),
};

export interface StepPanelsProps {
  current: number;
  /** One child per step, in order. */
  children: React.ReactNode;
  className?: string;
}

export function StepPanels({
  current,
  children,
  className,
}: StepPanelsProps) {
  const panels = React.Children.toArray(children);
  const prev = React.useRef(current);
  const dir = current >= prev.current ? 1 : -1;
  React.useEffect(() => {
    prev.current = current;
  }, [current]);

  return (
    <div className={className}>
      <AnimatePresence mode="wait" initial={false} custom={dir}>
        <motion.div
          key={current}
          custom={dir}
          variants={slide}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.18, ease: [0.32, 0.72, 0, 1] }}
        >
          {panels[current]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
