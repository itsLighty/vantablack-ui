"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Cpu, Database, Layers, RotateCcw, Shield, Trash2 } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  ParticleDelete — items dissolve into dust, the list closes the gap.        */
/*  One file. Deps: react 19, framer-motion, tailwindcss, lucide-react.        */
/*                                                                             */
/*  Exports: ParticleDelete · ParticleDeleteContainer · particleDelete()       */
/*           useParticleDelete() · restoreParticleDelete()                     */
/* -------------------------------------------------------------------------- */

/* ========================================================================== */
/*  1. Particle engine (framework-free)                                       */
/* ========================================================================== */

export type ParticleDeleteOptions = {
  /** Dissolve duration in ms (default 1100) */
  duration?: number;
  /** Particles per 1,000 px² of the element (default 14) */
  density?: number;
  /** Hard cap on particles (default 1400, lower on touch / low-power devices) */
  maxParticles?: number;
  /** Which way the dissolve sweeps and the dust drifts (default "right") */
  direction?: "right" | "left" | "up" | "down";
  /** Override the colors. Defaults to light/dark compatible neutral greys */
  colors?: string[];
};

// Minecraft GUI greys, like the block-break particles of a stone block.
const DEFAULT_PARTICLE_COLORS = ["#aba092", "#6e5c66", "#dcd1bc", "#4d3b45", "#ebe3cb"];

// Particles and the erosion edge snap to the GUI pixel grid (1 GUI px = 2 CSS px).
const GP = 2;
const snap = (v: number) => Math.round(v / GP) * GP;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function restoreParticleDelete(el: HTMLElement) {
  el.style.maskImage = "";
  el.style.webkitMaskImage = "";
  el.style.filter = "";
  el.style.opacity = "";
  el.style.willChange = "";
}

export function particleDelete(el: HTMLElement, options: ParticleDeleteOptions = {}): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();

  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const lowPower = (navigator.hardwareConcurrency ?? 8) <= 4;
  const {
    duration = 1100,
    density = 14,
    maxParticles = coarse || lowPower ? 700 : 1400,
    direction = "right",
    colors,
  } = options;

  // Reduced motion: a quick fade instead of dust
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return el
      .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" })
      .finished.then(() => {
        el.style.opacity = "0";
      });
  }

  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return Promise.resolve();

  /* --- palette --- */
  const palette = (colors?.length ? colors : DEFAULT_PARTICLE_COLORS).map((c) => ({
    c,
    w: 1,
  }));
  const total = palette.reduce((s, p) => s + p.w, 0);
  const pick = () => {
    let r = Math.random() * total;
    for (let i = 0; i < palette.length; i++) {
      r -= palette[i].w;
      if (r <= 0) return i;
    }
    return palette.length - 1;
  };

  /* --- canvas overlay (document-anchored so it survives scrolling) --- */
  const pad = Math.round(Math.min(140, Math.max(60, Math.max(rect.width, rect.height) * 0.35)));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cw = rect.width + pad * 2;
  const ch = rect.height + pad * 2;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(cw * dpr);
  canvas.height = Math.round(ch * dpr);
  Object.assign(canvas.style, {
    position: "absolute",
    left: `${Math.round(rect.left + window.scrollX - pad)}px`,
    top: `${Math.round(rect.top + window.scrollY - pad)}px`,
    width: `${cw}px`,
    height: `${ch}px`,
    pointerEvents: "none",
    zIndex: "2147483000",
  });
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve();
  ctx.scale(dpr, dpr);
  ctx.imageSmoothingEnabled = false;
  ctx.translate(pad, pad);
  document.body.appendChild(canvas);

  /* --- geometry --- */
  const horizontal = direction === "right" || direction === "left";
  const sgn = direction === "right" || direction === "down" ? 1 : -1;
  const L = horizontal ? rect.width : rect.height; // length along the sweep
  const C = horizontal ? rect.height : rect.width; // cross length
  const angle = { right: 90, left: 270, down: 180, up: 0 }[direction];
  const SOFT = 14; // soft edge of the mask, in %

  type Particle = {
    t0: number; x: number; y: number; vx: number; vy: number;
    life: number; age: number; size: number; ph: number; a0: number; ci: number;
  };

  const count = Math.round(Math.min(maxParticles, Math.max(80, (rect.width * rect.height * density) / 1000)));
  const queue: Particle[] = Array.from({ length: count }, () => {
    const u = Math.random(); // where along the sweep this speck lives
    const f = (u * 100 + SOFT) / (100 + SOFT); // mask progress when it becomes see-through
    const t0 = (Math.acos(1 - 2 * f) / Math.PI) * duration; // inverse of the sine ease
    const a = u * L + (Math.random() - 0.5) * 3;
    const c = Math.random() * C;
    const along = sgn * (24 + Math.random() ** 2 * 210);
    const cross = horizontal ? -(10 + Math.random() * 80) + (Math.random() - 0.5) * 40 : (Math.random() - 0.5) * 100;
    const big = Math.random() < 0.06;
    return {
      t0,
      x: horizontal ? (sgn === 1 ? a : L - a) : c,
      y: horizontal ? c : sgn === 1 ? a : L - a,
      vx: horizontal ? along : cross,
      vy: horizontal ? cross : along,
      life: 520 + Math.random() * 620,
      age: 0,
      size: big ? 3 * GP : Math.random() < 0.35 ? 2 * GP : GP,
      ph: Math.random() * Math.PI * 2,
      a0: 0.55 + Math.random() * 0.45,
      ci: pick(),
    };
  }).sort((p, q) => p.t0 - q.t0);

  const active: Particle[][] = palette.map(() => []);
  let next = 0;
  let live = 0;

  el.style.willChange = "mask-image";

  return new Promise<void>((resolve) => {
    const start = performance.now();
    let last = start;
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      canvas.remove();
      el.style.willChange = "";
      resolve();
    };

    const frame = (now: number) => {
      if (done) return;
      const t = now - start;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const sec = t / 1000;

      // 1) the element itself erodes along the sweep
      const p = clamp01(t / duration);
      const f = 0.5 * (1 - Math.cos(Math.PI * p));
      const pos = f * (100 + SOFT);
      // Hard, pixel-snapped erosion edge (no feathering, no blur).
      const edge = snap(((pos - SOFT) / 100) * L);
      const mask = `linear-gradient(${angle}deg, transparent ${edge}px, #000 ${edge}px)`;
      el.style.maskImage = mask;
      el.style.webkitMaskImage = mask;

      // 2) release specks as the edge passes them
      while (next < queue.length && queue[next].t0 <= t) {
        const q = queue[next++];
        active[q.ci].push(q);
        live++;
      }

      // 3) simulate + draw
      ctx.clearRect(-pad, -pad, cw, ch);
      for (let ci = 0; ci < active.length; ci++) {
        const bucket = active[ci];
        if (!bucket.length) continue;
        ctx.fillStyle = palette[ci].c;
        for (let i = bucket.length - 1; i >= 0; i--) {
          const q = bucket[i];
          q.age += dt * 1000;
          if (q.age >= q.life) {
            bucket[i] = bucket[bucket.length - 1];
            bucket.pop();
            live--;
            continue;
          }
          // gentle curl noise gives the dust an organic drift
          q.vx += Math.sin(q.y * 0.021 + sec * 3.1 + q.ph) * 70 * dt;
          q.vy += (Math.cos(q.x * 0.019 + sec * 2.4 + q.ph) * 70 - 20) * dt;
          const damp = 1 - 0.6 * dt;
          q.vx *= damp;
          q.vy *= damp;
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          const k = q.age / q.life;
          // Shrinks in whole GUI pixels, drawn as a square texel on the grid.
          const s = Math.max(GP, snap(q.size * (1 - 0.5 * k)));
          ctx.globalAlpha = k > 0.75 ? 0.5 * q.a0 : q.a0;
          ctx.fillRect(snap(q.x - s / 2), snap(q.y - s / 2), s, s);
        }
      }
      ctx.globalAlpha = 1;

      if (p >= 1 && next >= queue.length && live <= 0) {
        el.style.maskImage = "linear-gradient(0deg, transparent, transparent)";
        el.style.webkitMaskImage = el.style.maskImage;
        finish();
        return;
      }
      requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
    setTimeout(finish, duration + 2600); // safety net
  });
}

export function useParticleDelete(options?: ParticleDeleteOptions) {
  const [isDeleting, setIsDeleting] = useState(false);
  const opts = useRef(options);
  opts.current = options;

  const triggerDelete = useCallback(async (el: HTMLElement, onDone?: () => void) => {
    setIsDeleting(true);
    try {
      await particleDelete(el, opts.current);
    } finally {
      setIsDeleting(false);
    }
    onDone?.();
  }, []);

  return { isDeleting, triggerDelete };
}

/* ========================================================================== */
/*  2. Reusable wrapper — attach the dissolve to anything                     */
/* ========================================================================== */

export interface ParticleDeleteContainerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Called after the dissolve finishes (the element stays hidden — unmount it here) */
  onDelete?: () => void;
  options?: ParticleDeleteOptions;
  children:
    | React.ReactNode
    | ((args: { isDeleting: boolean; handleDelete: () => void }) => React.ReactNode);
}

export const ParticleDeleteContainer = React.forwardRef<HTMLDivElement, ParticleDeleteContainerProps>(
  ({ onDelete, options, children, className, ...props }, ref) => {
    const localRef = useRef<HTMLDivElement | null>(null);
    const { isDeleting, triggerDelete } = useParticleDelete(options);

    const setRefs = useCallback(
      (node: HTMLDivElement | null) => {
        localRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      },
      [ref],
    );

    const handleDelete = () => {
      const el = localRef.current;
      if (el) void triggerDelete(el, onDelete);
      else onDelete?.();
    };

    return (
      <div
        ref={setRefs}
        className={["relative", className].filter(Boolean).join(" ")}
        data-deleting={isDeleting}
        {...props}
      >
        {typeof children === "function" ? children({ isDeleting, handleDelete }) : children}
      </div>
    );
  },
);
ParticleDeleteContainer.displayName = "ParticleDeleteContainer";

/* ========================================================================== */
/*  3. The component                                                          */
/* ========================================================================== */

export interface ParticleDeleteItem {
  id: string;
  title: string;
  /** Shown as a tooltip (kept in the type for backwards compatibility) */
  category: string;
  description: string;
  icon: "shield" | "database" | "cpu" | "layers";
  /** Status label, shown with a live dot */
  tag: string;
  /** Shown as a tooltip */
  meta: string;
}

export interface ParticleDeleteProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  initialItems?: ParticleDeleteItem[];
  options?: ParticleDeleteOptions;
  onItemDeleted?: (item: ParticleDeleteItem) => void;
  onRestore?: () => void;
}

const DEFAULT_SAMPLE_ITEMS: ParticleDeleteItem[] = [
  {
    id: "edge-cluster-iad1",
    title: "Edge Cluster",
    category: "Infra",
    description: "12 workers · 42 ms latency",
    icon: "cpu",
    tag: "Healthy",
    meta: "iad-1 · Primary route",
  },
  {
    id: "auth-session-vault",
    title: "Session Vault",
    category: "Security",
    description: "RSA-4096 · Rotation active",
    icon: "shield",
    tag: "Active",
    meta: "Vault #01",
  },
  {
    id: "redis-cache-layer",
    title: "L2 Memory Cache",
    category: "Database",
    description: "1.2 GB · 99.8% hit ratio",
    icon: "database",
    tag: "Optimal",
    meta: "Redis v7",
  },
];

/* ---------------------------------- Icons ---------------------------------- */

const ICONS = {
  shield: Shield,
  database: Database,
  cpu: Cpu,
  layers: Layers,
  trash: Trash2,
  restore: RotateCcw,
} as const;

// Pixel-art icon (lucide-react renders as pixelarticons): 24px, 2px per art pixel.
function Icon({ name, className = "size-6" }: { name: string; className?: string }) {
  const Glyph = ICONS[name as keyof typeof ICONS] ?? Layers;
  return <Glyph className={className} aria-hidden />;
}

/* -------------------------------- Component -------------------------------- */

const SPRING = { type: "spring", duration: 0.45, bounce: 0 } as const;


export const ParticleDelete: React.FC<ParticleDeleteProps> = ({
  initialItems = DEFAULT_SAMPLE_ITEMS,
  options,
  onItemDeleted,
  onRestore,
  className = "",
  ...props
}) => {
  const reduce = useReducedMotion();

  const [removed, setRemoved] = useState<string[]>([]);
  const [deleting, setDeleting] = useState<string[]>([]);
  const [announce, setAnnounce] = useState("");

  const cardRefs = useRef(new Map<string, HTMLElement>());
  const buttonRefs = useRef(new Map<string, HTMLButtonElement>());
  const restoreRef = useRef<HTMLButtonElement>(null);
  const emptyRestoreRef = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<string | null>(null);

  const items = initialItems.filter((i) => !removed.includes(i.id));

  // Animate the card's height as rows leave / return
  const innerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const update = () => setHeight(el.offsetHeight);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Keep keyboard focus on something sensible after a row disappears
  useEffect(() => {
    const id = focusNext.current;
    if (!id) return;
    focusNext.current = null;
    (buttonRefs.current.get(id) ?? emptyRestoreRef.current ?? restoreRef.current)?.focus({ preventScroll: true });
  }, [removed]);

  const handleDelete = async (item: ParticleDeleteItem) => {
    if (deleting.includes(item.id)) return;
    const idx = items.findIndex((i) => i.id === item.id);
    const neighbour = (items[idx + 1] ?? items[idx - 1])?.id ?? null;

    setDeleting((d) => [...d, item.id]);
    const el = cardRefs.current.get(item.id);
    if (el) await particleDelete(el, options);

    focusNext.current = neighbour ?? "__none";
    setRemoved((r) => [...r, item.id]);
    setDeleting((d) => d.filter((x) => x !== item.id));
    setAnnounce(`${item.title} deleted`);
    onItemDeleted?.(item);
  };

  const handleRestore = () => {
    setRemoved([]);
    setAnnounce("All resources restored");
    onRestore?.();
  };

  return (
    <div
      role="region"
      aria-label="Resources"
      className={`mx-auto w-full max-w-lg ${className}`}
      {...props}
    >
      {/* Ore popup: #4d3b45 header strip (title + count tag) over a #2a1d24 body */}
      <div className="mc-popup-frame text-mc-50">
      <motion.div
        className="overflow-hidden"
        initial={false}
        animate={{ height: height ?? "auto" }}
        transition={reduce ? { duration: 0 } : SPRING}
      >
        <div ref={innerRef}>
          {/* Header */}
          <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] pl-[14px] pr-[14px]">
            {/* OrePopupHeader: title centred in the space left of the trailing group */}
            <h2 className="min-w-0 flex-[1_0_0] truncate text-center text-base leading-[20px] font-normal text-mc-50">Resources</h2>
            <div className="inline-flex shrink-0 items-center gap-[8px]">
              {/* Ore popup header badge: borderless #ebe3cb count, dark text */}
              <span className="mc-popup-badge relative min-w-[26px] overflow-hidden text-base tabular-nums">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={items.length}
                    initial={{ y: reduce ? 0 : 8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: reduce ? 0 : -8, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                  >
                    {items.length}
                  </motion.span>
                </AnimatePresence>
              </span>

              <AnimatePresence initial={false}>
                {removed.length > 0 && (
                  <motion.button
                    key="restore"
                    ref={restoreRef}
                    type="button"
                    onClick={handleRestore}
                    initial={{ opacity: 0, x: reduce ? 0 : 6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="mc-button inline-flex h-[44px] items-center gap-[8px] px-[10px] whitespace-nowrap text-base leading-[20px]"
                  >
                    <Icon name="restore" className="size-6 shrink-0" />
                    Restore{removed.length > 1 ? ` ${removed.length}` : ""}
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Rows */}
          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-[16px] px-[20px] py-[32px]">
              <span className="mc-slot grid size-12 place-items-center text-[#aba092]" aria-hidden>
                <Icon name="layers" className="size-6" />
              </span>
              <p className="text-base leading-[20px] text-[#dcd1bc]">Nothing left. All dissolved.</p>
              <button
                ref={emptyRestoreRef}
                type="button"
                onClick={handleRestore}
                className="mc-button mc-button-colored inline-flex h-[52px] w-[220px] max-w-full items-center justify-center gap-[8px] px-[10px] text-base leading-[20px]"
              >
                <Icon name="restore" className="size-6 shrink-0" />
                Restore resources
              </button>
            </div>
          ) : (
            <ul className="flex flex-col gap-[4px] p-[12px]">
              <AnimatePresence initial={false}>
                {items.map((item) => {
                  const busy = deleting.includes(item.id);
                  return (
                    <motion.li
                      key={item.id}
                      layout="position"
                      initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ layout: reduce ? { duration: 0 } : SPRING, duration: 0.25 }}
                    >
                      <div
                        ref={(node) => {
                          if (node) cardRefs.current.set(item.id, node);
                          else cardRefs.current.delete(item.id);
                        }}
                        title={`${item.category} · ${item.meta}`}
                        aria-busy={busy}
                        // Ore list row: #392a32 hover face (also while its delete
                        // button has keyboard focus, which wears the white ring).
                        className={`group flex min-h-[76px] items-center gap-[12px] px-[8px] py-[8px] hover:bg-[#392a32] has-[:focus-visible]:bg-[#392a32] ${
                          busy ? "pointer-events-none" : ""
                        }`}
                      >
                        <span className="mc-slot grid size-12 shrink-0 place-items-center text-mc-50">
                          <Icon name={item.icon} className="size-6" />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-base leading-[20px] font-normal text-mc-50">
                            {item.title}
                          </span>
                          <span className="block truncate text-base leading-[20px] text-[#dcd1bc]">
                            {item.description}
                          </span>
                          <span className="block truncate text-base leading-[20px] text-mc-green">{item.tag}</span>
                        </span>

                        <button
                          ref={(node) => {
                            if (node) buttonRefs.current.set(item.id, node);
                            else buttonRefs.current.delete(item.id);
                          }}
                          type="button"
                          disabled={busy}
                          onClick={() => handleDelete(item)}
                          aria-label={`Delete ${item.title}`}
                          className="mc-button mc-button-destructive grid size-11 shrink-0 place-items-center p-0 [-webkit-tap-highlight-color:transparent] focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
                        >
                          <Icon name="trash" className="size-4" />
                        </button>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </div>
      </motion.div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>
    </div>
  );
};

export default ParticleDelete;