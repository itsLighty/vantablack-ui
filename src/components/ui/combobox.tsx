"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "../../lib/utils";

/* Monochrome Ore pixel glyphs (2px art pixels): the shared Search/Check icons
   are coloured game sprites, so the menu draws its own white ones. */
const PixelGlyph = ({ rows, className }: { rows: string[]; className?: string }) => (
  <svg
    aria-hidden
    viewBox={`0 0 ${rows[0].length} ${rows.length}`}
    width={rows[0].length * 2}
    height={rows.length * 2}
    fill="currentColor"
    shapeRendering="crispEdges"
    className={className}
  >
    {rows.flatMap((r, y) => Array.from(r).map((c, x) => (c === "X" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null)))}
  </svg>
);
const SEARCH_GLYPH = [".XXXX...", "X....X..", "X....X..", "X....X..", "X....X..", ".XXXX...", ".....XX.", "......XX"];
const CHECK_GLYPH = [".......", "......X", ".....X.", "X...X..", ".X.X...", "..X....", "......."];

function useControllableState<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (value: T) => void
): [T, (next: T) => void] {
  const [internal, setInternal] = React.useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : internal;

  const onChangeRef = React.useRef(onChange);
  React.useEffect(() => {
    onChangeRef.current = onChange;
  });

  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setInternal(next);
      onChangeRef.current?.(next);
    },
    [controlled]
  );

  return [current, set];
}

type Side = "bottom" | "top";
type CloseReason = "escape" | "outside";

function usePopover({
  open,
  onClose,
  rootRef,
  height = 340,
}: {
  open: boolean;
  onClose: (reason: CloseReason) => void;
  rootRef: React.RefObject<HTMLElement | null>;
  height?: number;
}) {
  const [side, setSide] = React.useState<Side>("bottom");

  React.useLayoutEffect(() => {
    if (!open || !rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    setSide(below < height && rect.top > below ? "top" : "bottom");
  }, [open, height, rootRef]);

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) onClose("outside");
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose("escape");
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, rootRef]);

  return side;
}

const popoverMotion = (side: Side, align: "start" | "end" = "start") =>
  ({
    // no fractional scaling of the popup sprite: fade + a 2-GUI-px slide
    initial: { opacity: 0, y: side === "top" ? 4 : -4 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: side === "top" ? 4 : -4, transition: { duration: 0.1 } },
    transition: { type: "spring", stiffness: 520, damping: 38, mass: 0.7 },
    style: {
      transformOrigin: `${side === "top" ? "bottom" : "top"} ${align === "end" ? "right" : "left"}`,
    },
  }) as const;

const spring = { type: "spring", stiffness: 520, damping: 40, mass: 0.6 } as const;

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  keywords?: string[];
  disabled?: boolean;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  align?: "start" | "end";
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

const filterOptions = (options: ComboboxOption[], q: string) =>
  q
    ? options.filter((o) => [o.label, o.description, ...(o.keywords ?? [])].some((s) => s?.toLowerCase().includes(q)))
    : options;

const firstEnabled = (items: ComboboxOption[]) => items.findIndex((o) => !o.disabled);

export function Combobox({
  options,
  value,
  defaultValue = null,
  onValueChange,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText = "No results.",
  align = "start",
  disabled,
  className,
  "aria-label": ariaLabel,
}: ComboboxProps) {
  const [selected, setSelected] = useControllableState<string | null>(value, defaultValue, onValueChange);
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const listId = React.useId();

  const side = usePopover({
    open,
    rootRef,
    height: 330,
    onClose: (reason) => {
      setOpen(false);
      if (reason === "escape") triggerRef.current?.focus();
    },
  });

  const current = options.find((o) => o.value === selected);

  return (
    <div ref={rootRef} className={cn("relative w-64", className)}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel ?? placeholder}
        aria-controls={open ? listId : undefined}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(
          // Ore dropdown trigger: General (light stone) button + chevron, dark label
          "mc-button mc-button-general flex h-[52px] w-full items-center gap-2 px-4 text-base leading-5",
          open && "mc-button-highlighted"
        )}
      >
        {current?.icon && (
          <span className="grid size-4 shrink-0 place-items-center [&>svg]:size-4">
            {current.icon}
          </span>
        )}
        <span className={cn("flex-1 truncate text-left", !current && "opacity-60")}>
          {current?.label ?? placeholder}
        </span>
        {/* pixel art never rotates: the chevron swaps direction instead */}
        {open ? <ChevronUp className="size-4 shrink-0" aria-hidden /> : <ChevronDown className="size-4 shrink-0" aria-hidden />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            {...popoverMotion(side, align)}
            className={cn(
              // Ore menu popup: #120c10 frame, header strip, menu rows
              "absolute z-50 w-full min-w-[256px] overflow-hidden mc-popup-frame shadow-[4px_4px_0_0_rgb(0_0_0/0.5)]",
              side === "top" ? "bottom-full mb-2" : "top-full mt-2",
              align === "end" ? "right-0" : "left-0"
            )}
          >
            {/* Ore popup header: centred title + seamless close */}
            <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] py-[6px] text-base leading-5">
              <span className="min-w-0 flex-[1_0_0] truncate text-center">{ariaLabel ?? placeholder}</span>
              <span className="inline-flex shrink-0 items-center gap-[8px]">
                <button
                  type="button"
                  aria-label="Close"
                  className="mc-cross-button"
                  onClick={() => {
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                />
              </span>
            </div>
            <Panel
              id={listId}
              options={options}
              selected={selected}
              searchPlaceholder={searchPlaceholder}
              emptyText={emptyText}
              onSelect={(v) => {
                setSelected(v);
                setOpen(false);
                triggerRef.current?.focus();
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* mounted only while open, so its state resets every time */
function Panel({
  id,
  options,
  selected,
  searchPlaceholder,
  emptyText,
  onSelect,
}: {
  id: string;
  options: ComboboxOption[];
  selected: string | null;
  searchPlaceholder: string;
  emptyText: string;
  onSelect: (value: string) => void;
}) {
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLowerCase();
  const items = React.useMemo(() => filterOptions(options, q), [options, q]);
  const [active, setActive] = React.useState(() => {
    const i = options.findIndex((o) => o.value === selected);
    return i >= 0 ? i : firstEnabled(options);
  });
  const [box, setBox] = React.useState<{ y: number; h: number } | null>(null);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const itemRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const byKeyboard = React.useRef(false);

  React.useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  // one highlight that glides to the active row (measured, so it survives scrolling)
  React.useLayoutEffect(() => {
    const el = itemRefs.current[active];
    const scroller = scrollRef.current;
    if (!el || !scroller) {
      setBox(null);
      return;
    }
    setBox({ y: el.offsetTop, h: el.offsetHeight });
    if (byKeyboard.current) {
      byKeyboard.current = false;
      if (el.offsetTop < scroller.scrollTop) scroller.scrollTop = el.offsetTop - 4;
      else if (el.offsetTop + el.offsetHeight > scroller.scrollTop + scroller.clientHeight)
        scroller.scrollTop = el.offsetTop + el.offsetHeight - scroller.clientHeight + 4;
    }
  }, [active, items]);

  const move = (dir: 1 | -1) => {
    if (!items.length) return;
    let i = active;
    for (let n = 0; n < items.length; n++) {
      i = (i + dir + items.length) % items.length;
      if (!items[i].disabled) {
        byKeyboard.current = true;
        setActive(i);
        return;
      }
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      move(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      move(-1);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const list = e.key === "Home" ? items : [...items].reverse();
      const idx = firstEnabled(list);
      if (idx >= 0) {
        byKeyboard.current = true;
        setActive(e.key === "Home" ? idx : items.length - 1 - idx);
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      const o = items[active];
      if (o && !o.disabled) onSelect(o.value);
    }
  };

  return (
    <>
      {/* Ore searchbox */}
      <div className="p-[10px]">
        <div className="mc-field flex h-[46px] items-center gap-3 px-3">
          <PixelGlyph rows={SEARCH_GLYPH} className="shrink-0 text-[#dcd1bc]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              const v = e.target.value;
              setQuery(v);
              setActive(firstEnabled(filterOptions(options, v.trim().toLowerCase())));
            }}
            onKeyDown={onKeyDown}
            placeholder={searchPlaceholder}
            role="combobox"
            aria-expanded
            aria-controls={id}
            aria-autocomplete="list"
            aria-activedescendant={items[active] ? `${id}-${active}` : undefined}
            className="h-full w-full min-w-0 bg-transparent text-base leading-5 text-mc-50 outline-none placeholder:text-[#dcd1bc]"
          />
        </div>
      </div>

      <div ref={scrollRef} className="max-h-[320px] overflow-y-auto overscroll-contain">
        <div id={id} role="listbox" className="relative flex flex-col">
          {box && items.length > 0 && (
            <motion.div
              aria-hidden
              initial={false}
              animate={{ y: box.y, height: box.h }}
              transition={spring}
              // the active row's Ore hover face (#2a1d24 gutter + face inside the
              // #b8ad9c frame) glides between rows; white stays for focus only
              className="pointer-events-none absolute inset-x-0 top-0 z-[1] bg-[#2a1d24] shadow-[inset_0_0_0_2px_#2a1d24,inset_0_0_0_4px_#b8ad9c]"
            />
          )}

          {items.map((o, i) => (
            <div
              key={o.value}
              id={`${id}-${i}`}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              role="option"
              aria-selected={o.value === selected}
              aria-disabled={o.disabled || undefined}
              // the gliding face paints the active row; data-active stays as the
              // static fallback until the glider has measured its first row
              data-active={!box && i === active && !o.disabled ? "true" : undefined}
              onMouseMove={() => !o.disabled && active !== i && setActive(i)}
              onClick={() => !o.disabled && onSelect(o.value)}
              className={cn(
                // OreMenuButton rows, joined (1-unit overlap); content 8px/10px, min 48px
                "mc-menu-row relative flex min-h-[52px] items-center gap-[12px] px-[14px] py-[12px] text-base leading-5 [&>*]:z-[2]",
                o.disabled && "cursor-not-allowed"
              )}
            >
              {o.icon && (
                <span className="relative grid size-4 shrink-0 place-items-center [&>svg]:size-4">{o.icon}</span>
              )}
              <span className="relative min-w-0 flex-1">
                <span className="block truncate">
                  <Highlight text={o.label} query={q} />
                </span>
                {o.description && (
                  <span className="block truncate text-base text-[#dcd1bc]">
                    {o.description}
                  </span>
                )}
              </span>
              {o.value === selected && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.12 }}
                  className="relative"
                >
                  <PixelGlyph rows={CHECK_GLYPH} />
                </motion.span>
              )}
            </div>
          ))}

          {items.length === 0 && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="px-2 py-6 text-center text-base text-[#dcd1bc]"
            >
              {emptyText}
            </motion.p>
          )}
        </div>
      </div>
    </>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  const i = query ? text.toLowerCase().indexOf(query) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span className="text-[#ebcd92]">
        {text.slice(i, i + query.length)}
      </span>
      {text.slice(i + query.length)}
    </>
  );
}
