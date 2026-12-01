"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";
import { useFocusTrap } from "../../lib/hooks/useFocusTrap";

/* -------------------------------------------------------------------------- */
/*  PhotoBox — a cover panel + box with polaroid prints that fan out.          */
/*  Hover (or tap) opens the box · click a print to view it large · click      */
/*  anywhere to put it back.                                                   */
/*                                                                             */
/*  Deps: react 19, framer-motion, tailwindcss. Nothing else.                  */
/*  <PhotoBox />   or   <PhotoBox prints={[{ id, title, caption, src }]} />    */
/* -------------------------------------------------------------------------- */

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type PhotoPrint = {
  id: string;
  /** Printed on the polaroid border */
  title: string;
  /** Shown under the print when it's opened */
  caption: string;
  /** Your own image URL. Takes priority over `art` */
  src?: string;
  alt?: string;
  /** Any node that fills the picture area (e.g. an SVG) */
  art?: ReactNode;
};

export type PhotoBoxProps = {
  /** Up to 3 prints (the box has 3 slots) */
  prints?: PhotoPrint[];
  title?: string;
  /** Defaults to "Photo Box · N prints" */
  subtitle?: string;
  className?: string;
  /** Optional controlled open state */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (id: string | null) => void;
};

/* ------------------------------ Design space ------------------------------- */
// Authored on a 490-wide stage and scaled to the container (works down to ~280px).

const W = 490;
const COVER = { x: 16, y: 150, w: 247, h: 156 };
const BOX = { left: 97, w: 273, backTop: 157, lipTop: 241, bottom: 301 };
const SHIFT = 85; // how far the box slides out from under the cover
// Prints are drawn at their in-box size (scale 1, 2px texels) and enlarge ×3: whole-number
// scales only, and no rotation, so the pixel art stays on the grid.
const PRINT = { w: 64, h: 84, s: 1 };

// Print centres relative to the box's left edge, per slot
const IDLE = [
  { cx: 118, cy: 226, r: 0 },
  { cx: 170, cy: 222, r: 0 },
  { cx: 222, cy: 226, r: 0 },
];
// Open: fanned by offset alone (stepped heights), never rotated.
const OPEN = [
  { cx: 98, cy: 186, r: 0 },
  { cx: 160, cy: 176, r: 0 },
  { cx: 222, cy: 190, r: 0 },
];

const metrics = (compact: boolean) =>
  compact
    ? { H: 530, oy: 45, sExp: 3, cy: 208 } // phones: taller stage
    : { H: 440, oy: 0, sExp: 3, cy: 172 };

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

// GUI bevel (light top-left, dark bottom-right), 2px, like the game's panels.
const bevel = (light: string, dark: string) => `inset 2px 2px 0 ${light}, inset -2px -2px 0 ${dark}`;

/* ---------------------------------- Art ------------------------------------ */

// Pixel-art prints: 26×26 texels, flat palette colours, crisp edges.
const pixelArt = { viewBox: "0 0 26 26", preserveAspectRatio: "xMidYMid slice", shapeRendering: "crispEdges", className: "h-full w-full" } as const;

function SeaArt() {
  return (
    <svg {...pixelArt} aria-hidden>
      {/* sunset in flat bands */}
      <rect width="26" height="5" fill="#d9a441" />
      <rect y="5" width="26" height="4" fill="#ff8a8a" />
      <rect y="9" width="26" height="5" fill="#c93636" />
      {/* stepped sun on the horizon */}
      <path d="M14 8h4v1h1v1h1v4h-8v-4h1V9h1z" fill="#ebcd92" />
      <rect y="14" width="26" height="12" fill="#2e6be5" />
      <g fill="#d9a441">
        <rect x="3" y="16" width="6" height="1" />
        <rect x="14" y="17" width="8" height="1" />
        <rect x="6" y="20" width="9" height="1" />
        <rect x="1" y="23" width="5" height="1" />
        <rect x="16" y="23" width="7" height="1" />
      </g>
    </svg>
  );
}

function CatArt() {
  return (
    <svg {...pixelArt} aria-hidden>
      <rect width="26" height="26" fill="#f3eed5" />
      {/* window */}
      <path d="M16 2h8v9h-8z" fill="#89ffe1" />
      <path d="M16 2h8v1h-8zM16 10h8v1h-8zM16 3h1v7h-1zM23 3h1v7h-1zM19 3h2v7h-2zM17 6h6v1h-6z" fill="#ebe3cb" />
      {/* cat */}
      <path d="M6 9h2v1h1v1h6v-1h1V9h2v7h1v10H5V16h1z" fill="#6e5c66" />
      <path d="M8 13h3v2H8zM14 13h3v2h-3z" fill="#d9a441" />
      <path d="M9 13h1v2H9zM15 13h1v2h-1z" fill="#0a0709" />
      <rect x="12" y="16" width="1" height="1" fill="#ff8a8a" />
      <path d="M3 16h4v1H3zM18 16h4v1h-4zM3 18h4v1H3zM18 18h4v1h-4z" fill="#fbf9de" />
    </svg>
  );
}

function ToriiArt() {
  return (
    <svg {...pixelArt} aria-hidden>
      <rect width="26" height="26" fill="#89ffe1" />
      <path d="M3 4h7v1h1v1H2V5h1zM19 3h4v1h1v1h-6V4h1z" fill="#fbf9de" />
      <path d="M0 20h4v-1h6v-1h8v1h5v1h3v6H0z" fill="#e1be7b" />
      <path d="M0 23h26v3H0z" fill="#9ddf77" />
      <g fill="#ff8a8a">
        <rect x="8" y="10" width="2" height="12" />
        <rect x="16" y="10" width="2" height="12" />
        <rect x="6" y="12" width="14" height="1" />
        <rect x="5" y="9" width="16" height="2" />
      </g>
      <path d="M4 8h18v1H4z" fill="#2a1d24" />
    </svg>
  );
}

export const DEFAULT_PRINTS: PhotoPrint[] = [
  // English titles: the Minecraft font has no CJK glyphs, and fallbacks wouldn't be pixel type.
  { id: "sea", title: "Sea", caption: "The sea at first light", art: <SeaArt /> },
  { id: "cat", title: "Cat", caption: "The cat at the window", art: <CatArt /> },
  { id: "torii", title: "Trip", caption: "A torii on the way", art: <ToriiArt /> },
];

/* --------------------------------- Pieces ---------------------------------- */

function Polaroid({ print }: { print: PhotoPrint }) {
  // A white print: flat paper, 2px bevel; the picture sits in a dark inset.
  return (
    <span
      className="mc-no-shadow relative block h-[84px] w-[64px] bg-mc-50 p-[6px]"
      style={{ boxShadow: `${bevel("#fbf9de", "#ebe3cb")}, 0 0 0 2px #120c10` }}
    >
      <span className="relative block h-[52px] w-full overflow-hidden bg-mc-200 shadow-[inset_0_0_0_2px_#120c10]">
        {print.src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={print.src} alt={print.alt ?? ""} draggable={false} className="h-full w-full object-cover" />
        ) : (
          print.art
        )}
      </span>
      <span className="mt-[2px] block truncate text-center text-base leading-[18px] text-mc-panel-text">{print.title}</span>
    </span>
  );
}

const focusVisible = (el: Element) => {
  try {
    return el.matches(":focus-visible");
  } catch {
    return true;
  }
};

function useMedia(query: string) {
  const [m, setM] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia(query);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return m;
}

/** Tells its render function whether it is still present or already exiting
    inside an AnimatePresence, so an exiting layer can leave the
    accessibility tree and the tab order while it fades. */
function Presence({ children }: { children: (present: boolean) => ReactNode }) {
  const present = useIsPresent();
  return <>{children(present)}</>;
}

/* -------------------------------- Component -------------------------------- */

export function PhotoBox({
  prints = DEFAULT_PRINTS,
  title = "Memories",
  subtitle,
  className = "",
  open: controlledOpen,
  onOpenChange,
  onSelect,
}: PhotoBoxProps) {
  const reduce = useReducedMotion();
  const coarse = useMedia("(pointer: coarse)");
  const list = prints.slice(0, 3);
  const sub = subtitle ?? `Photo Box · ${list.length} prints`;

  const wrapRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const coverRef = useRef<HTMLButtonElement>(null);
  const printRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lastPointer = useRef("mouse");

  const [width, setWidth] = useState(0);
  const [uncontrolledHover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false); // touch / keyboard
  const [selected, setSelected] = useState<string | null>(null);
  const [lifted, setLifted] = useState<string | null>(null); // keeps the print above the box until it lands back
  // A print holding keyboard focus keeps the box open: the box never closes
  // (making the prints inert) under the focus.
  const [printFocus, setPrintFocus] = useState(false);

  const compact = width > 0 && width < 520;
  const { H, oy, sExp, cy: expCy } = metrics(compact);
  const scale = width / W || 1;
  const open =
    (controlledOpen !== undefined ? controlledOpen : uncontrolledHover) || pinned || printFocus || selected !== null;
  const expanded = selected !== null;
  const selectedPrint = list.find((p) => p.id === selected) ?? null;

  useIsomorphicLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth || (typeof window !== "undefined" && window.innerWidth ? Math.min(W, window.innerWidth) : W));
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);
  useEffect(() => {
    onSelect?.(selected);
  }, [selected, onSelect]);

  // Tap outside closes a pinned (touch / keyboard) box. While a print is
  // enlarged, that press only puts the print back (see the modal effect).
  const expandedRef = useRef(false);
  expandedRef.current = selected !== null;
  useEffect(() => {
    if (!pinned) return;
    const down = (e: PointerEvent) => {
      if (expandedRef.current) return;
      if (!wrapRef.current?.contains(e.target as Node)) setPinned(false);
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [pinned]);

  // Putting a print back returns focus to the print that opened it. The focus
  // moves in an effect, once the stage is no longer inert.
  const returnTo = useRef<string | null>(null);
  const collapse = useCallback(() => {
    returnTo.current = selected;
    setSelected(null);
  }, [selected]);
  const collapseRef = useRef(collapse);
  collapseRef.current = collapse;
  useEffect(() => {
    if (selected !== null) return;
    const id = returnTo.current;
    returnTo.current = null;
    if (!id) return;
    // the print, unless the box has closed under it (prints inert): the cover
    const print = printRefs.current[id];
    if (print && !print.closest("[inert]")) print.focus({ preventScroll: true });
    else coverRef.current?.focus({ preventScroll: true });
  }, [selected]);

  // A true modal while a print is enlarged: everything outside the component
  // is inert (no focus, no pointer, hidden from assistive tech) and the rest
  // of the component is inert too (see the stage below). A press anywhere
  // outside puts the print back, as the hint says.
  useEffect(() => {
    if (!expanded) return;
    const root = wrapRef.current;
    if (!root || typeof document === "undefined") return;
    const made: Element[] = [];
    for (let node: Element = root; node.parentElement && node !== document.body; node = node.parentElement) {
      for (const sib of Array.from(node.parentElement.children)) {
        if (sib === node || sib.hasAttribute("inert") || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(sib.tagName)) continue;
        sib.setAttribute("inert", "");
        made.push(sib);
      }
    }
    const down = (e: PointerEvent) => {
      if (root.contains(e.target as Node)) return;
      // the modal consumes the press: no mousedown focus change to <body>,
      // so focus can return to the print
      e.preventDefault();
      collapseRef.current();
    };
    document.addEventListener("pointerdown", down);
    return () => {
      document.removeEventListener("pointerdown", down);
      made.forEach((el) => el.removeAttribute("inert"));
    };
  }, [expanded]);

  // The enlarged view is a modal dialog: focus starts on its Close control,
  // Tab / Shift+Tab stay inside it and Escape puts the print back.
  const trapRef = useFocusTrap<HTMLDivElement>({
    isOpen: selected !== null,
    onClose: collapse,
    initialFocusRef: closeRef,
    returnFocus: false,
  });

  // Mouse hover is hit-tested against the composition (not the whole stage)
  const onPointerMove = (e: React.PointerEvent) => {
    lastPointer.current = e.pointerType;
    if (e.pointerType === "touch" || expanded || !wrapRef.current) return;
    const r = wrapRef.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / scale;
    const y = (e.clientY - r.top) / scale - oy;
    const inside = open
      ? x >= 8 && x <= 480 && y >= 106 && y <= 314
      : x >= 14 && x <= 392 && y >= 148 && y <= 310;
    setHover(inside);
  };

  // Closing the box (Escape): focus goes to the cover first, before the
  // prints turn inert, so it never drops to <body>. A controlled box is
  // asked to close through onOpenChange.
  const closeBox = () => {
    const a = typeof document !== "undefined" ? document.activeElement : null;
    if (a && a !== coverRef.current && wrapRef.current?.contains(a)) coverRef.current?.focus({ preventScroll: true });
    setPrintFocus(false);
    setPinned(false);
    setHover(false);
    if (controlledOpen) onOpenChange?.(false);
  };
  const isPrint = (el: EventTarget | null) =>
    !!el && Object.values(printRefs.current).includes(el as HTMLButtonElement);

  const onTap = (e: React.MouseEvent) => {
    if (lastPointer.current === "touch" || e.detail === 0) setPinned((p) => !p);
  };

  /* ----------------------------- Motion helpers ----------------------------- */

  const spring = (delay = 0, bounce = 0.18) =>
    reduce ? { duration: 0 } : ({ type: "spring", duration: 0.55, bounce, delay } as const);
  const fade = { duration: reduce ? 0 : 0.28, ease: EASE_OUT };

  const away = expanded; // everything but the chosen print recedes
  const boxAnim = {
    x: open ? SHIFT : 0,
    opacity: away ? 0.14 : 1,
  };
  const boxTransition = { x: spring(0, 0.12), opacity: fade };

  const printAnim = (i: number, id: string) => {
    const idle = IDLE[i];
    const o = OPEN[i];
    if (id === selected) {
      return {
        x: SHIFT + (W / 2 - (BOX.left + idle.cx + SHIFT)),
        y: expCy - (idle.cy + oy),
        rotate: 0,
        scale: sExp,
        opacity: 1,
      };
    }
    if (open) {
      return {
        x: SHIFT + (o.cx - idle.cx),
        y: o.cy - idle.cy,
        rotate: o.r,
        scale: PRINT.s,
        opacity: away ? 0.14 : 1,
      };
    }
    return { x: 0, y: 0, rotate: idle.r, scale: PRINT.s, opacity: 1 };
  };

  const printTransition = (i: number, id: string) =>
    id === selected
      ? { ...spring(0, 0.1), opacity: fade }
      : { ...spring(open ? i * 0.04 : (list.length - 1 - i) * 0.03, 0.24), opacity: fade };
  const captionTop = (expCy + (PRINT.h * sExp) / 2 + 16) * scale;
  const hint = coarse ? "Tap anywhere to put it back" : "Click anywhere to put it back";

  return (
    <div
      ref={wrapRef}
      className={`relative mx-auto w-full max-w-[490px] select-none ${className}`}
      style={{ aspectRatio: `${W} / ${H}`, opacity: width ? 1 : 0, touchAction: "manipulation" }}
      onPointerMove={onPointerMove}
      onPointerDownCapture={(e) => (lastPointer.current = e.pointerType)}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch") setHover(false);
      }}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        if (expanded) collapse();
        else closeBox();
      }}
    >
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: W, height: H, transform: `scale(${scale})` }}
        // behind the enlarged view (a modal), the box and its prints are inert
        inert={expanded || undefined}
      >
        {/* Touch / click target for the empty part of the box */}
        <div
          aria-hidden
          onClick={onTap}
          className="absolute"
          style={{ left: COVER.x, top: COVER.y + oy - 44, width: 380, height: COVER.h + 48, zIndex: 1 }}
        />

        {/* Box: back panel */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute"
          style={{
            left: BOX.left,
            top: BOX.backTop + oy,
            width: BOX.w,
            height: BOX.bottom - BOX.backTop,
            zIndex: 2,
            // Ore sunken well: #1a1216 with the 2-unit #171014 top shadow, 1-unit outline
            background: "#1a1216",
            boxShadow: "inset 0 4px 0 #171014, 0 0 0 2px #120c10",
          }}
          initial={false}
          animate={boxAnim}
          transition={boxTransition}
        />

        {/* Frosted cover. First in DOM order (before the prints) so that, once
            it opens the box, Tab goes forward into the prints; z-index 20 keeps
            it drawn above them. */}
        <motion.button
          ref={coverRef}
          type="button"
          onClick={onTap}
          aria-expanded={open}
          aria-label={`${title}, ${sub}. ${pinned ? "Close" : "Open"} the box`}
          className="absolute text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-mc-50"
          style={{
            left: COVER.x,
            top: COVER.y + oy,
            width: COVER.w,
            height: COVER.h,
            zIndex: 20,
            WebkitTapHighlightColor: "transparent",
          }}
          initial={false}
          animate={away ? "away" : "idle"}
        >
          {/* cover body: the game's dark popup panel (opaque, no glass) */}
          <motion.span
            aria-hidden
            className="mc-popup absolute inset-0"
            variants={{ idle: { opacity: 1 }, away: { opacity: 0.14 } }}
            transition={fade}
          />
          <motion.span
            className="absolute inset-x-[18px] bottom-[18px] block"
            variants={{ idle: { opacity: 1 }, away: { opacity: 0.14 } }}
            transition={fade}
          >
            <span className="block truncate text-2xl leading-[36px] font-normal text-mc-50">{title}</span>
            <span className="block truncate text-base leading-[20px] text-[#dcd1bc]">{sub}</span>
            <span className="mc-separator-bottom mt-[10px] block" />
          </motion.span>
        </motion.button>
        {/* Prints (sit between the back panel and the front lip) */}
        {list.map((p, i) => {
          const idle = IDLE[i];
          const isSel = p.id === selected;
          return (
            <motion.button
              key={p.id}
              ref={(el) => {
                printRefs.current[p.id] = el;
              }}
              type="button"
              aria-label={`Open print: ${p.title}. ${p.caption}`}
              tabIndex={open && !expanded ? 0 : -1}
              // closed, the prints sit under the cover: out of reach entirely
              inert={!open || undefined}
              onClick={() => {
                if (!open || expanded) return;
                setLifted(p.id);
                setSelected(p.id);
              }}
              // keyboard focus only: a mouse-clicked print still closes with the hover
              onFocus={(e) => setPrintFocus(focusVisible(e.currentTarget))}
              // focus moving print to print keeps the box open in between
              onBlur={(e) => {
                if (!isPrint(e.relatedTarget)) setPrintFocus(false);
              }}
              onAnimationComplete={() => {
                if (!selected && lifted === p.id) setLifted(null);
              }}
              className="absolute outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-mc-50"
              style={{
                left: BOX.left + idle.cx - PRINT.w / 2,
                top: idle.cy + oy - PRINT.h / 2,
                width: PRINT.w,
                height: PRINT.h,
                zIndex: lifted === p.id || isSel ? 30 : 3 + i,
                cursor: open && !expanded ? "zoom-in" : "default",
                pointerEvents: open && !expanded ? "auto" : "none",
                transformOrigin: "50% 50%",
                WebkitTapHighlightColor: "transparent",
              }}
              initial={false}
              animate={printAnim(i, p.id)}
              transition={printTransition(i, p.id)}
            >
              <Polaroid print={p} />
            </motion.button>
          );
        })}

        {/* Box: front lip + latch */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute"
          style={{
            left: BOX.left,
            top: BOX.lipTop + oy,
            width: BOX.w,
            height: BOX.bottom - BOX.lipTop,
            zIndex: 6,
            // Ore stone (general) face: light top edge, #4d3b45 2-unit ledge, outline
            background: "#ebe3cb",
            boxShadow: "inset 0 2px 0 rgb(255 255 255 / 0.4), inset -2px 0 0 #f3eed5, inset 0 -4px 0 #4d3b45, 0 0 0 2px #120c10",
          }}
          initial={false}
          animate={boxAnim}
          transition={boxTransition}
        >
          <span
            className="absolute left-1/2 top-[-4px] h-[28px] w-[28px] -translate-x-1/2"
            style={{ background: "#aba092", boxShadow: "inset 0 -4px 0 #4d3b45, 0 0 0 2px #120c10" }}
          />
          {/* Only shown open: closed, the cover hides the lip's left part and
              the count would peek out on its own past the cover's edge. */}
          <motion.span
            className="mc-no-shadow absolute inset-x-0 bottom-[12px] text-center text-base leading-[18px] text-[#1e1418]"
            initial={false}
            animate={{ opacity: open ? 1 : 0 }}
            transition={fade}
          >
            Prints · {list.length}
          </motion.span>
        </motion.div>

      </div>

      {/* Enlarged view: caption + click-anywhere-to-close layer */}
      {/* Once dismissal starts, the exiting layer is inert and no longer a
          dialog: only its fade remains, out of the tab order and the
          accessibility tree, while focus returns to the print. */}
      <AnimatePresence>
        {selectedPrint && (
          <Presence key="layer">
            {(present) => (
              <motion.div
                ref={trapRef}
                role={present ? "dialog" : undefined}
                aria-modal={present ? "true" : undefined}
                aria-label={present ? `${selectedPrint.title}. ${selectedPrint.caption}` : undefined}
                inert={!present || undefined}
                tabIndex={-1}
                onClick={collapse}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
                    e.preventDefault();
                    e.stopPropagation();
                    collapse();
                  }
                }}
                className="absolute inset-0 z-40 cursor-zoom-out outline-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.2, ease: EASE_OUT }}
              >
                {/* Ore close control (28px glyph, 44px hit skirt), focused on open */}
                <button
                  ref={closeRef}
                  type="button"
                  aria-label="Close"
                  onClick={(e) => {
                    e.stopPropagation();
                    collapse();
                  }}
                  className="mc-cross-button absolute right-[16px] top-[16px]"
                />
                {/* The enlarged print itself sits in the inert stage, so a
                    caller's image is exposed here: a transparent role="img" laid
                    exactly over the enlarged picture area, named by its alt. */}
                {selectedPrint.src && selectedPrint.alt ? (
                  <span
                    role="img"
                    aria-label={selectedPrint.alt}
                    className="absolute block"
                    style={{
                      left: (W / 2 - (PRINT.w * sExp) / 2 + 6 * sExp) * scale,
                      top: (expCy - (PRINT.h * sExp) / 2 + 6 * sExp) * scale,
                      width: (PRINT.w - 12) * sExp * scale,
                      height: 52 * sExp * scale,
                    }}
                  />
                ) : null}
                <motion.div
                  className="absolute inset-x-0 px-5 text-center"
                  style={{ top: captionTop }}
                  initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: reduce ? 0 : 0.2, duration: reduce ? 0 : 0.3, ease: EASE_OUT } }}
                >
                  <p className="text-base leading-[20px] text-mc-50">{selectedPrint.title}</p>
                  <p className="text-base leading-[20px] text-[#dcd1bc]">{selectedPrint.caption}</p>
                  <p className="mt-[8px] text-base leading-[20px] text-[#aba092]">{hint}</p>
                </motion.div>
              </motion.div>
            )}
          </Presence>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------------------------- Demo ----------------------------------- */

export function PhotoBoxDemo() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-mc-900 p-4 sm:p-8">
      <PhotoBox />
    </div>
  );
}

export default PhotoBox;
