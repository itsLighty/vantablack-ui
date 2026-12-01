"use client";

import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  animate,
  cubicBezier,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";

/* -------------------------------------------------------------------------- */
/*  PackageBox — a cardboard box. Click: the tape splits, the flaps fold open, */
/*  and a paper document rises out and turns to face you.                      */
/*                                                                             */
/*  One file · pure CSS 3D + framer-motion · no images · no other deps.        */
/*  <PackageBox />                                                             */
/*  <PackageBox colors={{ box: "#ebe3cb" }} slip={{ title: "Hi, Sam." }} />    */
/*  <PackageBox>{/* anything you want printed on the paper *\/}</PackageBox>     */
/* -------------------------------------------------------------------------- */

export type PackageSlip = {
  title?: string;
  subtitle?: string;
  /** Top-right of the paper, e.g. "№ 4821" */
  reference?: string;
  date?: string;
  recipient?: string;
  address?: string;
  items?: { name: string; qty?: number; price?: string }[];
  total?: string;
  /** Round stamp at the bottom. Pass "" to hide it */
  stamp?: string;
  /** Small label at the top-left of the paper */
  eyebrow?: string;
};

export type PackageBoxColors = {
  /** Cardboard base color. All faces are shaded from this one */
  box?: string;
  tape?: string;
  paper?: string;
  ink?: string;
  /** Stamp color */
  accent?: string;
};

export type PackageBoxProps = {
  /** Controlled open state */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Replaces the default packing slip with your own content (sized 240 × 340) */
  children?: ReactNode;
  /** Text for the default packing slip */
  slip?: PackageSlip;
  /** Max width in px. The whole scene scales to fit (default 460) */
  maxWidth?: number;
  colors?: PackageBoxColors;
  /** Sticker on the left face. `false` hides it */
  label?: ReactNode | false;
  /** Marks on the right face. `false` hides them */
  symbols?: ReactNode | false;
  /** Packing tape across the top (default true) */
  tape?: boolean;
  /** Caption button under the box (default true). Always present for screen readers */
  hint?: boolean;
  openLabel?: string;
  closeLabel?: string;
  /** Keep the full height reserved while closed, so the page doesn't shift */
  reserveSpace?: boolean;
  className?: string;
  paperClassName?: string;
};

/* ------------------------------ Design space ------------------------------- */
// Everything is authored in "design px" on a 440-wide stage, then scaled to fit.

const S = 200; // box edge
const H2 = S / 2;
const PAPER_W = 240;
const PAPER_H = 340;
const PAPER_S0 = 0.54; // paper's scale while it's still inside the box
const TAPE_W = 46;

const STAGE_W = 440;
const H_CLOSED = 392; // stage height with the box closed
const H_OPEN = 650; // …and with the paper fully out
const BOX_CENTER_FROM_BOTTOM = 197;

const TILT = -30; // camera looks down on the box
const TURN = -45; // box turned so two faces are visible
const MAJOR_OPEN = -238;
const MINOR_OPEN = -212;
const FORWARD_DIST = 56;

const OPEN_SECONDS = 2.4;
const CLOSE_SECONDS = 1.5;

const rad = (d: number) => (d * Math.PI) / 180;
type V3 = [number, number, number];
const rotX = ([x, y, z]: V3, a: number): V3 => [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
const rotY = ([x, y, z]: V3, a: number): V3 => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
// The scene direction that points at the camera (so the paper can step toward you)
const FORWARD = rotY(rotX([0, 0, 1], rad(-TILT)), rad(-TURN));

const EASE_FLAP = cubicBezier(0.34, 1.1, 0.5, 1);
const EASE_RISE = cubicBezier(0.22, 0.8, 0.2, 1);
const EASE_SHOW = cubicBezier(0.3, 0.9, 0.3, 1);

// Safe SSR layout effect
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Where the paper is, as it rises (r) and then turns to face you (s)
function paperPose(r: number, s: number) {
  const scale = PAPER_S0 + (1 - PAPER_S0) * s;
  const bottom = 96 - 208 * r - 14 * s; // y of the paper's bottom edge (scene units, y down)
  const cy = bottom - (PAPER_H * scale) / 2;
  const d = FORWARD_DIST * s;
  return `translate3d(${(FORWARD[0] * d).toFixed(2)}px, ${(cy + FORWARD[1] * d).toFixed(2)}px, ${(FORWARD[2] * d).toFixed(2)}px) rotateY(${(-TURN * s).toFixed(2)}deg) rotateX(${(-TILT * s).toFixed(2)}deg) scale(${scale.toFixed(4)})`;
}

/* --------------------------------- Surfaces -------------------------------- */

// A 16×16 block texture, Minecraft style: each face is one flat colour with a
// few lighter/darker texels and a darker 1-texel rim, like a crate or barrel.
// Drawn with crisp rects so it stays pixelated at any scale.
const TEXELS: [number, number, number][] = [
  // x, y, tone (+ light / - dark)
  [3, 2, -1], [9, 3, 1], [12, 5, -1], [5, 6, 1], [2, 9, -1], [8, 8, -1], [13, 10, 1],
  [6, 12, -1], [10, 12, 1], [3, 13, 1], [11, 2, -1], [7, 4, -1], [4, 10, 1], [12, 13, -1],
];
const texture = () => {
  const px = TEXELS.map(
    ([x, y, t]) => `<rect x='${x}' y='${y}' width='1' height='1' fill='${t > 0 ? "white" : "%230a0709"}' fill-opacity='${t > 0 ? 0.12 : 0.14}'/>`,
  ).join("");
  const rim = "<path d='M0 0h16v1H0zM0 15h16v1H0zM0 1h1v14H0zM15 1h1v14h-1z' fill='%230a0709' fill-opacity='0.22'/>";
  return `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' preserveAspectRatio='none' shape-rendering='crispEdges'>${px}${rim}</svg>") 0 0 / 100% 100% no-repeat`;
};

const mix = (a: string, b: string, pct: number) => `color-mix(in srgb, ${a}, ${b} ${pct}%)`;
const BOX = "var(--box)";
// Shade toward the palette's deepest well (mc-950), never pure black.
const DEEP = "#0a0709";

// Minecraft block shading: top 100%, the two visible sides 80% / 60%.
const FACE = {
  left: `${texture()}, ${mix(BOX, DEEP, 20)}`,
  right: `${texture()}, ${mix(BOX, DEEP, 40)}`,
  top: `${texture()}, ${BOX}`,
  inside: mix(BOX, DEEP, 60),
  underside: mix(BOX, DEEP, 50),
  floor: mix(BOX, DEEP, 75),
};

const fill: CSSProperties = {
  position: "absolute",
  inset: 0,
  backfaceVisibility: "hidden",
  WebkitBackfaceVisibility: "hidden",
  pointerEvents: "auto",
};

/* ----------------------------- Default artwork ----------------------------- */

function Sticker() {
  // Shipping label: white sheet, barcode, text lines. Flat palette colours, square.
  return (
    <div className="h-full w-full bg-mc-50 p-[6%]" aria-hidden>
      <div className="h-[8%] w-[70%] bg-mc-700" />
      <div className="mt-[7%] flex h-[52%] gap-[8%]">
        <div
          className="w-[46%]"
          style={{
            background:
              "repeating-linear-gradient(90deg,#2a1d24 0 2px,transparent 2px 4px,#2a1d24 4px 8px,transparent 8px 10px)",
          }}
        />
        <div className="flex flex-1 flex-col justify-between py-[3%]">
          <span className="block h-[10%] w-full bg-mc-300" />
          <span className="block h-[10%] w-[80%] bg-mc-300" />
          <span className="block h-[10%] w-full bg-mc-300" />
          <span className="block h-[10%] w-[60%] bg-mc-300" />
        </div>
      </div>
      <div className="mt-[6%] h-[14%] w-full bg-mc-200" />
    </div>
  );
}

function Symbols() {
  const ink = mix(BOX, DEEP, 55);
  // Handling marks drawn on a pixel grid (1 unit = 1 texel).
  return (
    <svg viewBox="0 0 32 20" className="h-full w-full" aria-hidden shapeRendering="crispEdges" style={{ color: ink }}>
      <g fill="currentColor">
        {/* fragile glass */}
        <path d="M2 1h12v1h-1v3h-1v1h-1v1H5V6H4V5H3V2H2z" />
        <path d="M7 7h2v8H7zM4 15h8v2H4z" />
        {/* this side up */}
        <path d="M20 1h1v1h1v1h1v1h1v1h-2v10h-2V5h-2V4h1V3h1V2h1z" />
        <path d="M26 1h1v1h1v1h1v1h1v1h-2v10h-2V5h-2V4h1V3h1V2h1z" />
        <path d="M17 17h14v2H17z" />
      </g>
    </svg>
  );
}

const DEFAULT_SLIP: Required<PackageSlip> = {
  eyebrow: "Packing slip",
  title: "Thank you, Ana.",
  subtitle: "Your order is packed and on its way.",
  reference: "№ 4821",
  date: "Oct 15, 2026",
  recipient: "Ana Rivera",
  address: "24 Linden Street, Lisbon",
  items: [
    { name: "Oak desk lamp", qty: 1, price: "$89.00" },
    { name: "Linen pouch", qty: 2, price: "$36.00" },
    { name: "Dotted notebook", qty: 1, price: "$14.00" },
  ],
  total: "$139.00",
  stamp: "Packed",
};

function Slip({ data }: { data: Required<PackageSlip> }) {
  const soft: CSSProperties = { color: "color-mix(in srgb, var(--ink) 60%, var(--paper))" };
  const line = "color-mix(in srgb, var(--ink) 25%, var(--paper))";
  const rule = <div className="my-[6px] h-[2px]" style={{ background: line }} />;
  return (
    <div className="mc-no-shadow flex h-full flex-col px-[12px] pb-[12px] pt-[12px] text-base leading-[18px] [&>*]:shrink-0">
      <div className="flex items-center justify-between gap-2" style={soft}>
        <span className="truncate">{data.eyebrow}</span>
        <span className="shrink-0">{data.reference}</span>
      </div>

      <h3 className="mt-2 truncate font-normal" style={{ color: "var(--ink)" }}>
        {data.title}
      </h3>
      <p className="mt-0.5" style={soft}>
        {data.subtitle}
      </p>

      {rule}

      <div className="grid grid-cols-[1fr_auto] gap-x-2">
        <div className="min-w-0">
          <p style={soft}>Ship to</p>
          <p className="truncate">{data.recipient}</p>
        </div>
        <div className="text-right">
          <p style={soft}>Date</p>
          <p className="whitespace-nowrap tabular-nums">{data.date}</p>
        </div>
        <p className="col-span-2 truncate" style={soft}>
          {data.address}
        </p>
      </div>

      {rule}

      <ul className="space-y-0.5">
        {data.items.map((it, i) => (
          <li key={i} className="flex items-baseline justify-between gap-2">
            <span className="min-w-0 truncate">
              {it.qty && it.qty > 1 ? `${it.qty}× ` : ""}
              {it.name}
            </span>
            {it.price && <span className="shrink-0 tabular-nums">{it.price}</span>}
          </li>
        ))}
      </ul>

      <div className="mt-[4px] flex items-baseline justify-between pt-[4px]" style={{ borderTop: `2px solid ${line}` }}>
        <span style={soft}>Total</span>
        <span className="tabular-nums">{data.total}</span>
      </div>

      <div className="mt-auto flex items-end justify-between">
        {/* signature: a stepped pixel scribble */}
        <svg viewBox="0 0 34 10" className="h-5 w-[68px]" fill="currentColor" shapeRendering="crispEdges" aria-hidden style={{ opacity: 0.75 }}>
          <path d="M1 7h2V5h1V3h1V1h2v2H6v2H5v2h3V5h2v2h3V4h2v3h3V5h2v2h3V6h3v1h4V6h2v2H3v1H1z" />
        </svg>
        {data.stamp && (
          <span
            className="grid min-h-[32px] min-w-[32px] place-items-center px-[6px] uppercase"
            style={{ color: "var(--accent)", border: "2px solid var(--accent)" }}
          >
            {data.stamp}
          </span>
        )}
      </div>
    </div>
  );
}

/* ------------------------------- 3D building blocks ------------------------------- */

const preserve: CSSProperties = { transformStyle: "preserve-3d" };

function Wall({
  transform,
  outer,
  outerStyle,
  inner = FACE.inside,
  children,
  flap,
}: {
  transform: string;
  outer: string;
  outerStyle?: CSSProperties;
  inner?: string;
  children?: ReactNode;
  flap?: ReactNode;
}) {
  return (
    <div style={{ position: "absolute", inset: 0, transform, ...preserve }}>
      <div style={{ ...fill, background: outer, ...outerStyle }}>{children}</div>
      <div style={{ ...fill, background: inner, transform: "rotateY(180deg)" }} />
      {flap}
    </div>
  );
}

function Flap({
  angle,
  minor,
  tapeHalf,
}: {
  angle: ReturnType<typeof useMotionValue<number>>;
  minor?: boolean;
  tapeHalf?: ReactNode;
}) {
  return (
    <motion.div
      style={{
        position: "absolute",
        left: 0,
        top: minor ? 1.5 : 0,
        width: S,
        height: H2,
        transformOrigin: "50% 0%",
        rotateX: angle,
        ...preserve,
      }}
    >
      {/* underside — what you see once it's folded back */}
      <div style={{ ...fill, background: FACE.underside }} />
      {/* top surface — what you see while it's closed */}
      <div style={{ ...fill, background: FACE.top, transform: "rotateY(180deg)" }}>
        {tapeHalf}
      </div>
    </motion.div>
  );
}

/* -------------------------------- Component -------------------------------- */

export function PackageBox({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  slip,
  maxWidth = 460,
  colors,
  label,
  symbols,
  tape = true,
  hint = true,
  openLabel = "Click to open",
  closeLabel = "Close",
  reserveSpace = false,
  className = "",
  paperClassName = "",
}: PackageBoxProps) {
  const reduce = useReducedMotion();
  const paperId = useId();

  const [inner, setInner] = useState(defaultOpen);
  const isOpen = open ?? inner;
  const [hovered, setHovered] = useState(false);
  const [ready, setReady] = useState(false);

  const toggle = useCallback(() => {
    const next = !isOpen;
    if (open === undefined) setInner(next);
    onOpenChange?.(next);
  }, [isOpen, open, onOpenChange]);

  /* ----------------------------- Master timeline ---------------------------- */
  // One value drives everything: 0 = closed, 1 = fully open. Each part of the
  // choreography reads its own slice, so closing is just the same film in reverse
  // and clicking mid-way simply changes direction.
  const t = useMotionValue(defaultOpen ? 1 : 0);
  useEffect(() => {
    const controls = animate(
      t,
      isOpen ? 1 : 0,
      reduce ? { duration: 0.01 } : { duration: isOpen ? OPEN_SECONDS : CLOSE_SECONDS, ease: "linear" },
    );
    return () => controls.stop();
  }, [isOpen, reduce, t]);

  const cut = useTransform(t, [0, 0.08], [0, 1]);
  const majorF = useTransform(t, [0.08, 0.34], [-90, MAJOR_OPEN], { ease: EASE_FLAP, clamp: false });
  const majorB = useTransform(t, [0.11, 0.37], [-90, MAJOR_OPEN], { ease: EASE_FLAP, clamp: false });
  const minorR = useTransform(t, [0.26, 0.5], [-90, MINOR_OPEN], { ease: EASE_FLAP, clamp: false });
  const minorL = useTransform(t, [0.29, 0.53], [-90, MINOR_OPEN], { ease: EASE_FLAP, clamp: false });
  const rise = useTransform(t, [0.46, 0.78], [0, 1], { ease: EASE_RISE });
  const show = useTransform(t, [0.66, 1], [0, 1], { ease: EASE_SHOW });

  const paperTransform = useTransform([rise, show], ([r, s]) =>
    paperPose(r as number, s as number)
  );
  const tapeH = useTransform(cut, [0, 1], [TAPE_W / 2, TAPE_W / 2 - 0.9]);
  // While the box is still sealed the sheet is fully enclosed and never seen;
  // hide it then so its text is not picked up behind the cardboard faces.
  const paperVisibility = useTransform(t, (v) => (v > 0.02 ? "visible" : "hidden"));

  /* ---------------------------- Responsive scaling --------------------------- */
  const wrapRef = useRef<HTMLDivElement>(null);
  const scale = useMotionValue(1);
  const grow = useTransform([rise, show], ([r, s]) => 0.65 * (r as number) + 0.35 * (s as number));
  const height = useTransform([grow, scale], ([g, sc]) =>
    (reserveSpace ? H_OPEN : H_CLOSED + (H_OPEN - H_CLOSED) * (g as number)) * (sc as number),
  );

  useIsomorphicLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      scale.set(el.clientWidth / STAGE_W);
      setReady(true);
    };
    update();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, [scale]);

  // Esc closes
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle();
    };
    if (typeof window !== "undefined") {
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }
  }, [isOpen, toggle]);

  /* ---------------------------------- Theme --------------------------------- */
  const theme = {
    "--box": colors?.box ?? "#8f5f1c",
    "--tape": colors?.tape ?? "#ebe3cb",
    "--paper": colors?.paper ?? "#fbf9de",
    "--ink": colors?.ink ?? "#1e1418",
    "--accent": colors?.accent ?? "#c93636",
  } as CSSProperties;

  // Flat tape strip with a darker 2px edge on each side.
  const tapeStyle: CSSProperties = {
    background: "var(--tape)",
    boxShadow:
      "inset 2px 0 0 color-mix(in srgb, var(--tape), #0a0709 22%), inset -2px 0 0 color-mix(in srgb, var(--tape), #0a0709 22%)",
  };

  const slipData = { ...DEFAULT_SLIP, ...slip };

  return (
    <div className={`mx-auto w-full overflow-hidden ${className}`} style={{ maxWidth }}>
      <div ref={wrapRef} className="relative w-full" style={{ ...theme, opacity: ready ? 1 : 0 }}>
        <motion.div className="relative w-full" style={{ height }}>
          {/* Stage: fixed design size, scaled to the container, anchored to the bottom */}
          <motion.div
            className="absolute bottom-0 left-1/2"
            style={{
              width: STAGE_W,
              height: H_OPEN,
              x: "-50%",
              scale,
              transformOrigin: "50% 100%",
              pointerEvents: "none",
            }}
          >
            <motion.div
              className="absolute inset-0"
              style={{ pointerEvents: "none" }}
              animate={{ y: hovered && !isOpen && !reduce ? -4 : 0 }}
              transition={{ type: "spring", duration: 0.35, bounce: 0.2 }}
              onHoverStart={() => setHovered(true)}
              onHoverEnd={() => setHovered(false)}
              onClick={toggle}
            >
              <div className="absolute inset-0" style={{ perspective: 2200, perspectiveOrigin: "50% 38%", pointerEvents: "none" }}>
                {/* Scene */}
                <div
                  style={{
                    position: "absolute",
                    left: STAGE_W / 2 - H2,
                    top: H_OPEN - BOX_CENTER_FROM_BOTTOM - H2,
                    width: S,
                    height: S,
                    transform: `rotateX(${TILT}deg) rotateY(${TURN}deg)`,
                    cursor: "pointer",
                    pointerEvents: "none",
                    ...preserve,
                  }}
                >
                  {/* flat ground shadow, square like the block */}
                  <div
                    aria-hidden
                    style={{
                      position: "absolute",
                      left: -12,
                      top: -12,
                      width: S + 24,
                      height: S + 24,
                      transform: `rotateX(90deg) translateZ(${-H2 - 2}px)`,
                      background: "rgb(10 7 9 / 0.4)",
                    }}
                  />

                  {/* Box (decorative) */}
                  <div aria-hidden style={{ position: "absolute", inset: 0, ...preserve }}>
                    {/* floor */}
                    <Wall transform={`rotateX(-90deg) translateZ(${H2}px)`} outer={FACE.floor} inner={FACE.floor} />

                    {/* back + left: seen from the inside once open */}
                    <Wall
                      transform={`rotateY(180deg) translateZ(${H2}px)`}
                      outer={FACE.left}
                      flap={<Flap angle={majorB} tapeHalf={tape ? <motion.div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: tapeH, ...tapeStyle }} /> : undefined} />}
                    />
                    <Wall
                      transform={`rotateY(-90deg) translateZ(${H2}px)`}
                      outer={FACE.right}
                      flap={<Flap angle={minorL} minor />}
                    >
                      {tape && <TapeTail cut={cut} style={tapeStyle} />}
                    </Wall>

                    {/* front (label) + right (marks): the two faces you see */}
                    <Wall
                      transform={`translateZ(${H2}px)`}
                      outer={FACE.left}
                      flap={<Flap angle={majorF} tapeHalf={tape ? <motion.div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: tapeH, ...tapeStyle }} /> : undefined} />}
                    >
                      {label !== false && (
                        <div style={{ position: "absolute", left: "58%", top: "20%", width: "33%", height: "38%" }}>
                          {label ?? <Sticker />}
                        </div>
                      )}
                    </Wall>
                    <Wall
                      transform={`rotateY(90deg) translateZ(${H2}px)`}
                      outer={FACE.right}
                      flap={<Flap angle={minorR} minor />}
                    >
                      {tape && <TapeTail cut={cut} style={tapeStyle} />}
                      {symbols !== false && (
                        <div style={{ position: "absolute", left: "36%", top: "58%", width: "58%", height: "32%" }}>
                          {symbols ?? <Symbols />}
                        </div>
                      )}
                    </Wall>
                  </div>

                  {/* The document */}
                  <motion.div
                    id={paperId}
                    role="document"
                    aria-label="Document"
                    aria-hidden={!isOpen}
                    inert={!isOpen}
                    onClick={(e) => e.stopPropagation()}
                    className={`mc-no-shadow overflow-hidden font-sans ${paperClassName}`}
                    style={{
                      position: "absolute",
                      left: H2 - PAPER_W / 2,
                      top: H2 - PAPER_H / 2,
                      width: PAPER_W,
                      height: PAPER_H,
                      transform: paperTransform,
                      visibility: paperVisibility,
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      color: "var(--ink)",
                      cursor: "default",
                      pointerEvents: isOpen ? "auto" : "none",
                      // Flat sheet with the GUI's light bevel (no drop shadow).
                      background: "var(--paper)",
                      boxShadow: "inset 2px 2px 0 rgba(255,255,255,0.5), inset -2px -2px 0 rgb(10 7 9 / 0.18)",
                    }}
                  >
                    {children ?? <Slip data={slipData} />}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* Accessible, keyboard-friendly control (also the visible hint) */}
      <div className="mt-[16px] flex justify-center">
        <button
          type="button"
          onClick={toggle}
          aria-expanded={isOpen}
          aria-controls={paperId}
          className={
            hint
              ? `mc-button ${isOpen ? "" : "mc-button-colored"} inline-flex h-[52px] w-[200px] max-w-full items-center justify-center px-[10px] text-base leading-[20px] [-webkit-tap-highlight-color:transparent]`
              : "sr-only"
          }
        >
          {isOpen ? closeLabel : openLabel}
        </button>
      </div>
    </div>
  );
}

// Tape that wraps down the side of the box and gets cut along the seam
function TapeTail({ cut, style }: { cut: ReturnType<typeof useMotionValue<number>>; style: CSSProperties }) {
  return (
    <div
      style={{
        position: "absolute",
        left: `calc(50% - ${TAPE_W / 2}px)`,
        top: 0,
        width: TAPE_W,
        height: S * 0.3,
        ...style,
      }}
    >
      <motion.span
        style={{ position: "absolute", left: "calc(50% - 1px)", top: 0, bottom: 0, width: 2, background: "rgb(10 7 9 / 0.45)", opacity: cut }}
      />
    </div>
  );
}

export default PackageBox;

/* ---------------------------------- Demo ----------------------------------- */

export function PackageBoxDemo() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-mc-900 p-4">
      <PackageBox />
    </div>
  );
}
