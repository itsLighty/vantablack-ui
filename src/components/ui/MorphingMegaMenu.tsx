"use client";

import {
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

/* -------------------------------------------------------------------------- */
/*  Morphing Mega Menu — one panel that morphs between triggers (Stripe-style) */
/*  Deps: react 19, framer-motion, tailwindcss. No other imports.              */
/* -------------------------------------------------------------------------- */

const EASE_OUT = [0.23, 1, 0.32, 1] as const; // strong ease-out
const GAP = 12; // space between nav and panel
const ARROW = 18; // arrow width: 9 Ore units (1 unit = 2px)
const FRAME = 24; // popup sprite frame, 6 GUI px on each side
const CLOSE_DELAY = 120;
// Ore list rows: #392a32 hover face; white 1-unit ring for keyboard focus only.
const HOVER =
  "group hover:bg-[#392a32] focus-visible:shadow-[inset_0_0_0_2px_#fbf9de]";

export type MegaMenuItem = {
  id: string;
  label: string;
  /** Plain link (no panel) when `content` is omitted */
  href?: string;
  content?: ReactNode;
};

export interface MorphingMegaMenuProps {
  items?: MegaMenuItem[];
  className?: string;
}

const clamp = (v: number, min: number, max: number) =>
  Math.min(Math.max(v, min), max);

/* ------------------------------- Demo content ------------------------------ */

// Pixel-art icons on a 24-unit grid, 2 units per art pixel (pixelarticons, MIT).
function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
    >
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  card: "M4 4h16v2H4zm0 14h16v2H4zM2 6h2v12H2zm18 0h2v12h-2zM4 8h16v4H4zm2 6h6v2H6z",
  zap: "M4 13h8v6h2v2h-2v2h-2v-8H2v-4h2v2Zm12 6h-2v-2h2v2Zm2-2h-2v-2h2v2Zm2-2h-2v-2h2v2Zm-6-6h8v4h-2v-2h-8V5h-2V3h2V1h2v8Zm-8 2H4V9h2v2Zm2-2H6V7h2v2Zm2-2H8V5h2v2Z",
  globe: "M6 2h12v2H6zm0 18h12v2H6zM4 4h2v2H4zm5 0h2v2H9zm0 14h2v2H9zm4 0h2v2h-2zM7 6h2v12H7zm8 0h2v12h-2zm-2-2h2v2h-2zm7 0h-2v2h2zM2 6h2v12H2zm20 0h-2v12h2zM4 18h2v2H4zm16 0h-2v2h2z M3 11h18v2H3z",
  shield: "M4 2h16v2H4zM2 4h2v10H2zm18 0h2v10h-2zM4 14h2v2H4zm2 2h2v2H6zm4 4h4v2h-4zm10-6h-2v2h2zm-2 2h-2v2h2zm-2 2h-2v2h2zm-6 0H8v2h2z",
  code: "M11 18H9v-4h2v4Zm-4-1H5v-2h2v2Zm12-2v2h-2v-2h2ZM5 15H3v-2h2v2Zm16 0h-2v-2h2v2Zm-8-1h-2v-4h2v4ZM3 13H1v-2h2v2Zm20 0h-2v-2h2v2ZM5 11H3V9h2v2Zm16 0h-2V9h2v2Zm-6-1h-2V6h2v4ZM7 9H5V7h2v2Zm12 0h-2V7h2v2Z",
  terminal: "M4 2h16v2H4zm0 18h16v2H4zM2 4h2v16H2zm18 0h2v16h-2zM6 16h2v2H6zm2-2h2v2H8zm-2-2h2v2H6z",
  book: "M2 3h9v2H2zM0 19h11v2H0zM13 3h9v2h-9zm0 16h11v2H13zM11 5h2v18h-2zM0 5h2v14H0zm22 0h2v14h-2zm-7 2h5v2h-5zm0 4h5v2h-5zm0 4h2v2h-2z",
  users: "M5 2h6v2H5zm10 0h4v2h-4zM5 10h6v2H5zm10 0h4v2h-4zm4-6h2v6h-2zm-8 0h2v6h-2zM3 4h2v6H3zM0 18h2v4H0zm14 0h2v4h-2zm8 0h2v4h-2zM4 14h8v2H4zm12 0h4v2h-4zM2 16h2v2H2zm10 0h2v2h-2zm8 0h2v2h-2z",
  briefcase: "M3 13h2v8H3zm2 8h14v2H5zm14-8h2v8h-2zm-9-2h4v2h-4zm4-2h4v2h-4zm4 2h4v2h-4zM6 9h4v2H6zm-4 2h4v2H2zM0 7h2v4H0zm2-2h2v2H2zm18 0h2v2h-2zm2 2h2v4h-2zM4 3h16v2H4zm6 12h4v2h-4zm-2 2h2v4H8zm6 0h2v4h-2z",
  chart: "M4 18H2v-2h2v2Zm2-2H4v-2h2v2Zm8 0h-2v-2h2v2Zm-6-2H6v-2h2v2Zm4 0h-2v-2h2v2Zm4 0h-2v-2h2v2Zm6-8v8h-2v-4h-2V8h-4V6h8Zm-12 6H8v-2h2v2Zm8 0h-2v-2h2v2Z",
};

export function MenuLink({
  icon,
  title,
  desc,
  href = "#",
}: {
  icon: keyof typeof ICONS;
  title: string;
  desc: string;
  href?: string;
}) {
  return (
    <a
      href={href}
      className={`flex min-h-[56px] items-center gap-[12px] px-[8px] py-[8px] outline-none ${HOVER}`}
    >
      <span className="mc-slot flex size-10 shrink-0 items-center justify-center text-mc-50">
        <Icon d={ICONS[icon]} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base leading-[20px] text-mc-50 truncate">
          {title}
        </span>
        <span className="mt-[2px] block text-base leading-[20px] text-mc-300 line-clamp-2">
          {desc}
        </span>
      </span>
    </a>
  );
}

export const DEFAULT_MEGA_MENU_ITEMS: MegaMenuItem[] = [
  {
    id: "products",
    label: "Products",
    content: (
      <div className="grid w-[288px] sm:w-[640px] grid-cols-1 sm:grid-cols-2 gap-1 p-1">
        <MenuLink icon="card" title="Payments" desc="Accept cards and wallets worldwide" />
        <MenuLink icon="chart" title="Analytics" desc="Revenue insights in real time" />
        <MenuLink icon="shield" title="Fraud" desc="Block bad actors automatically" />
        <MenuLink icon="globe" title="Global" desc="Local methods in 40+ countries" />
        <MenuLink icon="zap" title="Billing" desc="Subscriptions and invoicing" />
        <MenuLink icon="users" title="Identity" desc="Verify customers in seconds" />
      </div>
    ),
  },
  {
    id: "developers",
    label: "Developers",
    content: (
      <div className="flex flex-col sm:flex-row w-[288px] sm:w-[620px]">
        <div className="min-w-0 flex-1 p-1">
          <MenuLink icon="book" title="Documentation" desc="Guides and API reference" />
          <MenuLink icon="code" title="SDKs" desc="Libraries for every stack" />
          <MenuLink icon="terminal" title="CLI" desc="Ship from your terminal" />
        </div>
        <div className="m-[6px] sm:ml-0 flex w-auto sm:w-[240px] flex-col justify-end bg-[#1a1216] p-[12px] shadow-[inset_0_4px_0_#171014,0_0_0_2px_#120c10]">
          <span className="text-base leading-[20px] text-mc-50">
            Changelog
          </span>
          <span className="mt-[4px] text-base leading-[20px] text-mc-300">
            Everything we shipped this month, in one place.
          </span>
        </div>
      </div>
    ),
  },
  {
    id: "company",
    label: "Company",
    content: (
      <div className="w-[288px] sm:w-[320px] p-1">
        <MenuLink icon="users" title="About" desc="Our story and values" />
        <MenuLink icon="briefcase" title="Careers" desc="We're hiring" />
      </div>
    ),
  },
  { id: "pricing", label: "Pricing", href: "#pricing" },
];

/* -------------------------------- Component -------------------------------- */

export function MorphingMegaMenu({
  items = DEFAULT_MEGA_MENU_ITEMS,
  className = "",
}: MorphingMegaMenuProps) {
  const uid = useId();
  const reduce = useReducedMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<(HTMLElement | null)[]>([]);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [morph, setMorph] = useState(false); // morph only when moving between triggers
  const [anchor, setAnchor] = useState({ center: 0, rootW: 0 });
  const [sizes, setSizes] = useState<Record<number, { w: number; h: number }>>({});
  const justDismissed = useRef(false);

  // Arrow: raw target (cursor x) -> spring
  const arrowRaw = useMotionValue(0);
  const arrowSpring = useSpring(arrowRaw, { stiffness: 600, damping: 45, mass: 0.6 });
  const arrowX = useTransform(arrowSpring, (v) => Math.round((v - ARROW / 2) / 2) * 2);

  // Measure every panel's natural size
  useEffect(() => {
    const ro = new ResizeObserver((entries) => {
      setSizes((prev) => {
        const next = { ...prev };
        for (const e of entries) {
          const el = e.target as HTMLDivElement;
          next[Number(el.dataset.index)] = { w: el.offsetWidth, h: el.offsetHeight };
        }
        return next;
      });
    });
    contentRefs.current.forEach((el) => el && ro.observe(el));
    return () => ro.disconnect();
  }, [items]);

  // Close on outside press (touch) + cleanup
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      clearTimeout(closeTimer.current);
    };
  }, []);

  const getPanelSize = (i: number) => {
    const s = sizes[i];
    if (s && s.w > 0 && s.h > 0) return s;
    const el = contentRefs.current[i];
    if (el && el.offsetWidth > 0 && el.offsetHeight > 0) {
      return { w: el.offsetWidth, h: el.offsetHeight };
    }
    return s ?? { w: 0, h: 0 };
  };

  const geometry = (i: number) => {
    const root = rootRef.current;
    const el = triggerRefs.current[i];
    if (!root || !el) return null;
    const rootRect = root.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const rootW = rootRect.width || root.offsetWidth;
    const center = elRect.left - rootRect.left + elRect.width / 2;
    const pSize = getPanelSize(i);
    // pSize is the content box; the popup frame adds FRAME around it.
    const w = Math.min(pSize.w, Math.max(0, rootW - FRAME));
    const x = clamp(center - (w + FRAME) / 2, 0, Math.max(0, rootW - w - FRAME));
    return { rootW, center, w, x };
  };

  const clampArrow = (v: number, g: { x: number; w: number }) =>
    g.w > 44 ? clamp(v, g.x + 24, g.x + g.w + FRAME - 24) : v;

  const show = (i: number) => {
    if (justDismissed.current) {
      justDismissed.current = false;
      return;
    }
    clearTimeout(closeTimer.current);
    const g = geometry(i);
    if (!g) return;
    const wasOpen = open;
    setAnchor({ center: g.center, rootW: g.rootW });
    setMorph(wasOpen);
    setIndex(i);
    setOpen(true);
    const target = clampArrow(g.center, g);
    arrowRaw.set(target);
    if (!wasOpen) arrowSpring.jump(target); // snap on first open, spring afterwards
  };

  const scheduleClose = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY);
  };

  // Re-adjust anchor on window resize
  useEffect(() => {
    const onResize = () => {
      if (open && rootRef.current && triggerRefs.current[index]) {
        const g = geometry(index);
        if (g) {
          setAnchor({ center: g.center, rootW: g.rootW });
          arrowRaw.set(clampArrow(g.center, g));
        }
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open, index]);

  // Derived panel geometry
  const rawSize = getPanelSize(index);
  const currentRootW = rootRef.current?.offsetWidth || anchor.rootW || rawSize.w;
  const panelW = Math.min(rawSize.w, Math.max(0, currentRootW - FRAME));
  // Rest on the 2px grid so the popup's outline never lands between pixels.
  const x =
    Math.round(
      clamp(
        anchor.center - (panelW + FRAME) / 2,
        0,
        Math.max(0, currentRootW - panelW - FRAME),
      ) / 2,
    ) * 2;

  const morphT = reduce || !morph
    ? { duration: 0 }
    : ({ type: "spring", duration: 0.4, bounce: 0.1 } as const);
  const fadeT = { duration: 0.18, ease: EASE_OUT };

  return (
    <div
      ref={rootRef}
      className={`relative mx-auto w-full max-w-3xl ${className}`}
      onPointerEnter={() => clearTimeout(closeTimer.current)}
      onPointerLeave={(e) => e.pointerType !== "touch" && scheduleClose()}
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          justDismissed.current = true;
          setOpen(false);
          triggerRefs.current[index]?.focus();
        }
      }}
    >
      <nav aria-label="Main" className="flex w-full overflow-x-auto no-scrollbar p-[2px]">
        {/* Ore navbar: #1a1216 rail in a 1-unit outline; items take the Ore
            nav hover (white 6%), the open trigger is the selected item
            (#392a32, #1d1419 top / #4d3b45 bottom rule). White = focus only. */}
        <ul className="mx-auto flex min-w-max items-stretch bg-[#1a1216] p-[2px] shadow-[0_0_0_2px_#120c10]">
          {items.map((item, i) => {
            const active = open && index === i;
            const cls = `flex h-[48px] items-center px-[10px] sm:px-[16px] text-base leading-[20px] text-mc-50 whitespace-nowrap cursor-pointer outline-none focus-visible:shadow-[inset_0_0_0_2px_#fbf9de] ${
              active ? "mc-selected" : "hover:bg-white/[0.06]"
            }`;

            return (
              <li key={item.id}>
                {item.content ? (
                  <button
                    ref={(el) => {
                      triggerRefs.current[i] = el;
                    }}
                    type="button"
                    className={cls}
                    aria-expanded={active}
                    aria-controls={`${uid}-${i}`}
                    onPointerEnter={() => show(i)}
                    onFocus={() => show(i)}
                    onClick={() => {
                      if (open && index === i) {
                        setOpen(false);
                      } else {
                        show(i);
                      }
                    }}
                    onPointerMove={(e) => {
                      if (!open || index !== i) return;
                      const g = geometry(i);
                      const root = rootRef.current;
                      if (!g || !root) return;
                      arrowRaw.set(clampArrow(e.clientX - root.getBoundingClientRect().left, g));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        show(i);
                        contentRefs.current[i]
                          ?.querySelector<HTMLElement>("a,button")
                          ?.focus();
                      }
                    }}
                  >
                    {item.label}
                  </button>
                ) : (
                  <button
                    ref={(el) => {
                      triggerRefs.current[i] = el;
                    }}
                    type="button"
                    role={item.href ? "link" : undefined}
                    onClick={(e) => {
                      if (item.href && item.href !== "#") {
                        e.stopPropagation();
                        if (typeof window !== "undefined") window.location.href = item.href;
                      }
                    }}
                    className={cls}
                    onPointerEnter={scheduleClose}
                  >
                    {item.label}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Single morphing panel */}
      <motion.div
        className="absolute left-0 top-full z-50"
        style={{
          paddingTop: GAP, // hover bridge so the cursor never leaves the menu
          transformOrigin: `${anchor.center - x}px 0px`,
          pointerEvents: open ? "auto" : "none",
        }}
        inert={!open}
        initial={false}
        animate={{ x, opacity: open ? 1 : 0, scale: open || reduce ? 1 : 0.97 }}
        transition={{
          x: morphT,
          opacity: { duration: open ? 0.18 : 0.12, ease: EASE_OUT },
          scale: { duration: open ? 0.18 : 0.12, ease: EASE_OUT },
        }}
      >
        <motion.div
          className="mc-popup relative box-content overflow-hidden"
          initial={false}
          animate={{ width: panelW, height: rawSize.h }}
          transition={{ width: morphT, height: morphT }}
        >
          {items.map((item, i) => {
            if (!item.content) return null;
            const active = index === i;
            const dir = i < index ? -16 : 16;
            return (
              <motion.div
                key={item.id}
                id={`${uid}-${i}`}
                ref={(el) => {
                  contentRefs.current[i] = el;
                }}
                data-index={i}
                className="absolute left-0 top-0 w-max"


                inert={!(open && active)}
                style={{ pointerEvents: active ? "auto" : "none" }}
                initial={false}
                animate={{
                  opacity: active ? 1 : 0,
                  x: active || reduce ? 0 : dir,
                }}
                transition={fadeT}
              >
                {item.content}
              </motion.div>
            );
          })}
        </motion.div>
      </motion.div>

      {/* Arrow follows the cursor along the trigger bar: a stepped pixel
          notch in the popup's colours; its last row replaces the popup's
          outline so the notch and the body read as one surface. */}
      <motion.svg
        aria-hidden
        viewBox="0 0 9 4"
        shapeRendering="crispEdges"
        className="pointer-events-none absolute left-0 z-[60] block"
        style={{
          width: ARROW,
          height: 8,
          x: arrowX,
          top: `calc(100% + ${GAP - 8}px)`,
        }}
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: open ? 0.18 : 0.12, ease: EASE_OUT }}
      >
        <path fill="#120c10" d="M4 0h1v1H4zM3 1h1v1H3zm2 0h1v1H5zM2 2h1v1H2zm4 0h1v1H6zM0 3h2v1H0zm7 0h2v1H7z" />
        <path fill="#2a1d24" d="M4 1h1v1H4zM3 2h3v1H3zM2 3h5v1H2z" />
      </motion.svg>
    </div>
  );
}

export default MorphingMegaMenu;
