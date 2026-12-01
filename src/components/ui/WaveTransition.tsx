"use client";

import * as React from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { cn } from "../../lib/utils";

/* -------------------------------------------------------------------------- */
/*  WaveTransition                                                            */
/*  A coloured wave that carries one view into another. It pulls the old view */
/*  toward the source, then a pixel wave crosses the view.                   */
/*  Minecraft GUI: the wave is painted on a canvas at 2 GUI px per cell with */
/*  hard, dithered edges, and the reveal is a stepped (blocky) ellipse.      */
/* -------------------------------------------------------------------------- */

export type WaveType = "vertical" | "horizontal" | "center";

// Minecraft formatting colours only.
const PALETTES = {
  colorful: ["#ad99e7", "#89ffe1", "#89afff"],
  rainbow: ["#ff8a8a", "#d9a441", "#89ffe1"],
  ocean: ["#89ffe1", "#2ccea6", "#89afff"],
  sunset: ["#ff8a8a", "#d9a441", "#ebcd92"],
  green: ["#9ddf77", "#2ccea6", "#89ffe1"],
  mono: ["#fbf9de", "#ebe3cb", "#aba092"],
} as const;

// The full rainbow wave cycles through the game's spectrum.
const RAINBOW = ["#ff8a8a", "#d9a441", "#ebcd92", "#9ddf77", "#89ffe1", "#89afff", "#ad99e7"];

/** Size of one wave cell in CSS px (2 GUI px — chunky, block-like). */
const CELL = 4;
/** Step of the revealed view's stepped ellipse edge in CSS px. */
const EDGE_STEP = 8;

/** Ellipse as a staircase polygon, so the reveal edge is blocky, not smooth. */
function steppedEllipse(ox: number, oy: number, rx: number, ry: number) {
  if (rx < EDGE_STEP || ry < EDGE_STEP) return "polygon(0 0, 0 0, 0 0)";
  const snap = (v: number) => Math.round(v / EDGE_STEP) * EDGE_STEP;
  const cx = snap(ox);
  const top = snap(oy - ry);
  const bottom = snap(oy + ry);
  const right: string[] = [];
  const left: string[] = [];
  for (let y = top; y < bottom; y += EDGE_STEP) {
    const mid = y + EDGE_STEP / 2 - oy;
    const t = 1 - (mid / ry) ** 2;
    const hw = t > 0 ? snap(rx * Math.sqrt(t)) : 0;
    right.push(`${cx + hw}px ${y}px`, `${cx + hw}px ${y + EDGE_STEP}px`);
    left.push(`${cx - hw}px ${y + EDGE_STEP}px`, `${cx - hw}px ${y}px`);
  }
  return `polygon(${right.concat(left.reverse()).join(", ")})`;
}

export type WavePalette = keyof typeof PALETTES | [string, string, string];

// width / height of the wave front. vertical = wide + flat, horizontal = tall + narrow
const ASPECT: Record<WaveType, number> = {
  vertical: 2.4,
  horizontal: 1 / 2.4,
  center: 1,
};

function measure(
  root: HTMLElement,
  src: HTMLElement | null | undefined,
  type: WaveType
) {
  const w = root.offsetWidth;
  const h = root.offsetHeight;

  // default origin per type, overridden by the source element's centre
  let ox = type === "horizontal" ? 0 : w / 2;
  let oy = type === "vertical" ? h : h / 2;

  if (src) {
    const r = root.getBoundingClientRect();
    const s = src.getBoundingClientRect();
    const k = r.width ? w / r.width : 1;
    ox = (s.left + s.width / 2 - r.left) * k;
    oy = (s.top + s.height / 2 - r.top) * k;
  }

  // size the ellipse so it fully covers the farthest corner
  const dx = Math.max(ox, w - ox);
  const dy = Math.max(oy, h - oy);
  const a = ASPECT[type];
  const ry = Math.sqrt((dx / a) ** 2 + dy ** 2) * 1.1 + 1;
  return { ox, oy, rx: ry * a, ry };
}

export interface WaveTransitionProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Sends the wave out when true, collapses it back into the source when false. */
  revealed: boolean;
  /** The view the wave leaves behind. */
  revealedContent: React.ReactNode;
  /** The starting view. */
  children: React.ReactNode;
  type?: WaveType;
  /** Element the wave opens from. Falls back to a per-type default origin. */
  source?: React.RefObject<HTMLElement | null>;
  palette?: WavePalette;
  /** Seconds for the outgoing wave. Return is 25% faster. */
  duration?: number;
  /** Stays on top, unaffected by the wave (put your trigger button here). */
  overlay?: React.ReactNode;
  onFinish?: (revealed: boolean) => void;
}

export function WaveTransition({
  revealed,
  revealedContent,
  children,
  type = "vertical",
  source,
  palette = "colorful",
  duration = 1.1,
  overlay,
  onFinish,
  className,
  style,
  ...props
}: WaveTransitionProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const geom = React.useRef({ ox: 0, oy: 0, rx: 1, ry: 1 });
  const onFinishRef = React.useRef(onFinish);
  onFinishRef.current = onFinish;

  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const reduced = !!useReducedMotion();
  const colors = typeof palette === "string" ? PALETTES[palette] : palette;
  const waveColors: readonly string[] = palette === "rainbow" ? RAINBOW : colors;

  const progress = useMotionValue(revealed ? 1 : 0);
  const fade = useMotionValue(revealed ? 0 : 1); // glow fade after the run

  React.useEffect(() => {
    const root = rootRef.current;
    const target = revealed ? 1 : 0;
    if (!root || progress.get() === target) return;

    const g = measure(root, source?.current, type);
    geom.current = g;
    root.style.setProperty("--ox", `${g.ox}px`);
    root.style.setProperty("--oy", `${g.oy}px`);
    root.style.setProperty("--wx", `${g.rx * 2}px`);
    root.style.setProperty("--wy", `${g.ry * 2}px`);

    fade.set(1);
    const controls = animate(progress, target, {
      duration: reduced ? 0.3 : revealed ? duration : duration * 0.75,
      ease: [0.65, 0, 0.2, 1],
      onComplete: () => {
        animate(fade, 0, { duration: 0.9, ease: "easeOut" });
        onFinishRef.current?.(revealed);
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealed]);

  /* revealed view: grows out of the source */
  const clipPath = useTransform(progress, (p) => {
    if (reduced || p >= 1) return "none";
    const { ox, oy, rx, ry } = geom.current;
    const k = p * 0.95;
    return steppedEllipse(ox, oy, rx * k, ry * k);
  });
  const revealedOpacity = useTransform(progress, (p) => (reduced ? p : 1));
  const revealedScale = useTransform(progress, (p) =>
    reduced ? 1 : 1.06 - 0.06 * p
  );
  const revealedVisibility = useTransform(progress, (p) =>
    p <= 0 ? "hidden" : "visible"
  );

  /* base view: gets pulled toward the source first */
  const baseScale = useTransform(progress, (p) =>
    reduced ? 1 : 1 - 0.03 * Math.sin(Math.PI * Math.min(1, p * 1.6))
  );

  /* Color wash fades at the transition edges to keep the view itself clear. */
  const liquidOpacity = useTransform(progress, (p) => {
    if (p <= 0 || p >= 1) return 0;
    const envelope = Math.min(1, p / 0.06, (1 - p) / 0.12);
    // Keep a brief, low intensity color cue when Reduce Motion is enabled.
    return envelope * (reduced ? 0.28 : 1);
  });

  /* Paint the wave band on a low-res canvas: solid core, checkerboard-dithered
     rims (the pixel-art stand-in for the old blur), colours by angle sector. */
  React.useEffect(() => {
    const paint = (p: number) => {
      const root = rootRef.current;
      const canvas = canvasRef.current;
      if (!root || !canvas) return;
      const cols = Math.max(1, Math.ceil(root.offsetWidth / CELL));
      const rows = Math.max(1, Math.ceil(root.offsetHeight / CELL));
      if (canvas.width !== cols || canvas.height !== rows) {
        canvas.width = cols;
        canvas.height = rows;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, cols, rows);
      if (p <= 0 || p >= 1) return;
      const { ox, oy, rx, ry } = geom.current;
      const s = p * 1.08; // wave front scale, as before
      const inner = 0.58 * s;
      const coreIn = 0.68 * s;
      const coreOut = 0.82 * s;
      const outer = 0.96 * s;
      const sectors = waveColors.length * 4;
      for (let gy = 0; gy < rows; gy++) {
        const dy = (gy * CELL + CELL / 2 - oy) / ry;
        for (let gx = 0; gx < cols; gx++) {
          const dx = (gx * CELL + CELL / 2 - ox) / rx;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < inner || d > outer) continue;
          // dithered rims: only every other cell
          if ((d < coreIn || d > coreOut) && (gx + gy) % 2 === 1) continue;
          const angle = (Math.atan2(dy, dx) / (Math.PI * 2) + 1.033) % 1;
          ctx.fillStyle = waveColors[Math.floor(angle * sectors) % waveColors.length];
          ctx.fillRect(gx, gy, 1, 1);
        }
      }
    };
    paint(progress.get());
    return progress.on("change", paint);
  }, [progress, waveColors]);

  /* colour that stays on the edges, then clears */
  const edgeRise = useTransform(progress, [0, 0.5, 1], [0, 1, 1]);
  const edgeOpacity = useTransform(
    [edgeRise, fade],
    ([e, f]: number[]) => e * f * (reduced ? 0.24 : 1)
  );

  return (
    <div
      ref={rootRef}
      className={cn("relative grid overflow-hidden", className)}
      style={
        {
          "--ox": "50%",
          "--oy": "50%",
          "--wx": "0px",
          "--wy": "0px",
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      {/* base */}
      <motion.div
        className="[grid-area:1/1]"
        style={{ scale: baseScale, transformOrigin: "var(--ox) var(--oy)" }}
        inert={revealed}
        aria-hidden={revealed}
      >
        {children}
      </motion.div>

      {/* revealed */}
      <motion.div
        className="[grid-area:1/1]"
        style={{
          clipPath,
          opacity: revealedOpacity,
          scale: revealedScale,
          visibility: revealedVisibility,
          transformOrigin: "var(--ox) var(--oy)",
        }}
        inert={!revealed}
        aria-hidden={!revealed}
      >
        {revealedContent}
      </motion.div>

      <motion.canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-10"
        style={{
          width: "100%",
          height: "100%",
          imageRendering: "pixelated",
          opacity: liquidOpacity,
        }}
      />

      {/* edge glow */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          opacity: edgeOpacity,
          // 1 GUI px rings in the palette colours, outermost first
          boxShadow: `inset 0 0 0 2px ${colors[0]}, inset 0 0 0 4px ${colors[1]}`,
        }}
      />

      {overlay && (
        <div className="pointer-events-none absolute inset-0 z-20 [&>*]:pointer-events-auto">
          {overlay}
        </div>
      )}
    </div>
  );
}

export default WaveTransition;
