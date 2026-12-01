"use client";

import React, {
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, animate } from "framer-motion";

/* -------------------------------------------------------------------------- */
/*  Bookshelf — a shelf of real 3D books.                                      */
/*                                                                             */
/*   Hover (or keyboard focus): the book slides out and turns toward you so    */
/*   you can read the cover, and its neighbours part like a dock.              */
/*   Click / tap: it turns to face you, the cover swings open onto the title   */
/*   page, the shelf makes room, and the details unfold underneath.            */
/*                                                                             */
/*  • Pure CSS 3D (no images needed: covers + spines are generated)            */
/*  • Phones: horizontally scrollable shelf, tap to open, selected book        */
/*    scrolls to the middle                                                    */
/*  • Keyboard: ← → move between books · Enter opens · Esc closes              */
/*  • Light + dark · reduced-motion aware                                      */
/*                                                                             */
/*  One file · deps: react 19, framer-motion, tailwindcss.                     */
/* -------------------------------------------------------------------------- */

/* ========================================================================== */
/*  Types                                                                     */
/* ========================================================================== */

export interface BookItem {
  id: string;
  title: string;
  author: string;
  /** Cover + spine color, #rrggbb */
  color: string;
  /** Text color on the cover. Picked automatically if omitted */
  ink?: string;
  /** Rough page count: thicker books get thicker spines */
  pages?: number;
  /** A cover image URL. Without it, a clean typographic cover is generated */
  coverImage?: string;
  year?: string | number;
  description?: string;
  /** 0–5 */
  rating?: number;
  tags?: string[];
  /** "serif" suits classics, "sans" modern titles, "mono" technical ones (default: picked per book) */
  type?: "serif" | "sans" | "mono";
}

export interface BookshelfProps {
  books: BookItem[];
  /** Controlled: the id of the open book (or null) */
  openId?: string | null;
  onOpenChange?: (id: string | null, book?: BookItem) => void;
  /** Called by the default "Read" button */
  onRead?: (book: BookItem) => void;
  /** Replace the buttons shown for the open book */
  actions?: (book: BookItem, close: () => void) => ReactNode;
  ariaLabel?: string;
  className?: string;
}

/* ========================================================================== */
/*  Helpers                                                                   */
/* ========================================================================== */

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
/** Snap to the 2px GUI-pixel grid. */
const even = (v: number) => Math.round(v / 2) * 2;
const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

function inkFor(hex: string) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "#fbf9de";
  const n = parseInt(m[1], 16);
  const lin = (c: number) => ((c / 255) <= 0.03928 ? c / 255 / 12.92 : (((c / 255) + 0.055) / 1.055) ** 2.4);
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  // pick whichever ink has more contrast (crossover at L ~ 0.19)
  return L > 0.19 ? "#1e1418" : "#fbf9de";
}

// Minecraft focus = a 1-GUI-px white frame.
const focusRing = "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-0 focus-visible:outline-mc-50";

/** Ore construction on a cover/spine: 1-unit #120c10 outline, light top/left
 *  bevel and a 2-unit darker ledge at the bottom. */
const bevel = "inset 0 0 0 2px #120c10, inset 4px 4px 0 0 rgba(255,255,255,0.2), inset 0 -6px 0 0 rgba(0,0,0,0.3)";
const bevelFlat = "inset 4px 4px 0 0 rgba(255,255,255,0.2), inset -4px -4px 0 0 rgba(0,0,0,0.3)";

/** Pixel ornaments for generated covers (one GUI pixel per cell, stepped, no curves). */
const ORNAMENTS: string[][] = [
  // a stepped disc
  ["...XXXX...", ".XXXXXXXX.", ".XXXXXXXX.", "XXXXXXXXXX", "XXXXXXXXXX", "XXXXXXXXXX", "XXXXXXXXXX", ".XXXXXXXX.", ".XXXXXXXX.", "...XXXX..."],
  // a stepped dome
  ["..........", "..........", "..........", "...XXXX...", ".XXXXXXXX.", ".XXXXXXXX.", "XXXXXXXXXX", "XXXXXXXXXX", "XXXXXXXXXX", "XXXXXXXXXX"],
  // three bars
  ["..........", "XXXXXXXXX.", "XXXXXXXXX.", "..........", "XXXXXXX...", "XXXXXXX...", "..........", "XXXXXXXX..", "XXXXXXXX..", ".........."],
];

/** Pixel star (rating), 9×9 art pixels. */
const STAR = [
  "....X....",
  "....X....",
  "...XXX...",
  "XXXXXXXXX",
  ".XXXXXXX.",
  "..XXXXX..",
  "..XXXXX..",
  ".XX...XX.",
  ".X.....X.",
];

function PixelBitmap({ rows, className, style }: { rows: string[]; className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox={`0 0 ${rows[0].length} ${rows.length}`} className={className} style={style} fill="currentColor" shapeRendering="crispEdges" aria-hidden>
      {rows.flatMap((r, y) => Array.from(r).map((c, x) => (c === "X" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null)))}
    </svg>
  );
}

function useElementWidth<T extends HTMLElement>(initial: number) {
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

/** Smooth height for content that changes size */
function AnimatedHeight({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const inner = useRef<HTMLDivElement>(null);
  const h = useMotionValue<number | "auto">("auto");
  const first = useRef(true);
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const update = () => {
      const target = el.offsetHeight;
      if (first.current) {
        h.set(target);
        first.current = false;
      } else {
        animate(h as ReturnType<typeof useMotionValue<number>>, target, reduce ? { duration: 0 } : { type: "spring", duration: 0.5, bounce: 0 });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [h, reduce]);
  return (
    <motion.div style={{ height: h }} className={cx("relative overflow-hidden", className)}>
      <div ref={inner}>{children}</div>
    </motion.div>
  );
}

/* ========================================================================== */
/*  One 3D book                                                               */
/* ========================================================================== */

type Pose = "rest" | "hover" | "open";

const face = (w: number, h: number) =>
  ({ position: "absolute", left: -w / 2, top: -h / 2, width: w, height: h, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }) as const;

// Page edges: hard 1-GUI-px stripes (no blending).
const PAGES_BG =
  "repeating-linear-gradient(90deg, #fbf9de 0 2px, #ebe3cb 2px 4px)";

function BookObject({
  book,
  W,
  H,
  T,
  s,
  pose,
  closing,
}: {
  book: BookItem;
  W: number;
  H: number;
  T: number;
  s: number;
  pose: Pose;
  closing: boolean;
}) {
  const reduce = useReducedMotion();
  const ink = book.ink ?? inkFor(book.color);
  // Minecraft has one typeface; `type` is kept for API compatibility.
  const fam = "font-sans";
  const darkInk = ink !== "#fbf9de";
  const inkShadow = darkInk ? "none" : undefined; // dark text on light covers has no shadow (like light panels)
  const orn = hash(book.id + "o") % 3;

  const poses = {
    rest: { x: 0, y: 0, z: -W / 2, rotateY: 90 },
    hover: { x: W * 0.2, y: -8, z: -W / 2 + 74, rotateY: 38 },
    open: { x: W / 2, y: -14, z: -W / 2 + 90, rotateY: 0 },
  };
  const sp = (duration: number, bounce: number, delay = 0) =>
    reduce ? { duration: 0 } : ({ type: "spring", duration, bounce, delay } as const);

  const rootT =
    pose === "open"
      ? { default: sp(0.62, 0.1), x: sp(0.7, 0.06, 0.4) } // turns to face you, then slides to centre the spread
      : pose === "hover"
        ? { default: sp(0.5, 0.16) }
        : { default: sp(0.6, 0.08, closing ? 0.3 : 0), x: sp(0.55, 0.06) }; // returns after the cover has closed

  const coverT = pose === "open" ? sp(0.95, 0.07, 0.38) : sp(0.55, 0.04);
  const coverBg = book.coverImage ? `url(${book.coverImage}) center/cover, ${book.color}` : book.color;
  // Text exists only at 16px (1×) or 32px (2×); paddings snap to the 2px grid.
  const pad = (n: number) => `${even(n * s)}px`;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute left-1/2"
      style={{ top: 0, width: 0, height: 0, transformStyle: "preserve-3d" }}
      initial={false}
      animate={poses[pose]}
      transition={rootT}
    >
      {/* spine: what you see on the shelf */}
      <div
        style={{ ...face(T, H), transform: `translateX(${-W / 2}px) rotateY(-90deg)`, background: book.color, boxShadow: bevel }}
      >
        <div className="flex h-full flex-col items-center justify-between py-[10%]" style={{ color: ink }}>
          <span className="block" style={{ width: even(T * 0.4), height: 4, background: ink, opacity: 0.5 }} />
          <span
            className={cx("max-h-[66%] overflow-hidden text-ellipsis whitespace-nowrap text-base leading-[18px] font-normal", fam)}
            style={{ writingMode: "vertical-rl", textShadow: inkShadow }}
          >
            {book.title}
          </span>
          <span className="block" style={{ width: even(T * 0.24), height: even(T * 0.24), background: ink, opacity: 0.5 }} />
        </div>
      </div>

      {/* back cover, page block, top + bottom edges */}
      <div style={{ ...face(W, H), transform: `translateZ(${-T / 2}px) rotateY(180deg)`, background: book.color, boxShadow: bevelFlat }} />
      <div style={{ ...face(T - 4, H - 6), transform: `translateX(${W / 2 - 1}px) rotateY(90deg)`, background: PAGES_BG }} />
      <div style={{ ...face(W - 2, T - 4), transform: `translateY(${-H / 2 + 3}px) rotateX(90deg)`, background: PAGES_BG }} />
      <div style={{ ...face(W - 2, T - 4), transform: `translateY(${H / 2 - 3}px) rotateX(-90deg)`, background: PAGES_BG }} />

      {/* title page, revealed when the cover opens */}
      <div
        style={{ position: "absolute", left: -W / 2 + 2, top: -H / 2 + 4, width: W - 6, height: H - 8, transform: `translateZ(${T / 2 - 2}px)`, background: "#f3eed5", boxShadow: "inset -2px -2px 0 0 #ebe3cb", backfaceVisibility: "hidden" }}
      >
        <motion.div
          className="mc-no-shadow flex h-full flex-col justify-between overflow-hidden text-base leading-[18px]"
          style={{ padding: pad(10), color: "#1e1418" }}
          initial={false}
          animate={{ opacity: pose === "open" ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.5, delay: pose === "open" ? 0.75 : 0 }}
        >
          <p className="line-clamp-2" style={{ color: "#aba092" }}>
            {book.author}
          </p>
          <div>
            <p className={cx("font-normal line-clamp-4 [overflow-wrap:anywhere]", fam)}>
              {book.title}
            </p>
            <span className="mt-2 block h-0.5 w-8" style={{ background: "#aba092" }} />
          </div>
          <p style={{ color: "#aba092" }}>{book.year ?? ""}</p>
        </motion.div>
      </div>

      {/* the cover — hinged on the spine edge */}
      <motion.div
        style={{ position: "absolute", left: -W / 2, top: -H / 2, width: W, height: H, transformOrigin: "0% 50%", transformStyle: "preserve-3d", z: T / 2 }}
        initial={false}
        animate={{ rotateY: pose === "open" ? -166 : 0 }}
        transition={coverT}
      >
        {/* outside */}
        <div
          className="overflow-hidden"
          style={{ ...face(W, H), left: 0, top: 0, background: coverBg, color: ink, boxShadow: bevel, textShadow: inkShadow }}
        >
          {!book.coverImage && (
            <>
              {/* the hinge groove: a 1-GUI-px dark line with a light line beside it */}
              <span className="absolute inset-y-0 block w-0.5" style={{ left: even(W * 0.08), background: "rgba(0,0,0,0.35)", boxShadow: "2px 0 0 rgba(255,255,255,0.15)" }} />
              <PixelBitmap
                rows={ORNAMENTS[orn]}
                className="absolute"
                style={{ right: -even(W * 0.1), bottom: -even(W * 0.06), width: even(W * 0.07) * 10, height: even(W * 0.07) * 10, color: ink, opacity: 0.16 }}
              />
              <div className="relative flex h-full flex-col justify-between text-base leading-[18px]" style={{ padding: `${pad(14)} ${pad(12)} ${pad(12)} ${pad(20)}` }}>
                <p className={cx("font-normal line-clamp-5 [overflow-wrap:anywhere]", fam)}>
                  {book.title}
                </p>
                <div>
                  <span className="mb-2 block h-0.5 w-8" style={{ background: ink, opacity: 0.5 }} />
                  {/* full-strength ink: any fade drops ivory on the blue/red
                      covers below 4.5:1 once the hovered book opens */}
                  <p className="line-clamp-2">
                    {book.author}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
        {/* inside: the endpaper */}
        <div
          style={{
            ...face(W, H),
            left: 0,
            top: 0,
            transform: "rotateY(180deg)",
            background: `color-mix(in srgb, ${book.color} 16%, #f3eed5)`,
            boxShadow: "inset -4px 0 0 0 rgba(0,0,0,0.25)",
          }}
        />
      </motion.div>
    </motion.div>
  );
}

/* ========================================================================== */
/*  Bookshelf                                                                 */
/* ========================================================================== */

export function Bookshelf({
  books,
  openId,
  onOpenChange,
  onRead,
  actions,
  ariaLabel = "Bookshelf",
  className = "",
}: BookshelfProps) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const [rootRef, width] = useElementWidth<HTMLDivElement>(640);
  const scrollRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const prevOpen = useRef<string | null>(null);

  const [innerOpen, setInnerOpen] = useState<string | null>(null);
  const open = openId !== undefined ? openId : innerOpen;
  const [hover, setHover] = useState<number | null>(null);
  const [focusIdx, setFocusIdx] = useState(0);
  const [kbdFocus, setKbdFocus] = useState<number | null>(null);

  const setOpen = useCallback(
    (id: string | null) => {
      if (openId === undefined) setInnerOpen(id);
      onOpenChange?.(id, books.find((b) => b.id === id));
    },
    [openId, onOpenChange, books],
  );

  /* ------------------------------ geometry ------------------------------ */
  const geo = useMemo(() => {
    const s = clamp(width / 560, 0.78, 1.08);
    // every size snaps to the 2px GUI-pixel grid
    const W = even(132 * s), H = even(192 * s), gap = even(6 * s);
    const items = books.map((b) => {
      const T = even((b.pages !== undefined ? clamp(b.pages / 10, 26, 58) : 28 + (hash(b.id) % 22)) * s);
      const h = even(H * (0.9 + (hash(b.id + "h") % 12) / 100));
      return { T, h };
    });
    return { s, W, H, gap, items };
  }, [width, books]);

  const openIndex = books.findIndex((b) => b.id === open);
  const activeIndex = openIndex >= 0 ? openIndex : (kbdFocus ?? hover);
  const activeBook = activeIndex !== null && activeIndex >= 0 ? books[activeIndex] : null;

  useEffect(() => {
    if (open === null) return;
    prevOpen.current = open;
  }, [open]);

  // bring the open book to the middle (phones scroll sideways); once now, once after the shelf has made room
  useEffect(() => {
    if (openIndex < 0) return;
    const go = () => slotRefs.current[openIndex]?.scrollIntoView({ inline: "center", block: "nearest", behavior: reduce ? "auto" : "smooth" });
    const a = window.setTimeout(go, 60);
    const b = window.setTimeout(go, 620);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [openIndex, reduce]);

  // Esc closes · tapping outside closes
  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    const down = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener("keydown", key);
    document.addEventListener("pointerdown", down);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", down);
    };
  }, [open, setOpen, rootRef]);
  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  const enter = (i: number, e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(leaveTimer.current);
    setHover(i);
  };
  const leave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => setHover(null), 90); // lets the pointer cross small gaps without flicker
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = clamp(i + (e.key === "ArrowRight" ? 1 : -1), 0, books.length - 1);
      setFocusIdx(next);
      slotRefs.current[next]?.focus();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const next = e.key === "Home" ? 0 : books.length - 1;
      setFocusIdx(next);
      slotRefs.current[next]?.focus();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen(books[i].id === open ? null : books[i].id);
    }
  };

  const spreadX = (i: number) => {
    if (open !== null || hover === null || i === hover) return 0;
    const d = Math.abs(i - hover);
    const amt = d === 1 ? 36 : d === 2 ? 16 : d === 3 ? 6 : 0;
    return even((i < hover ? -amt : amt) * geo.s);
  };

  const openBook = openIndex >= 0 ? books[openIndex] : null;
  const panelKey = openBook ? `open-${openBook.id}` : activeBook ? `peek-${activeBook.id}` : "idle";

  return (
    <div ref={rootRef} className={cx("w-full text-mc-200", className)}>
      <style dangerouslySetInnerHTML={{ __html: `.bs-${uid}::-webkit-scrollbar{display:none}` }} />

      {/* the shelf */}
      <div
        ref={scrollRef}
        className={`bs-${uid} overflow-x-auto overscroll-x-contain px-4 pb-1 pt-10`}
        style={{ scrollbarWidth: "none", WebkitOverflowScrolling: "touch" }}
      >
        <div role="list" aria-label={ariaLabel} className="relative mx-auto flex w-max min-w-full items-end justify-center pb-[14px]" style={{ height: geo.H + 24 + 14 }}>
          {books.map((b, i) => {
            const { T, h } = geo.items[i];
            const isOpen = i === openIndex;
            const peek = open === null && (hover === i || kbdFocus === i);
            const pose: Pose = isOpen ? "open" : peek ? "hover" : "rest";
            const slotW = isOpen ? geo.W * 2 + geo.gap * 2 : T + geo.gap;
            const dim = open !== null && !isOpen;
            return (
              <motion.div
                key={b.id}
                role="listitem"
                className="relative shrink-0"
                style={{ height: geo.H + 24, zIndex: isOpen || peek ? 10 : 1 }}
                initial={false}
                animate={{ width: slotW, x: spreadX(i), opacity: dim ? 0.38 : 1 }}
                transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.65, bounce: 0.06 }}
              >
                <div
                  ref={(el) => {
                    slotRefs.current[i] = el;
                  }}
                  role="button"
                  tabIndex={i === focusIdx ? 0 : -1}
                  aria-label={`${b.title} by ${b.author}${isOpen ? ". Open. Press Enter to close" : ". Press Enter to open"}`}
                  aria-expanded={isOpen}
                  onPointerEnter={(e) => enter(i, e)}
                  onPointerLeave={leave}
                  onFocus={(e) => {
                    setFocusIdx(i);
                    if (e.currentTarget.matches(":focus-visible")) setKbdFocus(i);
                  }}
                  onBlur={() => setKbdFocus((k) => (k === i ? null : k))}
                  onClick={() => setOpen(isOpen ? null : b.id)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={cx("absolute inset-0 cursor-pointer [-webkit-tap-highlight-color:transparent]", focusRing)}
                  style={{ perspective: 900 + geo.W * 3 }}
                >
                  {/* shadow on the shelf */}
                  <motion.span
                    aria-hidden
                    className="pointer-events-none absolute bottom-0 left-1/2 bg-mc-950/70"
                    style={{ height: even(8 * geo.s), marginLeft: 0 }}
                    initial={false}
                    animate={{
                      width: isOpen ? geo.W * 1.9 : peek ? T + geo.W * 0.8 : T * 0.95,
                      x: isOpen ? "-50%" : peek ? `calc(-50% + ${geo.W * 0.1}px)` : "-50%",
                      opacity: isOpen ? 0.5 : peek ? 0.55 : 0.35,
                    }}
                    transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.6, bounce: 0.05 }}
                  />
                  {/* the book sits with its bottom on the shelf: anchor its centre h/2 above it */}
                  <div className="absolute inset-x-0" style={{ top: geo.H + 24 - h / 2 - 2, height: 0 }}>
                    <BookObject book={b} W={geo.W} H={h} T={T} s={geo.s} pose={pose} closing={prevOpen.current === b.id && open === null} />
                  </div>
                </div>
              </motion.div>
            );
          })}

          {/* the board: a raised Ore block (outline, light top bevel, 2-unit ledge) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-2 bottom-0 h-[16px] border-2 border-[#120c10] bg-[#6e5c66] shadow-[inset_0_2px_0_0_rgba(255,255,255,0.2),inset_0_-4px_0_0_#392a32]"
          />
        </div>
      </div>

      {/* details */}
      <AnimatedHeight className="mx-auto mt-6 max-w-xl px-5">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={panelKey}
            initial={{ opacity: 0, y: reduce ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -6, transition: { duration: 0.15 } }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
            className="pb-1"
          >
            {openBook ? (
              <div
                role="region"
                aria-label={`${openBook.title} details`}
                aria-live="polite"
                className="mc-popup-frame"
              >
                <div className="mc-popup-body">
                  <p className="text-base text-[#dcd1bc]">
                    {openBook.author}
                    {openBook.year ? ` · ${openBook.year}` : ""}
                  </p>
                  <h3 className="mt-1 text-2xl leading-[36px] text-mc-50 break-words">{openBook.title}</h3>
                  {(openBook.rating !== undefined || openBook.tags?.length) && (
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                      {openBook.rating !== undefined && (
                        <span className="inline-flex items-center gap-2" role="img" aria-label={`Rated ${openBook.rating} out of 5`}>
                          <span className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <PixelBitmap key={n} rows={STAR} className={cx("h-[18px] w-[18px]", n <= Math.round(openBook.rating!) ? "text-[#ebcd92]" : "text-[#4d3b45]")} />
                            ))}
                          </span>
                          <span className="text-base tabular-nums text-[#ebcd92]">{openBook.rating.toFixed(1)}</span>
                        </span>
                      )}
                      {openBook.tags?.map((t) => (
                        <span key={t} className="mc-tag text-base">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  {openBook.description && <p className="mt-3 text-base leading-5 text-[#dcd1bc]">{openBook.description}</p>}
                </div>
                <div className="mc-popup-actions flex items-center gap-2 px-2 py-3">
                  {actions ? (
                    actions(openBook, () => setOpen(null))
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onRead?.(openBook)}
                        className="mc-button mc-button-colored h-[52px] flex-1 px-[10px] text-base whitespace-nowrap"
                      >
                        Read
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpen(null)}
                        className="mc-button mc-button-general h-[52px] flex-1 px-[10px] text-base whitespace-nowrap"
                      >
                        Close
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : activeBook ? (
              <div className="text-center" aria-hidden>
                <p className="text-base text-mc-50">{activeBook.title}</p>
                <p className="text-base text-[#dcd1bc]">{activeBook.author}</p>
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </AnimatedHeight>
    </div>
  );
}

export default Bookshelf;

