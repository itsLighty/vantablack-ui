"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "../../lib/utils";

export type AlertTone = "neutral" | "info" | "success" | "warning" | "danger";

// Ore UI message strips (OreMessage, vibrant tone): flat Ore colour face, no
// outline, 2u/3u padding. Semantic fills from the palette: ivory ink on
// blue / red / plum, dark #1e1418 ink on the light green and amber fills.
const tones: Record<AlertTone, { msg: string; ink: string; glyph: GlyphName }> = {
  neutral: { msg: "#2a1d24", ink: "#fbf9de", glyph: "info" },
  info: { msg: "#2e6be5", ink: "#fbf9de", glyph: "info" },
  success: { msg: "#9ddf77", ink: "#1e1418", glyph: "check" },
  warning: { msg: "#d9a441", ink: "#1e1418", glyph: "bang" },
  danger: { msg: "#c93636", ink: "#fbf9de", glyph: "cross" },
};

// 6×6-unit pixel glyphs (12px at --op = 2px), drawn on the 2px grid.
type GlyphName = "info" | "check" | "bang" | "cross";
const GLYPHS: Record<GlyphName, string> = {
  info: "M2 0h2v1H2zM1 2h3v1H1zM2 3h2v2H2zM1 5h4v1H1z",
  check: "M5 1h1v1H5zM4 2h1v1H4zM3 3h1v1H3zM2 4h1v1H2zM1 3h1v1H1zM0 2h1v1H0z",
  bang: "M2 0h2v4H2zM2 5h2v1H2z",
  cross:
    "M0 0h1v1H0zM1 1h1v1H1zM2 2h2v2H2zM4 1h1v1H4zM5 0h1v1H5zM1 4h1v1H1zM0 5h1v1H0zM4 4h1v1H4zM5 5h1v1H5z",
};

// Ore close glyph: 7×7 units (14px) — 2×2 corner blocks, 1-unit diagonal
// steps and a 1-unit centre, the same path as mc-cross-button, drawn in
// currentColor so it follows the strip ink (#1e1418 on yellow).
const ORE_CROSS =
  "M0 0h2v2H0zM5 0h2v2H5zM2 2h1v1H2zM4 2h1v1H4zM3 3h1v1H3zM2 4h1v1H2zM4 4h1v1H4zM0 5h2v2H0zM5 5h2v2H5z";

function OreCrossGlyph() {
  return (
    <svg
      viewBox="0 0 7 7"
      width={14}
      height={14}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="block shrink-0"
    >
      <path d={ORE_CROSS} />
    </svg>
  );
}

function PixelGlyph({ name, className }: { name: GlyphName; className?: string }) {
  return (
    <svg
      viewBox="0 0 6 6"
      width={12}
      height={12}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={cn("block shrink-0", className)}
    >
      <path d={GLYPHS[name]} />
    </svg>
  );
}

export interface AlertProps extends Omit<React.ComponentProps<"div">, "title"> {
  tone?: AlertTone;
  /** Custom icon, or `false` for none. */
  icon?: React.ReactNode | false;
  dismissible?: boolean;
  /** Fires after the collapse animation finishes. */
  onDismiss?: () => void;
  /** Right-side slot, e.g. a button. */
  action?: React.ReactNode;
}

export function Alert({
  tone = "neutral",
  icon,
  dismissible,
  onDismiss,
  action,
  className,
  style,
  children,
  ...props
}: AlertProps) {
  const [visible, setVisible] = React.useState(true);
  const t = tones[tone];

  return (
    <AnimatePresence initial={false} onExitComplete={onDismiss}>
      {visible && (
        <motion.div
          key="alert"
          initial={false}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
          className="overflow-hidden"
        >
          <div
            role={tone === "danger" || tone === "warning" ? "alert" : "status"}
            data-tone={tone}
            className={cn(
              "mc-message flex w-full flex-wrap items-start gap-x-2 gap-y-2 text-left text-base sm:flex-nowrap",
              className,
            )}
            style={{ "--msg": t.msg, "--msg-text": t.ink, ...style } as React.CSSProperties}
            {...props}
          >
            {icon !== false && (
              // 16px icon slot, one text line (20px) tall, glyph centred on it
              <span className="flex h-5 w-4 shrink-0 items-center justify-center [&>svg]:max-h-4 [&>svg]:max-w-4">
                {icon ?? <PixelGlyph name={t.glyph} />}
              </span>
            )}
            <div className="min-w-0 flex-1 text-left">{children}</div>
            {/* Trailing cluster (action + dismiss) is centred on the strip
                from sm up; on phones the action drops to its own row. */}
            {action && <div className="order-last basis-full shrink-0 self-center sm:order-none sm:basis-auto">{action}</div>}
            {dismissible && (
              // Ore seamless button (14 units): no frame, hover face behind the
              // glyph (dark on light strips, light on vibrant ones), focus ring
              // in the strip ink; an invisible 8px skirt makes the hit area 44px.
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => setVisible(false)}
                className={cn(
                  "relative -my-[4px] -mr-[4px] grid size-[28px] shrink-0 cursor-pointer place-items-center outline-none before:absolute before:-inset-[8px] before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-solid focus-visible:outline-current",
                  action && "sm:self-center",
                  t.ink === "#1e1418" ? "hover:bg-[rgb(0_0_0/0.3)]" : "hover:bg-[rgb(255_255_255/0.1)]",
                )}
              >
                <OreCrossGlyph />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AlertTitle({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-alert-title="" className={cn("text-base font-normal text-current", className)} {...props} />;
}

export function AlertDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("text-base text-current", className)} {...props} />;
}
