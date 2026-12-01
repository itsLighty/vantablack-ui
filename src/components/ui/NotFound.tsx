"use client";

import {
  type ElementType,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useMotionHold } from "../../lib/motion-hold";

/* -------------------------------------------------------------------------- */
/*  NotFound — a 404 page. A pixel-art folder over a big "404" (Minecraft GUI). */
/*                                                                             */
/*  One file · deps: react 19, framer-motion, tailwindcss · no images.         */
/*  Drop it in as app/not-found.tsx (Next) or your router's catch-all route.   */
/*                                                                             */
/*    <NotFound />                                                             */
/*    <NotFound LinkComponent={Link} suggestions={[{ label: "Docs", href: "/docs" }]} /> */
/* -------------------------------------------------------------------------- */

export interface NotFoundSuggestion {
  label: string;
  href: string;
  description?: string;
}

export interface NotFoundProps {
  errorCode?: string;
  badgeLabel?: string;
  title?: string;
  description?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  homeHref?: string;
  homeLabel?: string;
  showBack?: boolean;
  backLabel?: string;
  secondaryActionLabel?: string;
  onBack?: () => void;
  onSecondaryAction?: () => void;
  children?: ReactNode;
  /**
   * The missing path, shown in a small chip. Left undefined it's read from
   * window.location.pathname after mount (the query string is never shown).
   * Pass `null` to hide it.
   */
  path?: string | null;
  /** Up to 3 helpful destinations */
  suggestions?: NotFoundSuggestion[];
  /** Pass next/link (or your router's Link) so navigation stays client-side */
  LinkComponent?: ElementType;
  /** Browser tab title (React 19 hoists it into <head>) */
  documentTitle?: string;
  /** Heading level when the component is embedded inside another page. */
  headingLevel?: 1 | 2;
  /** Emit page-level title and noindex metadata (enabled for standalone 404 pages). */
  includeDocumentMetadata?: boolean;
  /** Pointer parallax on the illustration (desktop, default true) */
  parallax?: boolean;
  footer?: ReactNode;
  className?: string;
}

/* ------------------------------ Design space ------------------------------- */
// The illustration is pixel art authored on a 460 × 360 stage, 1 art pixel =
// 4 stage px (2 GUI px). It is scaled to its container in steps of ½ so every
// art pixel stays a whole, even number of CSS pixels.

const W = 460;
const H = 360;
const PX = 4; // stage px per art pixel

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

// Ore palette.
const INK = "#fbf9de";
const INK_LEDGE = "#aba092"; // Ore extrusion: a solid ledge straight under the face
const OUTLINE = "#120c10";

type Rect = { x: number; y: number; w: number; h: number; fill: string };

/**
 * Turns a set of filled art pixels into rects with the game's sprite shading:
 * a black outline, a light edge top-left, a dark edge bottom-right.
 */
function sprite(
  cells: Set<string>,
  ox: number,
  oy: number,
  tones: { fill: string; light?: string; dark?: string }
): Rect[] {
  const has = (x: number, y: number) => cells.has(`${x},${y}`);
  const rects: Rect[] = [];
  const outline = new Set<string>();
  cells.forEach((c) => {
    const [x, y] = c.split(",").map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!has(x + dx, y + dy)) outline.add(`${x + dx},${y + dy}`);
    }
    let fill = tones.fill;
    if (tones.dark && (!has(x + 1, y) || !has(x, y + 1))) fill = tones.dark;
    if (tones.light && (!has(x - 1, y) || !has(x, y - 1))) fill = tones.light;
    rects.push({ x: ox + x * PX, y: oy + y * PX, w: PX, h: PX, fill });
  });
  outline.forEach((c) => {
    const [x, y] = c.split(",").map(Number);
    rects.push({ x: ox + x * PX, y: oy + y * PX, w: PX, h: PX, fill: OUTLINE });
  });
  return rects;
}

const cellsOf = (w: number, h: number, inside: (x: number, y: number) => boolean) => {
  const set = new Set<string>();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y)) set.add(`${x},${y}`);
  return set;
};

// 1 · red back panel (72 × 36 art px): Ore red face, lighter stroke, pressed-red ledge
const PANEL = sprite(cellsOf(72, 36, () => true), 104, 132, { fill: "#c93636", light: "#d04a4b", dark: "#ad1d1d" });

// 2 · "404" in the game font's own digit glyphs (5 × 7), 16 stage px per font pixel
const GLYPHS: Record<string, string[]> = {
  "4": ["...##", "..#.#", ".#..#", "#...#", "#####", "....#", "....#"],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
};
const FONT_PX = 16;
const DIGITS: Rect[] = (() => {
  const ink: Rect[] = [];
  const ledge: Rect[] = [];
  "404".split("").forEach((ch, i) => {
    const ox = 92 + i * (5 * FONT_PX + FONT_PX);
    const rows = GLYPHS[ch];
    rows.forEach((row, y) =>
      row.split("").forEach((c, x) => {
        if (c !== "#") return;
        const r = { x: ox + x * FONT_PX, y: 48 + y * FONT_PX, w: FONT_PX, h: FONT_PX };
        ink.push({ ...r, fill: INK });
        // Flat Ore face with a 1-art-px ledge wherever the cell below is empty
        // (no offset text shadow).
        if (rows[y + 1]?.[x] !== "#") ledge.push({ x: r.x, y: r.y + FONT_PX, w: FONT_PX, h: PX, fill: INK_LEDGE });
      })
    );
  });
  return [...ledge, ...ink];
})();

// 3 · folder: an inventory-panel grey body with a tab on the top-left
const FOLDER_X = 76;
const FOLDER_Y = 144;
const FOLDER = sprite(
  cellsOf(72, 37, (x, y) => y >= 4 || x < 22 || (x < 24 && y >= 2 && x - 22 < y - 1)),
  FOLDER_X,
  FOLDER_Y,
  { fill: "#ebe3cb", light: "#fbf9de", dark: "#4d3b45" }
);
// A slot-style label well on the folder.
const LABEL: Rect[] = [
  { x: FOLDER_X + 24, y: FOLDER_Y + 48, w: 120, h: 4, fill: "#2a1d24" },
  { x: FOLDER_X + 24, y: FOLDER_Y + 52, w: 4, h: 20, fill: "#2a1d24" },
  { x: FOLDER_X + 28, y: FOLDER_Y + 52, w: 116, h: 20, fill: "#aba092" },
  { x: FOLDER_X + 28, y: FOLDER_Y + 72, w: 116, h: 4, fill: "#fbf9de" },
  { x: FOLDER_X + 144, y: FOLDER_Y + 52, w: 4, h: 24, fill: "#fbf9de" },
];

// 4 · the X (14 × 14 art px)
const MARK_SIZE = 14 * PX + 2 * PX; // incl. outline
const MARK = sprite(
  cellsOf(14, 14, (x, y) => Math.abs(x - y) <= 1 || Math.abs(x + y - 13) <= 1),
  PX,
  PX,
  { fill: INK, dark: "#dcd1bc" }
);

const Rects = ({ rects }: { rects: Rect[] }) => (
  <>
    {rects.map((r, i) => (
      <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.fill} />
    ))}
  </>
);

/* -------------------------------- Illustration ------------------------------ */

export function Illustration({
  parallax = true,
  paused = false,
}: {
  parallax?: boolean;
  /**
   * Hold the idle float and parallax still. It also holds under
   * prefers-reduced-motion or when the page sets `data-motion-paused` on <html>.
   */
  paused?: boolean;
}) {
  const systemReduce = useReducedMotion();
  const hold = useMotionHold(paused);
  const reduce = Boolean(systemReduce) || hold;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ scale: number; offset: number } | null>(null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      // Snap to ½ steps so one art pixel is always a whole, even number of px.
      const scale = Math.max(0.5, Math.floor((el.clientWidth / W) * 2) / 2);
      setBox({ scale, offset: Math.round((el.clientWidth - W * scale) / 2) });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Pointer parallax: each layer moves a different amount for depth
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 90, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 90, damping: 18, mass: 0.6 });
  useEffect(() => {
    if (!parallax || reduce) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * 2);
      my.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    const reset = () => {
      mx.set(0);
      my.set(0);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", reset);
    };
  }, [parallax, reduce, mx, my]);

  // Layers move in whole art pixels so the sprites never land between pixels.
  const snap = (k: number) => (v: number) => Math.round((v * k) / PX) * PX;
  const panelX = useTransform(sx, snap(-5));
  const panelY = useTransform(sy, snap(-3));
  const textX = useTransform(sx, snap(4));
  const textY = useTransform(sy, snap(2.5));
  const glassX = useTransform(sx, snap(11));
  const glassY = useTransform(sy, snap(7));
  const markX = useTransform(sx, snap(16));
  const markY = useTransform(sy, snap(10));

  const spring = (delay: number) =>
    reduce ? { duration: 0 } : ({ type: "spring", duration: 0.9, bounce: 0.18, delay } as const);

  const layer = "absolute inset-0";
  const svgProps = {
    viewBox: `0 0 ${W} ${H}`,
    className: "absolute inset-0 h-full w-full overflow-visible",
    shapeRendering: "crispEdges",
    "aria-hidden": true,
  } as const;

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label="A folder covering the number 404"
      className="relative mx-auto w-full max-w-[460px]"
      style={{ height: H * (box?.scale ?? 1), opacity: box === null ? 0 : 1 }}
    >
      <div
        className="absolute top-0 origin-top-left"
        style={{ left: box?.offset ?? 0, width: W, height: H, transform: `scale(${box?.scale ?? 1})` }}
      >
        <motion.div
          className="absolute inset-0"
          animate={reduce ? { y: 0 } : { y: [0, -4, -4, 0, 0] }}
          transition={reduce ? { duration: 0 } : { repeat: Infinity, duration: 6, times: [0, 0.05, 0.5, 0.55, 1], ease: "linear" }}
        >
          {/* 1 · red back panel */}
          <motion.div className={layer} style={{ x: panelX, y: panelY }}>
            <motion.div
              className="absolute inset-0"
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={spring(0)}
            >
              <svg {...svgProps}>
                <Rects rects={PANEL} />
              </svg>
            </motion.div>
          </motion.div>

          {/* 2 · the big white 404 */}
          <motion.div className={layer} style={{ x: textX, y: textY }}>
            <motion.div
              className="absolute inset-0"
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={spring(0.08)}
            >
              <svg {...svgProps}>
                <Rects rects={DIGITS} />
              </svg>
            </motion.div>
          </motion.div>

          {/* 3 · the folder */}
          <motion.div className={layer} style={{ x: glassX, y: glassY }}>
            <motion.div
              className="absolute inset-0"
              initial={reduce ? false : { y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={spring(0.2)}
            >
              <svg {...svgProps}>
                <Rects rects={FOLDER} />
                <Rects rects={LABEL} />
              </svg>
            </motion.div>
          </motion.div>

          {/* 4 · the X */}
          <motion.div className={layer} style={{ x: markX, y: markY }}>
            <motion.div
              style={{ position: "absolute", left: 230 - MARK_SIZE / 2, top: 288 - MARK_SIZE / 2, width: MARK_SIZE, height: MARK_SIZE }}
              // Pixel art never rotates or scales: the X drops in and hops on hover.
              initial={reduce ? false : { opacity: 0, y: -24 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={reduce ? undefined : { y: -8 }}
              transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.7, bounce: 0.35, delay: 0.5 }}
            >
              <svg viewBox={`0 0 ${MARK_SIZE} ${MARK_SIZE}`} width={MARK_SIZE} height={MARK_SIZE} shapeRendering="crispEdges" aria-hidden>
                <Rects rects={MARK} />
              </svg>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

/* ---------------------------------- Page ----------------------------------- */


export function NotFound({
  errorCode = "404",
  badgeLabel,
  title = "This page took a wrong turn.",
  description = "The requested page doesn't exist or may have moved.",
  actionLabel,
  onAction,
  homeHref = "/",
  homeLabel,
  showBack = true,
  backLabel,
  secondaryActionLabel,
  onBack,
  onSecondaryAction,
  children,
  path,
  suggestions,
  LinkComponent,
  documentTitle,
  headingLevel = 1,
  includeDocumentMetadata = true,
  parallax = true,
  footer,
  className = "",
}: NotFoundProps) {
  const reduce = useReducedMotion();
  const Anchor: ElementType = LinkComponent ?? "a";
  const Heading = headingLevel === 1 ? motion.h1 : motion.h2;
  const headingRef = useRef<HTMLHeadingElement>(null);

  const [detected, setDetected] = useState<string | null>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  useEffect(() => {
    setDetected(window.location.pathname);
    setCanGoBack(window.history.length > 1);
    headingRef.current?.focus({ preventScroll: true }); // announce the page to screen readers on navigation
  }, []);

  const shownPath = path === undefined ? detected : path;
  const effectiveDocumentTitle = documentTitle ?? `${errorCode} · ${title}`;
  const effectiveHomeLabel = actionLabel || homeLabel || "Go back home";
  const effectiveBackLabel = secondaryActionLabel || backLabel || "Go back";
  const effectiveGoBack = () => {
    if (onSecondaryAction) return onSecondaryAction();
    if (onBack) return onBack();
    window.history.back();
  };
  const isBackVisible = showBack && (canGoBack || Boolean(onBack) || Boolean(onSecondaryAction) || Boolean(secondaryActionLabel));
  const rise = (delay: number) =>
    reduce
      ? { initial: false as const }
      : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay, ease: EASE_OUT } };

  return (
    <main
      className={`relative isolate flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 py-14 text-center text-mc-50 sm:px-8 ${className}`}
      style={{ minHeight: "100dvh" }}
    >
      {includeDocumentMetadata && (
        <>
          <title>{effectiveDocumentTitle}</title>
          <meta name="robots" content="noindex" />
        </>
      )}

      <div className="flex w-full max-w-xl flex-col items-center">
        <Illustration parallax={parallax} />

        <p className="sr-only">{`Error ${errorCode}: ${title}`}</p>
        <motion.p {...rise(0.15)} className="mt-4 text-base uppercase text-mc-300">
          {badgeLabel ?? `Error ${errorCode}`}
        </motion.p>

        <Heading
          ref={headingRef}
          tabIndex={-1}
          {...rise(0.22)}
          className="mt-2 text-2xl font-normal text-mc-50 outline-none"
        >
          {title}
        </Heading>

        <motion.p {...rise(0.3)} className="mt-4 max-w-md text-base text-mc-300">
          {description}
        </motion.p>

        {shownPath && (
          <motion.div
            {...rise(0.36)}
            className="mc-field mt-6 inline-flex max-w-full items-center gap-2 px-3 py-1"
          >
            <span className="size-2 shrink-0 bg-mc-red" aria-hidden />
            <code title={shownPath} className="truncate text-base text-mc-300">
              {shownPath.length > 80 ? `${shownPath.slice(0, 79)}…` : shownPath}
            </code>
          </motion.div>
        )}

        {children ? (
          <motion.div {...rise(0.42)} className="mt-8 flex w-full flex-col items-center justify-center gap-2 sm:w-auto sm:flex-row">
            {children}
          </motion.div>
        ) : (
          <motion.div {...rise(0.42)} className="mt-8 flex w-full flex-col items-stretch gap-[8px] sm:w-auto sm:flex-row sm:items-center">
            {onAction ? (
              <button
                type="button"
                onClick={onAction}
                className={`mc-button mc-button-colored inline-flex h-[52px] w-full sm:w-[240px] items-center justify-center gap-[8px] px-[10px] text-base leading-[20px] text-mc-on-brand whitespace-nowrap [-webkit-tap-highlight-color:transparent]`}
              >
                <svg viewBox="0 0 24 24" className="size-6 shrink-0" fill="currentColor" shapeRendering="crispEdges" aria-hidden>
                  <path d="M4 20h16v2H4zm16-10h2v10h-2zM2 10h2v10H2zm2-2h2v2H4zm2-2h2v2H6zm2-2h2v2H8zm2-2h4v2h-4zm4 2h2v2h-2zm2 2h2v2h-2zm2 2h2v2h-2zM8 14h2v6H8zm2-2h4v2h-4zm4 2h2v6h-2z" />
                </svg>
                {effectiveHomeLabel}
              </button>
            ) : (
              <Anchor
                href={homeHref}
                className={`mc-button mc-button-colored inline-flex h-[52px] w-full sm:w-[240px] items-center justify-center gap-[8px] px-[10px] text-base leading-[20px] text-mc-on-brand whitespace-nowrap [-webkit-tap-highlight-color:transparent]`}
              >
                <svg viewBox="0 0 24 24" className="size-6 shrink-0" fill="currentColor" shapeRendering="crispEdges" aria-hidden>
                  <path d="M4 20h16v2H4zm16-10h2v10h-2zM2 10h2v10H2zm2-2h2v2H4zm2-2h2v2H6zm2-2h2v2H8zm2-2h4v2h-4zm4 2h2v2h-2zm2 2h2v2h-2zm2 2h2v2h-2zM8 14h2v6H8zm2-2h4v2h-4zm4 2h2v6h-2z" />
                </svg>
                {effectiveHomeLabel}
              </Anchor>
            )}

            {isBackVisible && (
              <button
                type="button"
                onClick={effectiveGoBack}
                className={`mc-button mc-button-general inline-flex h-[52px] w-full sm:w-[240px] items-center justify-center px-[10px] text-base leading-[20px] whitespace-nowrap [-webkit-tap-highlight-color:transparent]`}
              >
                {effectiveBackLabel}
              </button>
            )}
          </motion.div>
        )}

        {suggestions && suggestions.length > 0 && (
          <motion.nav {...rise(0.5)} aria-label="Helpful links" className="mx-auto mt-12 w-full max-w-[448px]">
            {/* Ore titled menu popup: centred title strip over joined
                OreMenuButton rows (#58464f gutter, 1-unit #b8ad9c frame). */}
            <div className="mc-popup-frame flex flex-col text-left">
              <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] py-[6px]">
                <p className="truncate text-center text-base text-mc-50">Maybe you were looking for</p>
              </div>
              {suggestions.slice(0, 3).map((s) => (
                <Anchor
                  key={s.href}
                  href={s.href}
                  className="mc-menu-row flex min-h-[52px] items-center justify-between gap-[12px] px-[14px] py-[12px] [-webkit-tap-highlight-color:transparent]"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-base text-mc-50">{s.label}</span>
                    {s.description && <span className="truncate text-base text-mc-300">{s.description}</span>}
                  </span>
                  {/* 16px pixel "open" arrow */}
                  <svg viewBox="0 0 8 8" className="size-4 shrink-0 text-mc-50" fill="currentColor" shapeRendering="crispEdges" aria-hidden>
                    <path d="M3 0h5v1H3zM7 1h1v4H7zM6 2h1v1H6zM5 3h1v1H5zM4 4h1v1H4zM3 5h1v1H3zM2 6h1v1H2zM1 7h1v1H1z" />
                  </svg>
                </Anchor>
              ))}
            </div>
          </motion.nav>
        )}

        {footer && <motion.div {...rise(0.58)} className="mt-12 text-base text-mc-300">{footer}</motion.div>}
      </div>
    </main>
  );
}

export default NotFound;

/* ---------------------------------- Demo ----------------------------------- */

export function NotFoundDemo() {
  return (
    <NotFound
      path="/docs/components/old-page"
      suggestions={[
        { label: "Documentation", href: "/docs", description: "Guides and API reference" },
        { label: "Components", href: "/components", description: "Browse the full library" },
        { label: "Pricing", href: "/pricing", description: "Plans for every team" },
      ]}
      footer={
        <>
          Think this is a mistake?{" "}
          <a href="mailto:support@example.com" className="text-mc-blue underline decoration-2 underline-offset-4 hover:text-mc-50">
            Let us know
          </a>
        </>
      }
    />
  );
}
