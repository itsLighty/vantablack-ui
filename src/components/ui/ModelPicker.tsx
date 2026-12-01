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
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useDragControls,
  useReducedMotion,
} from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  ModelPicker — choose an AI model.                                          */
/*                                                                             */
/*  • Phones: a bottom sheet (drag the handle to dismiss, safe-area aware)     */
/*  • Desktop: a popover that flips up/down and stays inside the viewport      */
/*  • Search (auto when there are many), provider groups, tags, speed and      */
/*    intelligence dots, "locked" models with a reason                         */
/*  • A highlight that glides between rows as you arrow or hover               */
/*  • Full keyboard: ↑ ↓ Home End Enter Esc · type to filter · focus returns   */
/*                                                                             */
/*  One file · deps: react 19, react-dom, framer-motion, tailwindcss.          */
/*  Light + dark · 16px inputs on phones (no iOS zoom) · reduced-motion aware. */
/* -------------------------------------------------------------------------- */

/* ========================================================================== */
/*  Types                                                                     */
/* ========================================================================== */

export interface AIModel {
  id: string;
  name: string;
  /** Used for grouping and the colored mark, e.g. "Nova" */
  provider?: string;
  description?: string;
  /** Small pills, e.g. ["Fast", "Vision", "New"]. The first two are shown */
  tags?: string[];
  /** e.g. "200K context" */
  context?: string;
  /** 1–5, shown as dots */
  speed?: 1 | 2 | 3 | 4 | 5;
  /** 1–5, shown as dots */
  intelligence?: 1 | 2 | 3 | 4 | 5;
  disabled?: boolean;
  /** Shown on a locked model, e.g. "Pro" or "Upgrade" */
  disabledReason?: string;
  /** Replaces the colored provider mark */
  icon?: ReactNode;
}

export interface ModelPickerProps {
  models: AIModel[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string, model: AIModel) => void;
  /** pill: compact chip (for a chat composer) · field: full-width, like a select */
  variant?: "pill" | "field";
  /** Small label above the field variant and the title of the sheet / popover */
  label?: string;
  placeholder?: string;
  /** "auto" shows search when there are more than 6 models */
  searchable?: boolean | "auto";
  /** Shown at the bottom of the list, e.g. a "Compare models" link */
  footer?: ReactNode;
  disabled?: boolean;
  className?: string;
}

/* ========================================================================== */
/*  Helpers                                                                   */
/* ========================================================================== */

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

// neutral Ore greys: one accent per view, so provider marks stay monochrome
const MARKS = ["#392a32", "#4d3b45", "#6e5c66"];
const markColor = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return MARKS[h % MARKS.length];
};


type ModelBrand = "claude" | "gemini" | "openai";

/** Hand-drawn 7x7 brand marks for the 16px Ore icon slot (2px per art pixel). */
const MODEL_BRAND_BITMAPS: Record<ModelBrand, string[]> = {
  claude: ["X..X..X", ".X.X.X.", "..XXX..", "XXXXXXX", "..XXX..", ".X.X.X.", "X..X..X"],
  gemini: ["...X...", "...X...", "..XXX..", "XXXXXXX", "..XXX..", "...X...", "...X..."],
  openai: [".XXXXX.", "X..X..X", "X.XXX.X", "XXX.XXX", "X.XXX.X", "X..X..X", ".XXXXX."],
};

function ModelBrandGlyph({ brand }: { brand: ModelBrand }) {
  const rows = MODEL_BRAND_BITMAPS[brand];
  return (
    <svg viewBox="0 0 7 7" width={14} height={14} fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
      {rows.flatMap((r, y) => Array.from(r).map((c, x) => (c === "X" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null)))}
    </svg>
  );
}

function useMedia(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

// Pixel icons (pixelarticons, MIT): filled 24-unit art, 2px per art pixel.
function Ico({ d, className = "size-6", sw = 0 }: { d: string; className?: string; sw?: number }) {
  void sw;
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" shapeRendering="crispEdges" aria-hidden>
      <path d={d} />
    </svg>
  );
}
const P = {
  chevron: "M13 16h-2v-2h2v2Zm-2-2H9v-2h2v2Zm4 0h-2v-2h2v2Zm-6-2H7v-2h2v2Zm8 0h-2v-2h2v2ZM7 10H5V8h2v2Zm12 0h-2V8h2v2Z",
  chevronUp: "M13 8h-2v2h2V8Zm-2 2H9v2h2v-2Zm4 0h-2v2h2v-2Zm-6 2H7v2h2v-2Zm8 0h-2v2h2v-2ZM7 14H5v2h2v-2Zm12 0h-2v2h2v-2Z",
  check: "M10 18H8v-2h2v2Zm-2-2H6v-2h2v2Zm4-2v2h-2v-2h2Zm-6 0H4v-2h2v2Zm8 0h-2v-2h2v2Zm2-2h-2v-2h2v2Zm2-2h-2V8h2v2Zm2-2h-2V6h2v2Z",
  search: "M22 22h-2v-2h2v2Zm-2-2h-2v-2h2v2Zm-6-2H6v-2h8v2Zm4 0h-2v-2h2v2ZM6 16H4v-2h2v2Zm10 0h-2v-2h2v2ZM4 14H2V6h2v8Zm14 0h-2V6h2v8ZM6 6H4V4h2v2Zm10 0h-2V4h2v2Zm-2-2H6V2h8v2Z",
  x: "M7 19H5V17H7V19ZM19 19H17V17H19V19ZM9 15V17H7V15H9ZM17 17H15V15H17V17ZM11 15H9V13H11V15ZM15 15H13V13H15V15ZM13 13H11V11H13V13ZM11 11H9V9H11V11ZM15 11H13V9H15V11ZM9 9H7V7H9V9ZM17 9H15V7H17V9ZM7 7H5V5H7V7ZM19 7H17V5H19V7Z",
  lock: "M5 8h14v2H5zm0 12h14v2H5zM3 10h2v10H3zm16 0h2v10h-2zM7 4h2v4H7zm2-2h6v2H9zm6 2h2v4h-2z",
};
// 16px Ore icon-slot glyphs on an 8x8 / 7x7 art grid (2px per art pixel)
const LOCK8 = "M2 0h4v1H2zM1 1h1v2H1zM6 1h1v2H6zM0 3h8v1H0zM0 4h1v3H0zM7 4h1v3H7zM3 5h2v1H3zM0 7h8v1H0z";
const CHECK7 = "M6 1h1v1H6zM5 2h1v1H5zM4 3h1v1H4zM3 4h1v1H3zM2 5h1v1H2zM1 4h1v1H1zM0 3h1v1H0z";

function Mark({ model, size = 16 }: { model: AIModel; size?: number }) {
  const c = markColor(model.provider ?? model.name);
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center overflow-hidden text-base font-normal text-current"
      style={{
        width: size,
        height: size,
        // flat provider colour (no gradient / sheen)
        background: model.icon ? "transparent" : c,
      }}
    >
      {model.icon ?? <span className="text-mc-50">{(model.provider ?? model.name).slice(0, 1).toUpperCase()}</span>}
    </span>
  );
}

function RatingBlocks({ value, label }: { value: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-[2px]" role="img" aria-label={`${label} ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={cx("h-2 w-1", i <= value ? "bg-mc-50" : "bg-mc-800")} />
      ))}
    </span>
  );
}

/* ========================================================================== */
/*  Panel (shared by the popover and the sheet)                               */
/* ========================================================================== */

interface PanelProps {
  uid: string;
  title: string;
  groups: { name: string | null; items: AIModel[] }[];
  total: number;
  selectedId?: string;
  activeId: string | null;
  searchable: boolean;
  query: string;
  setQuery: (q: string) => void;
  setActive: (id: string) => void;
  onPick: (m: AIModel) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  footer?: ReactNode;
  listRef: React.RefObject<HTMLDivElement | null>;
  searchRef: React.RefObject<HTMLInputElement | null>;
}

function Panel(p: PanelProps) {
  const reduce = useReducedMotion();
  const listId = `${p.uid}-list`;

  return (
    <div onKeyDown={p.onKeyDown} className="flex min-h-0 flex-1 flex-col">
      {p.searchable && (
        <div className="p-[10px]">
          <label className="mc-field relative flex h-[46px] items-center pt-[4px]">
            <Ico d={P.search} className="pointer-events-none absolute left-3 size-6 text-mc-300" />
            <input
              ref={p.searchRef}
              role="combobox"
              aria-expanded
              aria-controls={listId}
              aria-activedescendant={p.activeId ? `${p.uid}-opt-${p.activeId}` : undefined}
              aria-autocomplete="list"
              aria-label="Search models"
              value={p.query}
              onChange={(e) => p.setQuery(e.target.value)}
              placeholder="Search models"
              enterKeyHint="go"
              autoComplete="off"
              spellCheck={false}
              className="h-full w-full bg-transparent pl-12 pr-12 text-base leading-5 text-mc-50 outline-none placeholder:text-mc-300"
            />
            {p.query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  p.setQuery("");
                  p.searchRef.current?.focus();
                }}
                className="mc-cross-button absolute right-2 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50"
              >
              </button>
            )}
          </label>
        </div>
      )}

      <LayoutGroup id={p.uid}>
        <motion.div
          layoutScroll
          ref={p.listRef}
          id={listId}
          role="listbox"
          aria-label={p.title}
          tabIndex={p.searchable ? -1 : 0}
          aria-activedescendant={!p.searchable && p.activeId ? `${p.uid}-opt-${p.activeId}` : undefined}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none"
        >
          {p.total === 0 ? (
            <p className="px-4 py-10 text-center text-base text-mc-300">
              No models match “{p.query}”.
            </p>
          ) : (
            p.groups.map((g, gi) => (
              <div key={g.name ?? gi} role="group" aria-label={g.name ?? undefined} className="flex flex-col">
                {g.name && <p className="px-[14px] pb-2 pt-3 text-base font-normal text-mc-300">{g.name}</p>}
                {g.items.map((m) => {
                  const selected = m.id === p.selectedId;
                  const active = m.id === p.activeId && !m.disabled;
                  const tags = (m.tags ?? []).slice(0, 2);
                  return (
                    <div
                      key={m.id}
                      id={`${p.uid}-opt-${m.id}`}
                      role="option"
                      aria-selected={selected}
                      aria-disabled={m.disabled || undefined}
                      onPointerEnter={(e) => e.pointerType === "mouse" && !m.disabled && p.setActive(m.id)}
                      onClick={() => p.onPick(m)}
                      className={cx(
                        // OreMenuButton rows, joined by the automatic 1-unit overlap;
                        // content: 16px icon slot, 12px gap, 8px/10px inside the frame.
                        "mc-menu-row relative flex min-h-[52px] items-center gap-[12px] px-[14px] py-[12px] [-webkit-tap-highlight-color:transparent]",
                        m.disabled ? "cursor-not-allowed" : "cursor-pointer",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="mp-highlight"
                          aria-hidden
                          className="absolute inset-0 bg-[#2a1d24] shadow-[inset_0_0_0_2px_#2a1d24,inset_0_0_0_4px_#aba092]"
                          transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.3, bounce: 0.08 }}
                        />
                      )}
                      {/* icon centred on the first line (30px when it holds Ore tags) */}
                      <span className={cx("relative grid size-4 shrink-0 place-items-center self-start text-mc-50", tags.length ? "mt-[7px]" : "mt-[2px]")}>
                        <Mark model={m} size={16} />
                      </span>

                      <span className="relative min-w-0 flex-1">
                        <span className={cx("flex flex-wrap items-center gap-x-2 gap-y-1", tags.length > 0 && "min-h-[30px]")}>
                          <span className="text-base font-normal text-mc-50">{m.name}</span>
                          {tags.map((t) => (
                            <span key={t} className="mc-tag text-base">
                              {t}
                            </span>
                          ))}
                        </span>
                        {(m.context || m.speed || m.intelligence) && (
                          <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-base text-mc-300">
                            {m.description && <span>{m.description}</span>}
                            {m.context && <span>{m.context}</span>}
                            {m.speed && (
                              <span className="inline-flex items-center gap-1">
                                Speed <RatingBlocks value={m.speed} label="Speed" />
                              </span>
                            )}
                            {m.intelligence && (
                              <span className="inline-flex items-center gap-1">
                                Intelligence <RatingBlocks value={m.intelligence} label="Intelligence" />
                              </span>
                            )}
                          </span>
                        )}
                        {m.description && !m.context && !m.speed && !m.intelligence && (
                          <span className="mt-1 block text-base text-mc-300">{m.description}</span>
                        )}
                      </span>

                      <span className={cx("relative flex shrink-0 items-center", !m.disabled && "h-5")}>
                        {m.disabled ? (
                          <span className="mc-tag mc-tag-dark text-base">
                            <svg viewBox="0 0 8 8" className="size-4" fill="currentColor" shapeRendering="crispEdges" aria-hidden>
                              <path d={LOCK8} />
                            </svg>
                            {m.disabledReason ?? "Locked"}
                          </span>
                        ) : (
                          <svg viewBox="0 0 7 7" width={14} height={14} className="text-mc-gold" fill="currentColor" shapeRendering="crispEdges" aria-hidden>
                            <motion.path
                              d={CHECK7}
                              initial={false}
                              animate={{ opacity: selected ? 1 : 0 }}
                              transition={{ duration: reduce ? 0 : 0.25, ease: EASE_OUT }}
                            />
                          </svg>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </motion.div>
      </LayoutGroup>

      {p.footer && <div className="mc-popup-actions px-[12px] py-[12px] text-base text-mc-50">{p.footer}</div>}
    </div>
  );
}

/* ========================================================================== */
/*  ModelPicker                                                               */
/* ========================================================================== */

export function ModelPicker({
  models,
  value,
  defaultValue,
  onChange,
  variant = "pill",
  label = "Model",
  placeholder = "Choose a model",
  searchable = "auto",
  footer,
  disabled = false,
  className = "",
}: ModelPickerProps) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const desktop = useMedia("(min-width: 640px)");
  const drag = useDragControls();

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const typed = useRef({ s: "", t: undefined as ReturnType<typeof setTimeout> | undefined });

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [inner, setInner] = useState(defaultValue ?? models.find((m) => !m.disabled)?.id);
  const selectedId = value ?? inner;
  const selected = models.find((m) => m.id === selectedId);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const [pos, setPos] = useState<{ left: number; width: number; maxH: number; top?: number; bottom?: number; ox: number; up: boolean } | null>(null);
  const [announce, setAnnounce] = useState("");

  const showSearch = searchable === "auto" ? models.length > 6 : searchable;

  /* ------------------------------ filter + group ------------------------------ */
  const { groups, flat } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? models.filter((m) => [m.name, m.provider, m.description, m.id, ...(m.tags ?? [])].some((s) => s?.toLowerCase().includes(q)))
      : models;
    const order: string[] = [];
    const map = new Map<string, AIModel[]>();
    for (const m of list) {
      const k = m.provider ?? "";
      if (!map.has(k)) {
        map.set(k, []);
        order.push(k);
      }
      map.get(k)!.push(m);
    }
    const hasProviders = order.some((k) => k);
    const groups = order.map((k) => ({ name: hasProviders ? k || "Other" : null, items: map.get(k)! }));
    return { groups, flat: groups.flatMap((g) => g.items) };
  }, [models, query]);

  /* --------------------------------- open / close --------------------------------- */
  const openPicker = () => {
    if (disabled) return;
    setQuery("");
    setActive(selected && !selected.disabled ? selected.id : models.find((m) => !m.disabled)?.id ?? null);
    setOpen(true);
  };
  const close = useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
  }, []);
  const pick = (m: AIModel) => {
    if (m.disabled) return;
    if (value === undefined) setInner(m.id);
    onChange?.(m.id, m);
    setAnnounce(`${m.name} selected`);
    close();
  };

  // when the filter changes, jump to the first match
  useEffect(() => {
    if (!open) return;
    if (!flat.some((m) => m.id === active && !m.disabled)) setActive(flat.find((m) => !m.disabled)?.id ?? null);
    if (query) setAnnounce(`${flat.length} ${flat.length === 1 ? "model" : "models"}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flat, open]);

  // keep the active row in view while arrowing
  useEffect(() => {
    if (!open || !active) return;
    document.getElementById(`${uid}-opt-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, open, uid]);

  // focus the search box (or the list) when it opens
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => (showSearch ? searchRef.current : listRef.current)?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, [open, showSearch, desktop]);

  /* --------------------------------- popover position --------------------------------- */
  useLayoutEffect(() => {
    if (!open || !desktop) return;
    const place = () => {
      const t = triggerRef.current?.getBoundingClientRect();
      if (!t) return;
      const vw = window.innerWidth, vh = window.innerHeight;
      const width = Math.min(440, vw - 16);
      const left = Math.max(8, Math.min(t.left, vw - 8 - width));
      const below = vh - t.bottom - 16;
      const above = t.top - 16;
      const want = 440;
      const up = below < Math.min(want, 300) && above > below;
      setPos({
        left,
        width,
        up,
        maxH: Math.max(220, Math.min(want, up ? above : below)),
        top: up ? undefined : t.bottom + 8,
        bottom: up ? vh - t.top + 8 : undefined,
        ox: clamp(t.left + t.width / 2 - left, 16, width - 16),
      });
    };
    place();
    let raf = 0;
    const onMove = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(place);
    };
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
    };
  }, [open, desktop]);

  /* ---------------------------- outside click, scroll lock ---------------------------- */
  useEffect(() => {
    if (!open || !desktop) return;
    const down = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!popRef.current?.contains(t) && !triggerRef.current?.contains(t)) close(false);
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open, desktop, close]);

  useEffect(() => {
    if (!open || desktop) return;
    const b = document.body;
    const prev = { o: b.style.overflow, p: b.style.paddingRight };
    const gap = window.innerWidth - document.documentElement.clientWidth;
    b.style.overflow = "hidden";
    if (gap > 0) b.style.paddingRight = `${gap}px`;
    return () => {
      b.style.overflow = prev.o;
      b.style.paddingRight = prev.p;
    };
  }, [open, desktop]);
  useEffect(() => () => clearTimeout(typed.current.t), []);

  /* --------------------------------- keyboard --------------------------------- */
  const move = (dir: 1 | -1 | "home" | "end") => {
    const enabled = flat.filter((m) => !m.disabled);
    if (!enabled.length) return;
    const i = enabled.findIndex((m) => m.id === active);
    const next = dir === "home" ? 0 : dir === "end" ? enabled.length - 1 : (i + dir + enabled.length) % enabled.length;
    setActive(enabled[next].id);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    switch (e.key) {
      case "ArrowDown":
        move(1);
        break;
      case "ArrowUp":
        move(-1);
        break;
      case "Home":
        if (showSearch && (e.target as HTMLElement).tagName === "INPUT") return; // let the caret move
        move("home");
        break;
      case "End":
        if (showSearch && (e.target as HTMLElement).tagName === "INPUT") return;
        move("end");
        break;
      case "Enter": {
        const m = flat.find((x) => x.id === active);
        if (m) pick(m);
        break;
      }
      case "Escape":
        close();
        break;
      case "Tab": {
        // keep focus inside while open
        const nodes = Array.from(popRef.current?.querySelectorAll<HTMLElement>("input,button,[href],[tabindex]:not([tabindex='-1'])") ?? []);
        if (!nodes.length) return e.preventDefault();
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) last.focus();
        else if (!e.shiftKey && document.activeElement === last) first.focus();
        else return;
        break;
      }
      default:
        if (!showSearch && e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
          clearTimeout(typed.current.t);
          typed.current.s += e.key.toLowerCase();
          typed.current.t = setTimeout(() => (typed.current.s = ""), 600);
          const hit = flat.find((m) => !m.disabled && m.name.toLowerCase().startsWith(typed.current.s));
          if (hit) setActive(hit.id);
        }
        return;
    }
    e.preventDefault();
  };
  const onTriggerKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      openPicker();
    }
  };

  /* ---------------------------------- trigger ---------------------------------- */
  const trigger = (
    <button
      ref={triggerRef}
      type="button"
      disabled={disabled}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? `${uid}-pop` : undefined}
      aria-label={`${label}: ${selected?.name ?? placeholder}. Change`}
      onClick={() => (open ? close(false) : openPicker())}
      onKeyDown={onTriggerKey}
      className={cx(
        // Ore dropdown trigger: General (light stone) button + chevron.
        "mc-button mc-button-general group relative inline-flex h-[52px] items-center gap-2 text-base leading-5 font-normal whitespace-nowrap [-webkit-tap-highlight-color:transparent]",
        variant === "pill" ? "px-[16px]" : "w-full px-[16px] text-left",
        open && "mc-button-highlighted",
      )}
    >
      {selected ? <Mark model={selected} size={16} /> : <span className="size-4 bg-mc-400" aria-hidden />}
      <span className={cx("relative min-w-0 overflow-hidden", variant === "field" && "flex-1")}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={selected?.id ?? "none"}
            className={cx("block truncate", !selected && "text-mc-600")}
            initial={{ opacity: 0, y: reduce ? 0 : 8, filter: reduce ? "blur(0px)" : "blur(0px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: reduce ? 0 : -8, filter: reduce ? "blur(0px)" : "blur(0px)" }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
          >
            {selected?.name ?? placeholder}
          </motion.span>
        </AnimatePresence>
      </span>
      {/* No rotation on pixel art: swap to the up-chevron instead */}
      {open ? <ChevronUp className="size-4 shrink-0" aria-hidden /> : <ChevronDown className="size-4 shrink-0" aria-hidden />}
    </button>
  );

  const panelProps: PanelProps = {
    uid,
    title: label,
    groups,
    total: flat.length,
    selectedId,
    activeId: active,
    searchable: showSearch,
    query,
    setQuery,
    setActive,
    onPick: pick,
    onKeyDown,
    footer,
    listRef,
    searchRef,
  };

  return (
    <div className={cx(variant === "field" ? "w-full" : "inline-block", className)}>
      {variant === "field" && <p className="mb-2 text-base font-normal text-mc-50">{label}</p>}
      {trigger}

      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && desktop && pos && (
              <motion.div
                key="popover"
                ref={popRef}
                id={`${uid}-pop`}
                role="dialog"
                aria-label={`Choose ${label.toLowerCase()}`}
                className="mc-popup-frame fixed z-[100] flex flex-col overflow-hidden"
                style={{
                  left: pos.left,
                  width: pos.width,
                  maxHeight: pos.maxH,
                  top: pos.top,
                  bottom: pos.bottom,
                  transformOrigin: `${pos.ox}px ${pos.up ? "100%" : "0%"}`,
                }}
                // whole-pixel slide + fade; no fractional scale on the sprite
                initial={{ opacity: 0, scale: 1, y: reduce ? 0 : pos.up ? 6 : -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1, transition: { duration: 0.12 } }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
              >
                <div className="mc-popup-header flex min-h-[47px] shrink-0 items-center gap-[8px] px-[14px] py-[6px]">
                  <p className="min-w-0 flex-[1_0_0] break-words text-center text-base font-normal text-mc-50">{label}</p>
                  <span className="inline-flex shrink-0 items-center gap-[8px]">
                    <button
                      type="button"
                      aria-label="Close"
                      onClick={() => close()}
                      className="mc-cross-button focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50"
                    />
                  </span>
                </div>
                <div className="flex min-h-0 flex-1 flex-col">
                  <Panel {...panelProps} />
                </div>
              </motion.div>
            )}

            {open && !desktop && (
              <motion.div
                key="sheet"
                className="fixed inset-0 z-[100]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.2, ease: EASE_OUT }}
              >
                <div className="absolute inset-0 bg-mc-950/50" onClick={() => close()} aria-hidden />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center">
                  <motion.div
                    ref={popRef}
                    id={`${uid}-pop`}
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Choose ${label.toLowerCase()}`}
                    className="mc-popup-frame pointer-events-auto flex max-h-[84dvh] w-full flex-col overflow-hidden"
                    style={{ paddingBottom: "max(8px, env(safe-area-inset-bottom))" }}
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.45, bounce: 0.08 }}
                    drag="y"
                    dragListener={false}
                    dragControls={drag}
                    dragConstraints={{ top: 0, bottom: 0 }}
                    dragElastic={{ top: 0, bottom: 0.6 }}
                    onDragEnd={(_, info) => {
                      if (info.offset.y > 110 || info.velocity.y > 600) close();
                    }}
                  >
                    <div className="mc-popup-header touch-none px-[14px] pb-[6px] pt-2" onPointerDown={(e) => drag.start(e)}>
                      <span className="mx-auto mb-2 block h-1 w-10 bg-mc-300" aria-hidden />
                      <div className="flex min-h-9 items-center gap-[8px]">
                        <p className="min-w-0 flex-[1_0_0] break-words text-center text-base font-normal text-mc-50">{label}</p>
                        <span className="inline-flex shrink-0 items-center gap-[8px]">
                          <button
                            type="button"
                            aria-label="Close"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={() => close()}
                            className="mc-cross-button focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50"
                          />
                        </span>
                      </div>
                    </div>
                    <div className="flex min-h-0 flex-1 flex-col">
                      <Panel {...panelProps} />
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}

export default ModelPicker;

/* ========================================================================== */
/*  Demo                                                                      */
/* ========================================================================== */

export const DEMO_MODELS: AIModel[] = [
  { id: "claude", name: "Claude", description: "High intelligence · balanced speed", speed: 3, intelligence: 5, icon: <ModelBrandGlyph brand="claude" /> },
  { id: "claude-haiku", name: "Claude Haiku", description: "Lower intelligence · faster", speed: 5, intelligence: 2, icon: <ModelBrandGlyph brand="claude" /> },
  { id: "gemini-pro", name: "Gemini Pro", description: "High intelligence · balanced speed", speed: 4, intelligence: 5, icon: <ModelBrandGlyph brand="gemini" /> },
  { id: "gemini-flash", name: "Gemini Flash", description: "Lower intelligence · faster", speed: 5, intelligence: 3, icon: <ModelBrandGlyph brand="gemini" /> },
  { id: "gpt", name: "GPT", description: "High intelligence · balanced speed", speed: 3, intelligence: 5, icon: <ModelBrandGlyph brand="openai" /> },
  { id: "gpt-mini", name: "GPT Mini", description: "Lower intelligence · faster", speed: 5, intelligence: 2, icon: <ModelBrandGlyph brand="openai" /> },
];

export function ModelPickerDemo() {
  const [id, setId] = useState("claude");
  return (
    <div className="flex justify-center px-4 py-8">
      <ModelPicker models={DEMO_MODELS} value={id} onChange={setId} />
    </div>
  );
}
