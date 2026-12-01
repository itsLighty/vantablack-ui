"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useMotionHold } from "../../lib/motion-hold";

/* -------------------------------------------------------------------------- */
/*  Butterfly — half line-art, half ASCII, one set of wings.                   */
/*                                                                             */
/*  The left wings are drawn as fine vector lines (outline, contour rings,     */
/*  veins, spots). The right wings are drawn with text characters that are     */
/*  re-computed every frame from the SAME wing shape, so as the wing folds the */
/*  letters really change, they aren't a flat image being squashed.            */
/*                                                                             */
/*  It flaps like the real thing: bursts of beats (downstroke faster than the  */
/*  upstroke, hindwings a touch behind), then a glide with wings held open,    */
/*  then a perch where the wings slowly open and close. Hover or tap and it    */
/*  gets startled and flutters. It drifts, bobs and its antennae sway.         */
/*                                                                             */
/*  One file · deps: react 19, tailwindcss · light + dark · no images.         */
/*  Pauses off-screen / in background tabs; honors prefers-reduced-motion.     */
/* -------------------------------------------------------------------------- */

/* ========================================================================== */
/*  Geometry (pure — exported so it can be tested or reused)                   */
/* ========================================================================== */

type Pt = [number, number];

/** The wing outlines, right-hand side: x is the distance from the body axis, y is down (0–200) */
const X_SCALE = 0.88;
const FORE: Pt[] = [
  [2, 90], [14, 70], [32, 48], [56, 28], [80, 14], [96, 16], [100, 30], [96, 50], [86, 68], [70, 82], [50, 92], [28, 98], [10, 98],
].map(([x, y]) => [x * X_SCALE, y + 4]);
const HIND: Pt[] = [
  [2, 100], [22, 100], [46, 104], [68, 116], [84, 134], [88, 154], [80, 172], [64, 182], [48, 176], [42, 160], [30, 146], [14, 132], [4, 118],
].map(([x, y]) => [x * X_SCALE, y + 2]);

const FORE_ROOT: Pt = [2 * X_SCALE, 98];
const HIND_ROOT: Pt = [2 * X_SCALE, 108];

const FORE_VEINS: Pt[] = [[92, 26], [96, 44], [86, 66], [66, 84], [40, 96]].map(([x, y]) => [x * X_SCALE, y + 4]);
const HIND_VEINS: Pt[] = [[80, 140], [84, 160], [66, 178], [36, 152]].map(([x, y]) => [x * X_SCALE, y + 2]);
const FORE_SPOTS: [number, number, number][] = [[70 * X_SCALE, 50, 7], [54 * X_SCALE, 72, 4]];
const HIND_SPOTS: [number, number, number][] = [[62 * X_SCALE, 142, 9], [44 * X_SCALE, 130, 4]];

interface WingDetail {
  cell: string;
  cellVeins: string[];
  veins: string[];
  band: string;
  scallops: string[];
  pearls: [number, number, number][];
  ocelli: { cx: number; cy: number; r: number; inner?: number; pupil?: number }[];
  apicalSpots?: { cx: number; cy: number; rx: number; ry: number; rot: number }[];
}

const FORE_DETAIL: WingDetail = {
  cell: "M4 95C14 82 26 68 42 56C44 61 43 68 38 74C27 83 16 90 4 97Z",
  cellVeins: ["M8 94Q24 78 42 63", "M14 91Q28 80 40 69"],
  veins: [
    "M5 92Q28 60 66 24",
    "M22 72Q46 44 77 21",
    "M42 56Q62 39 84 26",
    "M43 61Q64 49 85 43",
    "M42 66Q63 59 81 58",
    "M39 72Q58 70 72 72",
    "M31 79Q47 82 59 86",
    "M19 88Q32 93 43 96",
    "M4 98Q18 100 32 99",
  ],
  band: "M68 23Q76 32 76 44Q74 58 66 71Q54 83 36 91",
  scallops: [
    "M78 24Q84 31 80 39",
    "M80 39Q84 47 78 55",
    "M78 55Q80 63 71 70",
    "M71 70Q70 78 59 83",
    "M59 83Q53 90 42 93",
  ],
  pearls: [
    [80.5, 32, 1.3],
    [80.0, 47, 1.3],
    [74.5, 62, 1.3],
    [64.5, 76, 1.2],
  ],
  ocelli: [
    { cx: 62, cy: 47, r: 6.2, inner: 3.2, pupil: 1.3 },
    { cx: 50, cy: 68, r: 3.4, inner: 1.3 },
  ],
  apicalSpots: [
    { cx: 70, cy: 31, rx: 3.4, ry: 1.8, rot: -32 },
    { cx: 74, cy: 37, rx: 2.6, ry: 1.5, rot: -18 },
  ],
};

const HIND_DETAIL: WingDetail = {
  cell: "M4 109C15 110 26 114 35 123C33 129 29 134 22 135C14 130 8 122 4 114Z",
  cellVeins: ["M7 111Q20 118 32 127"],
  veins: [
    "M14 110Q32 106 49 112",
    "M26 115Q47 116 64 127",
    "M34 122Q54 129 72 142",
    "M34 127Q54 141 72 156",
    "M30 132Q48 151 64 171",
    "M24 135Q38 154 49 175",
    "M14 130Q23 142 30 150",
    "M5 116Q11 126 16 135",
  ],
  band: "M46 113Q61 124 67 141Q69 157 59 170Q47 175 39 160",
  scallops: [
    "M58 121Q67 127 68 136",
    "M68 136Q74 144 71 153",
    "M71 153Q72 162 64 169",
    "M64 169Q56 177 47 174",
  ],
  pearls: [
    [64.5, 131, 1.3],
    [70.5, 146, 1.4],
    [67.5, 161, 1.3],
    [55.5, 174, 1.3],
  ],
  ocelli: [
    { cx: 54, cy: 145, r: 7.2, inner: 3.8, pupil: 1.5 },
    { cx: 40, cy: 131, r: 3.4, inner: 1.2 },
  ],
};

/** Closed Catmull-Rom → cubic Bézier path (smooth wing outline) */
export function smoothClosedPath(p: Pt[]): string {
  const n = p.length;
  let d = `M${p[0][0].toFixed(2)} ${p[0][1].toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(2)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(2)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(2)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return `${d}Z`;
}

/** The same curve as a dense polygon (used to rasterise the wing for the ASCII half) */
export function densePolygon(p: Pt[], steps = 10): Pt[] {
  const n = p.length;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    for (let k = 0; k < steps; k++) {
      const t = k / steps, u = 1 - t;
      out.push([
        u * u * u * p1[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p2[0],
        u * u * u * p1[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p2[1],
      ]);
    }
  }
  return out;
}

/* --------------------------- ASCII wing masks ---------------------------- */

const RES = 2; // mask pixels per unit
const MW = 100 * RES;
const MH = 200 * RES;

interface WingMask {
  fill: Uint8Array;
  edge: Uint8Array;
  spot: Uint8Array;
  vein: Uint8Array; // 0 none · 1 "/" · 2 "\" · 3 "|" · 4 "-"
  root: Pt;
  reach: number; // farthest distance from the root, for shading
}

function buildMask(outline: Pt[], root: Pt, veins: Pt[], spots: [number, number, number][]): WingMask {
  const poly = densePolygon(outline);
  const fill = new Uint8Array(MW * MH);
  // scanline fill
  for (let y = 0; y < MH; y++) {
    const wy = (y + 0.5) / RES;
    const xs: number[] = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      if ((a[1] <= wy && b[1] > wy) || (b[1] <= wy && a[1] > wy)) xs.push(a[0] + ((wy - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const x0 = Math.max(0, Math.ceil(xs[k] * RES - 0.5)), x1 = Math.min(MW - 1, Math.floor(xs[k + 1] * RES - 0.5));
      for (let x = x0; x <= x1; x++) fill[y * MW + x] = 1;
    }
  }
  const edge = new Uint8Array(MW * MH);
  for (let y = 1; y < MH - 1; y++)
    for (let x = 1; x < MW - 1; x++) {
      const i = y * MW + x;
      if (fill[i] && (!fill[i - 1] || !fill[i + 1] || !fill[i - MW] || !fill[i + MW] || !fill[i - 2] || !fill[i - 2 * MW])) edge[i] = 1;
    }
  const spot = new Uint8Array(MW * MH);
  for (const [sx, sy, r] of spots)
    for (let y = Math.floor((sy - r) * RES); y <= Math.ceil((sy + r) * RES); y++)
      for (let x = Math.floor((sx - r) * RES); x <= Math.ceil((sx + r) * RES); x++)
        if (x >= 0 && y >= 0 && x < MW && y < MH && (x / RES - sx) ** 2 + (y / RES - sy) ** 2 <= r * r && fill[y * MW + x]) spot[y * MW + x] = 1;
  const vein = new Uint8Array(MW * MH);
  for (const [vx, vy] of veins) {
    const dx = vx - root[0], dy = vy - root[1];
    const len = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx); // screen angle
    const dir = Math.abs(Math.cos(ang)) < 0.38 ? 3 : Math.abs(Math.sin(ang)) < 0.38 ? 4 : dx * dy < 0 ? 1 : 2;
    for (let s = 0; s <= len * RES * 1.4; s++) {
      const t = s / (len * RES * 1.4);
      const px = root[0] + dx * t, py = root[1] + dy * t;
      for (let oy = -2; oy <= 2; oy++)
        for (let ox = -2; ox <= 2; ox++) {
          const x = Math.round(px * RES) + ox, y = Math.round(py * RES) + oy;
          if (x >= 0 && y >= 0 && x < MW && y < MH && fill[y * MW + x]) vein[y * MW + x] = dir;
        }
    }
  }
  let reach = 1;
  for (const [x, y] of poly) reach = Math.max(reach, Math.hypot(x - root[0], y - root[1]));
  return { fill, edge, spot, vein, root, reach };
}

let masks: { fore: WingMask; hind: WingMask } | null = null;
const getMasks = () => (masks ??= { fore: buildMask(FORE, FORE_ROOT, FORE_VEINS, FORE_SPOTS), hind: buildMask(HIND, HIND_ROOT, HIND_VEINS, HIND_SPOTS) });

export const ASCII_COLS = 40;
export const ASCII_ROWS = 48;
const RAMP = "-=+*#"; // wing body, light → dense
const MIRROR: Record<string, string> = { "/": "\\", "\\": "/" };

/**
 * One frame of the ASCII half. `foreScale` / `hindScale` are the horizontal foreshortening of the
 * wings (1 = open flat, ~0.1 = folded up edge-on). Returns ASCII_ROWS lines of ASCII_COLS characters.
 */
export function asciiWings(foreScale: number, hindScale: number, side: "right" | "left" = "right"): string {
  const { fore, hind } = getMasks();
  const cw = 100 / ASCII_COLS, ch = 200 / ASCII_ROWS;
  const wings = [
    { m: fore, s: Math.max(0.05, foreScale) },
    { m: hind, s: Math.max(0.05, hindScale) },
  ];
  const rows: string[] = [];
  for (let r = 0; r < ASCII_ROWS; r++) {
    let line = "";
    for (let c = 0; c < ASCII_COLS; c++) {
      const x = (c + 0.5) * cw, y = (r + 0.5) * ch;
      let out = " ";
      for (const { m, s } of wings) {
        // coverage from a 3×3 neighbourhood, looked up in the unscaled wing
        let cov = 0, edge = 0;
        for (let oy = -1; oy <= 1; oy++)
          for (let ox = -1; ox <= 1; ox++) {
            const mx = Math.floor(((x + (ox * cw) / 3) / s) * RES), my = Math.floor((y + (oy * ch) / 3) * RES);
            if (mx < 0 || my < 0 || mx >= MW || my >= MH) continue;
            const i = my * MW + mx;
            if (m.fill[i]) cov++;
            if (m.edge[i]) edge++;
          }
        cov /= 9;
        if (cov < 0.2) continue;
        const cx = Math.floor((x / s) * RES), cy = Math.floor(y * RES);
        const ci = cx >= 0 && cx < MW && cy >= 0 && cy < MH ? cy * MW + cx : -1;
        if (ci >= 0 && m.spot[ci]) out = "@";
        else if (ci >= 0 && m.vein[ci]) out = ["", "/", "\\", "|", "-"][m.vein[ci]];
        else if (cov < 0.5) out = ".";
        else if (edge >= 2) out = cov > 0.85 ? "O" : "o";
        else {
          const d = Math.hypot(x / s - m.root[0], y - m.root[1]) / m.reach; // 0 at the root → 1 at the tip
          const dens = Math.min(RAMP.length - 1, Math.max(0, Math.round((1 - d) * 2.2 + (1 - s) * 2)));
          out = RAMP[dens];
        }
        break; // the forewing sits in front of the hindwing
      }
      line += out;
    }
    rows.push(side === "left" ? [...line].reverse().map((ch2) => MIRROR[ch2] ?? ch2).join("") : line);
  }
  return rows.join("\n");
}

/* ========================================================================== */
/*  Flight model (pure)                                                       */
/* ========================================================================== */

export type Behavior = "natural" | "flap" | "glide" | "perch";
type Mode = "flap" | "glide" | "perch";

const MODE_PARAMS: Record<Mode, { lo: number; hi: number; freq: number; float: number }> = {
  flap: { lo: 3, hi: 72, freq: 2.7, float: 1 },
  glide: { lo: 8, hi: 14, freq: 0.9, float: 0.75 },
  perch: { lo: 60, hi: 84, freq: 0.38, float: 0 },
};
const EXCITED = { lo: 2, hi: 78, freq: 3.7, float: 1.25 };

/** Wing-beat waveform, 0 = wings open flat, 1 = folded up. The upstroke is slower than the downstroke */
export const beat = (phase: number) => {
  const u = phase - Math.floor(phase);
  return 0.5 - 0.5 * Math.cos(2 * Math.PI * (u - 0.13 * Math.sin(2 * Math.PI * u)));
};

const RAD = Math.PI / 180;
/** Foreshortening of a wing seen from above, given its beat value */
export const wingScale = (w: number, lo: number, hi: number) => Math.max(0.07, Math.cos((lo + (hi - lo) * w) * RAD));

/* ========================================================================== */
/*  Component                                                                 */
/* ========================================================================== */

export interface ButterflyProps {
  /** split: lines + ASCII (default) · lines: all vector · ascii: all text */
  variant?: "split" | "lines" | "ascii";
  /** Which wings are text in the split variant (default right) */
  asciiSide?: "right" | "left";
  /** natural: flaps, glides and perches · flap: never stops · glide · perch */
  behavior?: Behavior;
  /** Largest width in px (default 380). It shrinks to fit its container */
  size?: number;
  /** Wing-beat speed multiplier (default 1) */
  speed?: number;
  /** Drift around gently (default true) */
  float?: boolean;
  paused?: boolean;
  /** Up to three CSS colors for the line / text gradient. Defaults suit light and dark */
  colors?: [string, string, string?];
  /** Hover or tap startles it into a flutter (default true) */
  interactive?: boolean;
  ariaLabel?: string;
  className?: string;
}

/* --------------------------------------------------------------------------
   Minecraft rendering: everything is rasterised onto a low-resolution canvas
   (one art pixel = one GUI pixel = 2 CSS px) that is scaled up with
   nearest-neighbour, so every edge is a hard 2px stair-step and the sprite
   never rotates off the pixel grid. Line art is drawn, then thresholded to
   hard pixels; the ASCII half becomes a dot-matrix of square pixels, one per
   character cell, its density following the characters.
   -------------------------------------------------------------------------- */

const ART_PX = 2; // CSS px per art pixel (GUI scale 2)

/** Ore palette defaults (greys + one accent): lines white / #aba092 detail /
 *  gold spots · text half white → grey → dark grey, veins in the accent. */
const DEFAULT_LINES: [string, string, string] = ["#fbf9de", "#aba092", "#e1be7b"];
const DEFAULT_TEXT: [string, string, string] = ["#fbf9de", "#dcd1bc", "#6e5c66"];
const DEFAULT_VEIN = "#e1be7b";
/** Flat wing fill under the outline, so each wing reads as a solid sprite. */
const WING_FILL = "#392a32";

const circlePath = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const ellipsePath = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;

type Ink = 0 | 1 | 2 | 3; // line · detail · accent · wing fill
interface Stroke { d: string; ink: Ink; fill?: boolean }

function wingStrokes(outline: string, w: WingDetail): Stroke[] {
  // Pixel-sprite reading: flat fill, outline, a few veins and the band. The
  // finer cell veins and scallops only turned into noise at 2px art pixels.
  const out: Stroke[] = [{ d: outline, ink: 3, fill: true }, { d: outline, ink: 0 }];
  w.veins.forEach((d, i) => i % 2 === 0 && out.push({ d, ink: 1 }));
  out.push({ d: w.band, ink: 1 });
  w.pearls.forEach(([x, y, r]) => out.push({ d: circlePath(x, y, Math.max(1.2, r)), ink: 2 }));
  w.apicalSpots?.forEach((sp) => out.push({ d: ellipsePath(sp.cx, sp.cy, sp.rx, sp.ry), ink: 2 }));
  w.ocelli.forEach((oc) => {
    out.push({ d: circlePath(oc.cx, oc.cy, oc.r), ink: 2 });
    if (oc.inner) out.push({ d: circlePath(oc.cx, oc.cy, oc.inner), ink: 2 });
    if (oc.pupil) out.push({ d: circlePath(oc.cx, oc.cy, Math.max(1.2, oc.pupil)), ink: 2, fill: true });
  });
  return out;
}

const BODY: Stroke[] = [
  { d: circlePath(100, 78, 3.8), ink: 0 },
  { d: ellipsePath(96.2, 77.8, 1.2, 1.9), ink: 0, fill: true },
  { d: ellipsePath(103.8, 77.8, 1.2, 1.9), ink: 0, fill: true },
  { d: "M98.8 74.6L98.1 72.1", ink: 0 },
  { d: "M101.2 74.6L101.9 72.1", ink: 0 },
  { d: "M96.4 83.2C94.6 90.5 94.8 103 97.2 112C98.8 113.4 101.2 113.4 102.8 112C105.2 103 105.4 90.5 103.6 83.2C102 81.2 98 81.2 96.4 83.2Z", ink: 0 },
  { d: "M97.8 87.5Q100 94 98.4 107", ink: 1 },
  { d: "M102.2 87.5Q100 94 101.6 107", ink: 1 },
  { d: "M97.3 112.2C96.3 128 96.9 149 100 169C103.1 149 103.7 128 102.7 112.2", ink: 0 },
  ...[120, 129, 138, 147, 155, 162].map((y, i) => {
    const w = 2.5 - i * 0.34;
    return { d: `M${(100 - w).toFixed(2)} ${y}Q100 ${(y + 1.5).toFixed(2)} ${(100 + w).toFixed(2)} ${y}`, ink: 1 as Ink };
  }),
];
const ANTENNA_L: Stroke[] = [
  { d: "M98.6 74.5C95.8 63.5 89.5 55.5 81.8 50.8", ink: 0 },
  { d: ellipsePath(80.6, 49.9, 2.3, 1.3), ink: 0, fill: true },
];
const ANTENNA_R: Stroke[] = [
  { d: "M101.4 74.5C104.2 63.5 110.5 55.5 118.2 50.8", ink: 0 },
  { d: ellipsePath(119.4, 49.9, 2.3, 1.3), ink: 0, fill: true },
];

/** Dot size (art px) for each ASCII character: dense glyphs get bigger pixels */
const DOT: Record<string, [number, number]> = {
  ".": [1, 1], "-": [1, 1], "o": [1, 1], "=": [2, 1], "+": [2, 2], "*": [2, 2], "#": [2, 2], "O": [2, 2], "@": [2, 2],
  "/": [1, 2], "\\": [1, 2], "|": [1, 2],
};
const VEIN = new Set(["/", "\\", "|"]);

const hexRgb = (c: string): [number, number, number] | null => {
  const m = /^#?([0-9a-f]{6})$/i.exec(c.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};


export function Butterfly({
  variant = "split",
  asciiSide = "right",
  behavior = "natural",
  size = 380,
  speed = 1,
  float = true,
  paused = false,
  colors,
  interactive = true,
  ariaLabel = "A butterfly slowly beating its wings",
  className = "",
}: ButterflyProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Holds a calm resting pose while paused, under reduced motion, or while the
  // host page sets data-motion-paused on <html> (all followed live).
  const hold = useMotionHold(paused);
  const live = useRef({ speed, float, behavior, paused: hold, variant, asciiSide });
  live.current = { speed, float, behavior, paused: hold, variant, asciiSide };
  const startle = useRef(0);

  const [px, setPx] = useState(size);
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setPx(Math.round(el.clientWidth) || size);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [size]);

  /** art-pixel grid size; the canvas is G×G drawn at G·2 CSS px */
  const G = Math.max(24, Math.floor(Math.min(px, size) / ART_PX));

  const left = variant === "ascii" ? "ascii" : variant === "lines" ? "lines" : asciiSide === "left" ? "ascii" : "lines";
  const right = variant === "ascii" ? "ascii" : variant === "lines" ? "lines" : asciiSide === "right" ? "ascii" : "lines";

  // a calm resting pose for SSR / reduced motion
  const rest = useMemo(() => ({ f: wingScale(0, 14, 14), h: wingScale(0, 18, 18) }), []);

  const strokes = useMemo(() => ({
    fore: wingStrokes(smoothClosedPath(FORE), FORE_DETAIL),
    hind: wingStrokes(smoothClosedPath(HIND), HIND_DETAIL),
  }), []);

  const lineInks = useMemo<[string, string, string, string]>(
    () => [...(colors ? [colors[0], colors[1], colors[2] ?? colors[1]] : DEFAULT_LINES), WING_FILL] as [string, string, string, string],
    [colors],
  );
  const textInks = useMemo<[string, string, string]>(
    () => (colors ? [colors[0], colors[1], colors[2] ?? colors[1]] : DEFAULT_TEXT),
    [colors],
  );

  /* ------------------------------- animation ------------------------------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx) return;
    canvas.width = G;
    canvas.height = G;
    const k = G / 200; // viewBox unit → art px
    const pal = lineInks.map(hexRgb).filter((c): c is [number, number, number] => c !== null);
    const veinInk = colors ? textInks[2] : DEFAULT_VEIN;
    const path2d = new Map<string, Path2D>();
    const P = (d: string) => {
      let p = path2d.get(d);
      if (!p) path2d.set(d, (p = new Path2D(d)));
      return p;
    };

    const draw = (fs: number, hs: number, bob: number, ant: number, dx: number, dy: number, rot: number, doText: boolean, prevText: { r?: string; l?: string }) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, G, G);
      // base: drift (snapped to whole art pixels) + viewBox scale. The sprite is
      // drawn upright and never rotated, so its stair-steps stay axis-aligned.
      void rot;
      const base = new DOMMatrix()
        .translateSelf(G / 2 + Math.round(dx / ART_PX), G / 2 + Math.round(dy / ART_PX))
        .translateSelf(-G / 2, -G / 2)
        .scaleSelf(k, k);
      const bobbed = base.translate(0, bob);
      const fy = 0.92 + 0.08 * fs, hy = 0.92 + 0.08 * hs;

      // Non-scaling 1-art-px strokes: transform the geometry, stroke in pixel space.
      ctx.lineWidth = 1.15;
      ctx.lineJoin = "miter";
      ctx.lineCap = "butt";
      const paint = (list: Stroke[], m: DOMMatrix) => {
        for (const s of list) {
          const p = new Path2D();
          p.addPath(P(s.d), m);
          if (s.fill) {
            ctx.fillStyle = lineInks[s.ink];
            ctx.fill(p);
          } else {
            ctx.strokeStyle = lineInks[s.ink];
            ctx.stroke(p);
          }
        }
      };
      const wing = (list: Stroke[], s: number, sy: number, mirror: boolean) =>
        paint(list, bobbed.translate(100, 0).scale(mirror ? -s : s, sy));
      if (left === "lines") {
        wing(strokes.hind, hs, hy, true);
        wing(strokes.fore, fs, fy, true);
      }
      if (right === "lines") {
        wing(strokes.hind, hs, hy, false);
        wing(strokes.fore, fs, fy, false);
      }
      paint(BODY, bobbed);
      paint(ANTENNA_L, bobbed.translate(98, 78).rotate(-ant).translate(-98, -78));
      paint(ANTENNA_R, bobbed.translate(102, 78).rotate(ant).translate(-102, -78));

      // Hard pixels: anything at least ~40% covered becomes solid, the rest vanishes.
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const img = ctx.getImageData(0, 0, G, G);
      const a = img.data;
      for (let i = 0; i < a.length; i += 4) {
        if (a[i + 3] < 100) {
          a[i + 3] = 0;
          continue;
        }
        a[i + 3] = 255;
        // snap blended edge pixels back onto the ink palette (no in-between colours)
        if (pal.length) {
          let best = pal[0], bd = Infinity;
          for (const c of pal) {
            const d = (a[i] - c[0]) ** 2 + (a[i + 1] - c[1]) ** 2 + (a[i + 2] - c[2]) ** 2;
            if (d < bd) (bd = d), (best = c);
          }
          a[i] = best[0];
          a[i + 1] = best[1];
          a[i + 2] = best[2];
        }
      }
      ctx.putImageData(img, 0, 0);

      // The ASCII half: one square pixel-dot per character cell, axis-aligned on the grid.
      const cw = 100 / ASCII_COLS, ch = 200 / ASCII_ROWS;
      const sides: ["right" | "left", number][] = [];
      if (right === "ascii") sides.push(["right", 100]);
      if (left === "ascii") sides.push(["left", 0]);
      for (const [side, x0] of sides) {
        const text = doText || !prevText[side === "right" ? "r" : "l"]
          ? asciiWings(fs, hs, side)
          : (prevText[side === "right" ? "r" : "l"] as string);
        prevText[side === "right" ? "r" : "l"] = text;
        const rows = text.split("\n");
        for (let r = 0; r < rows.length; r++) {
          const line = rows[r];
          for (let c = 0; c < line.length; c++) {
            const chr = line[c];
            const dot = DOT[chr];
            if (!dot) continue;
            const vx = x0 + (c + 0.5) * cw, vy = (r + 0.5) * ch;
            const q = base.transformPoint(new DOMPoint(vx, vy));
            // stepped "gradient": three diagonal bands of the palette
            const t = (vx + vy) / 400;
            ctx.fillStyle = VEIN.has(chr) ? veinInk : t < 0.42 ? textInks[0] : t < 0.62 ? textInks[1] : textInks[2];
            ctx.fillRect(Math.round(q.x - dot[0] / 2), Math.round(q.y - dot[1] / 2), dot[0], dot[1]);
          }
        }
      }
    };

    const textCache: { r?: string; l?: string } = {};
    let raf = 0;
    let last = performance.now();
    let t = 0;
    let visible = true;
    let frame = 0;

    // flight state
    let mode: Mode = "flap";
    let modeLeft = 3.4;
    let phase = 0;
    const cur = { ...MODE_PARAMS.flap };
    let drift = 0;

    draw(rest.f, rest.h, 0, 0, 0, 0, 0, true, textCache);
    if (hold) return; // still frame: the resting pose, no rAF loop

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const L = live.current;
      if (L.paused) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt * L.speed;
      frame++;

      const excited = performance.now() < startle.current;

      // choose what the butterfly is doing
      if (L.behavior !== "natural") mode = L.behavior;
      else if ((modeLeft -= dt * L.speed) <= 0) {
        const r = Math.random();
        if (mode === "flap") {
          mode = r < 0.4 ? "glide" : "perch";
          modeLeft = mode === "glide" ? 1 + Math.random() * 0.8 : 2.4 + Math.random() * 1.4;
        } else {
          mode = "flap";
          modeLeft = 3 + Math.random() * 2.4;
        }
      }
      const target = excited ? EXCITED : MODE_PARAMS[mode];
      const kk = 1 - Math.exp(-dt * 3.2);
      cur.lo += (target.lo - cur.lo) * kk;
      cur.hi += (target.hi - cur.hi) * kk;
      cur.freq += (target.freq - cur.freq) * kk;
      cur.float += (target.float - cur.float) * kk;
      phase += dt * cur.freq * L.speed;

      const wF = beat(phase);
      const wH = beat(phase - 0.075); // hindwings trail the forewings a little
      const fs = wingScale(wF, cur.lo, cur.hi);
      const hs = wingScale(wH, cur.lo, cur.hi);

      const flapAmp = Math.min(1, (cur.hi - cur.lo) / 60);
      const bob = (0.5 - wF) * 7 * flapAmp;
      const ant = 5 * Math.sin(t * 1.6) + 2 * Math.sin(t * 3.1);

      const fl = L.float ? cur.float : 0;
      drift += dt * L.speed;
      const unit = (G * ART_PX) / 200;
      const dx = (7 * Math.sin(drift * 0.55) + 3 * Math.sin(drift * 1.3 + 1)) * fl * unit;
      const dy = (5 * Math.sin(drift * 0.7 + 1.2) + (0.5 - wF) * -3 * flapAmp) * fl * unit;
      const rot = 3.5 * Math.sin(drift * 0.6) * fl;

      draw(fs, hs, bob, ant, dx, dy, rot, frame % 2 === 0, textCache); // text at ~30 fps, lines at full rate
    };

    const run = () => {
      if (raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      visible ? run() : stop();
    });
    if (wrapRef.current) io.observe(wrapRef.current);
    const onVis = () => (document.hidden ? stop() : run());
    document.addEventListener("visibilitychange", onVis);
    run();
    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [G, left, right, rest, strokes, lineInks, textInks, colors, hold]);

  const poke = () => {
    if (interactive) startle.current = performance.now() + 2800;
  };

  /* --------------------------------- render -------------------------------- */
  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label={ariaLabel}
      onPointerEnter={(e) => e.pointerType === "mouse" && poke()}
      onPointerDown={poke}
      className={`relative mx-auto flex aspect-square w-full touch-manipulation select-none items-center justify-center ${className}`}
      style={{ maxWidth: size }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden
        width={G}
        height={G}
        className="block shrink-0 [image-rendering:pixelated]"
        style={{ width: G * ART_PX, height: G * ART_PX }}
      />
    </div>
  );
}

export default Butterfly;

/* ========================================================================== */
/*  Demo                                                                      */
/* ========================================================================== */

export function ButterflyDemo() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-10 bg-mc-900 px-4 py-12 text-mc-50">
      <div className="w-full max-w-[400px]">
        <Butterfly />
        <p className="mt-3 text-center text-base text-mc-300">
          Left: line art · Right: ASCII · Hover or tap to startle
        </p>
      </div>

      <div className="w-full max-w-2xl">
        <div className="mc-separator-top" aria-hidden />
        <div className="grid grid-cols-1 gap-8 pt-8 sm:grid-cols-2">
          {(
            [
              ["lines", "All lines"],
              ["ascii", "All ASCII"],
            ] as const
          ).map(([v, label]) => (
            <figure key={v} className="m-0">
              <Butterfly variant={v} behavior="flap" size={240} />
              <figcaption className="mt-2 text-center text-base text-mc-300">{label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}
