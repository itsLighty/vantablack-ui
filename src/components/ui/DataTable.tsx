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
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Search } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  DataTable — the other half of every dashboard.                             */
/*                                                                             */
/*  • Sortable columns (click: asc → desc → off) · sticky header               */
/*  • Row selection with select-all, shift-click ranges and a bulk-action bar  */
/*  • <Sparkline /> and <DeltaPill /> ready to drop into any cell              */
/*  • Sorting makes rows glide to their new place instead of jumping           */
/*  • Under 640px the table becomes stacked cards (with a sort menu)           */
/*  • Search, "show more" paging, empty state, keyboard + screen-reader support */
/*                                                                             */
/*  One file · deps: react 19, framer-motion, tailwindcss · light + dark.      */
/* -------------------------------------------------------------------------- */

/* ========================================================================== */
/*  Types                                                                     */
/* ========================================================================== */

type Primitive = string | number | boolean | Date | null | undefined;

export interface DataTableColumn<T> {
  /** Unique id. Also the default property read from the row */
  key: string;
  header: string;
  /** Value used for sorting + search (default: row[key]) */
  accessor?: (row: T) => Primitive;
  /** What to show in the cell (default: the accessor value as text) */
  cell?: (row: T) => ReactNode;
  align?: "left" | "right" | "center";
  /** Default true */
  sortable?: boolean;
  /** A CSS grid track: "120px", "1.4fr", "minmax(0, 2fr)" */
  width?: string;
  /** The card title on mobile. Usually your first column */
  primary?: boolean;
  hideOnMobile?: boolean;
  /** Label used on mobile cards (default: header) */
  mobileLabel?: string;
  /** On mobile cards, give this cell the whole row width (great for sparklines) */
  fullWidthOnMobile?: boolean;
}

export type SortState = { key: string; dir: "asc" | "desc" } | null;
type Id = string | number;

export interface DataTableProps<T extends { id: Id }> {
  rows: T[];
  columns: DataTableColumn<T>[];
  /** Readable name for a row, used by checkboxes and screen readers */
  getRowLabel?: (row: T) => string;
  selectable?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Extra text to match when searching */
  searchText?: (row: T) => string;
  defaultSort?: SortState;
  /** Controlled sort */
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
  /** Controlled selection */
  selected?: Id[];
  onSelectionChange?: (ids: Id[]) => void;
  /** Buttons shown in the bar when rows are selected */
  bulkActions?: (selectedIds: Id[]) => ReactNode;
  /** Right side of the toolbar */
  toolbar?: ReactNode;
  /** Rows shown at first; "Show more" reveals this many each time (default 20, Infinity = all) */
  pageSize?: number;
  /** Table scroll height in px before the header sticks (default 520) */
  maxHeight?: number;
  density?: "comfortable" | "compact";
  /** Width below which rows become cards (default 640) */
  cardBreakpoint?: number;
  onRowClick?: (row: T) => void;
  emptyState?: ReactNode;
  ariaLabel?: string;
  className?: string;
}

/* ========================================================================== */
/*  Helpers                                                                   */
/* ========================================================================== */

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");
// Minecraft GUI: everything on a 2px (1 GUI px) grid; focus = white 2px outline.
const muted = "text-mc-300";
const focus = "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-0 focus-visible:outline-mc-50";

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

/** Nulls last, numbers numerically, dates by time, strings naturally ("item 2" < "item 10") */
function compareValues(a: Primitive, b: Primitive): number {
  if (a instanceof Date) a = +a;
  if (b instanceof Date) b = +b;
  if (typeof a === "boolean") a = a ? 1 : 0;
  if (typeof b === "boolean") b = b ? 1 : 0;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

function sortRows<T>(rows: T[], get: (row: T) => Primitive, dir: "asc" | "desc"): T[] {
  const sign = dir === "asc" ? 1 : -1;
  return rows
    .map((row, i) => ({ row, i, v: get(row) }))
    .sort((p, q) => {
      const pn = p.v == null, qn = q.v == null;
      if (pn || qn) return pn && qn ? p.i - q.i : pn ? 1 : -1; // empty values always last
      return compareValues(p.v, q.v) * sign || p.i - q.i; // stable
    })
    .map((x) => x.row);
}

/* ========================================================================== */
/*  Cell helpers: Sparkline + DeltaPill                                       */
/* ========================================================================== */

export interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  /** Stretch to the width of its container (for mobile cards) */
  fill?: boolean;
  /** auto: the end marker is green if it ended higher than it started, red if lower */
  trend?: "auto" | "up" | "down" | "neutral";
  /** Line colour (default: Ore secondary grey; the end marker carries the trend colour) */
  color?: string;
  animated?: boolean;
  className?: string;
}

/** Rasterise a polyline (in 2px grid cells) Bresenham-style into one path of 2×2 squares. */
function pixelLine(cells: [number, number][]): string {
  const seen = new Set<string>();
  let d = "";
  const plot = (x: number, y: number) => {
    const k = `${x},${y}`;
    if (seen.has(k)) return;
    seen.add(k);
    d += `M${x * 2} ${y * 2}h2v2h-2z`;
  };
  for (let i = 0; i < cells.length - 1; i++) {
    let [x0, y0] = cells[i];
    const [x1, y1] = cells[i + 1];
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      plot(x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  return d;
}

export function Sparkline({
  data,
  width = 96,
  height = 28,
  fill = false,
  trend = "auto",
  color,
  animated = true,
  className,
}: SparklineProps) {
  const reduce = useReducedMotion();
  const anim = animated && !reduce;
  const uid = useId().replace(/:/g, "");
  // In fill mode measure the real width so pixels stay square (no stretching).
  const [boxRef, boxW] = useElementWidth<HTMLDivElement>(200);
  const n = data.length;
  if (n < 2) return <span className={muted}>—</span>;

  // Everything lives on the 2px GUI grid: one cell = one GUI pixel.
  const W = Math.floor((fill ? boxW : width) / 2) * 2;
  const H = Math.floor(height / 2) * 2;
  const gw = W / 2, gh = H / 2, pad = 1;
  const min = Math.min(...data);
  const span = Math.max(...data) - min || 1;
  const cells = data.map(
    (v, i) => [Math.round(pad + (i / (n - 1)) * (gw - 1 - pad * 2)), Math.round(pad + (1 - (v - min) / span) * (gh - 1 - pad * 2))] as [number, number],
  );
  const dir = trend === "auto" ? (data[n - 1] >= data[0] ? "up" : "down") : trend;
  // Ore data: neutral grey line, one accent on the end marker (up green / down red).
  const c = color ?? "#dcd1bc";
  const accent = dir === "up" ? "#9ddf77" : dir === "down" ? "#ff8a8a" : "#fbf9de";
  const last = cells[n - 1];

  const svg = (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      role="img"
      aria-label={`Trend from ${data[0]} to ${data[n - 1]}`}
      className={cx("block overflow-visible", className)}
      shapeRendering="crispEdges"
    >
      <defs>
        <clipPath id={`${uid}-reveal`}>
          {/* left-to-right wipe replaces the old pathLength draw-in */}
          <motion.rect
            x={0}
            y={-4}
            height={H + 8}
            initial={anim ? { width: 0 } : false}
            animate={{ width: W + 4 }}
            transition={{ duration: 0.9, ease: EASE_OUT }}
          />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid}-reveal)`} fill={c}>
        <path d={pixelLine(cells)} />
        <rect x={last[0] * 2 - 2} y={last[1] * 2 - 2} width={6} height={6} fill={accent} />
      </g>
    </svg>
  );
  return fill ? (
    <div ref={boxRef} className="w-full min-w-0">
      {svg}
    </div>
  ) : (
    svg
  );
}

export function DeltaPill({
  value,
  goodWhen = "up",
  className,
}: {
  /** Percent change, e.g. 12.4 or -3.1 */
  value: number;
  /** Which direction is good news. "down" for churn, latency, cost */
  goodWhen?: "up" | "down";
  className?: string;
}) {
  const r = Math.round(value * 10) / 10;
  const good = r === 0 ? null : goodWhen === "up" ? r > 0 : r < 0;
  // Coloured like an item-attribute line: green good, red bad, grey flat. The
  // line sits in a dark inset chip (#1a1216) so it keeps >= 7:1 on any row
  // face, including the gold one (green on gold is 1.12:1).
  return (
    <span
      className={cx(
        "inline-flex items-center gap-2 whitespace-nowrap bg-[#1a1216] px-[4px] text-base tabular-nums",
        good === null && "text-mc-300",
        good === true && "text-mc-green",
        good === false && "text-mc-red",
        className,
      )}
    >
      {r !== 0 && <PixelArrow down={r < 0} />}
      {Math.abs(r).toFixed(1)}%
    </span>
  );
}


/** 5×3 GUI-px triangle drawn on the pixel grid (10×6 CSS px); drawn, never rotated. */
function PixelArrow({ down = false, className }: { down?: boolean; className?: string }) {
  const rows = down ? [0, 2, 4] : [4, 2, 0];
  return (
    <svg viewBox="0 0 10 6" width={10} height={6} className={cx("shrink-0", className)} fill="currentColor" aria-hidden shapeRendering="crispEdges">
      <rect x="0" y={rows[0]} width="10" height="2" />
      <rect x="2" y={rows[1]} width="6" height="2" />
      <rect x="4" y={rows[2]} width="2" height="2" />
    </svg>
  );
}

/* ========================================================================== */
/*  Small UI parts                                                            */
/* ========================================================================== */

function Checkbox({
  checked,
  indeterminate,
  onToggle,
  label,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onToggle: (e: React.MouseEvent) => void;
  label: string;
}) {
  // Ore checkbox: 14×14 units; checked = gold with the pixel tick,
  // "mixed" = gold with the centred white bar (mc-checkbox-indeterminate).
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={label}
      onClick={onToggle}
      className={cx(
        "mc-checkbox relative shrink-0 [-webkit-tap-highlight-color:transparent]",
        indeterminate ? "mc-checkbox-indeterminate" : checked && "mc-checkbox-checked",
      )}
    />
  );
}

function SortIcon({ state }: { state: "asc" | "desc" | null }) {
  // Two stacked pixel triangles; the active one is white, the rest dim grey.
  return (
    <svg viewBox="0 0 10 16" width={10} height={16} className="shrink-0" aria-hidden shapeRendering="crispEdges">
      <g fill={state === "asc" ? "#fbf9de" : "#aba092"}>
        <rect x="4" y="0" width="2" height="2" />
        <rect x="2" y="2" width="6" height="2" />
        <rect x="0" y="4" width="10" height="2" />
      </g>
      <g fill={state === "desc" ? "#fbf9de" : "#aba092"}>
        <rect x="0" y="10" width="10" height="2" />
        <rect x="2" y="12" width="6" height="2" />
        <rect x="4" y="14" width="2" height="2" />
      </g>
    </svg>
  );
}

const alignClass = { left: "justify-start text-left", right: "justify-end text-right", center: "justify-center text-center" } as const;

/* ========================================================================== */
/*  DataTable                                                                 */
/* ========================================================================== */

export function DataTable<T extends { id: Id }>({
  rows,
  columns,
  getRowLabel = (r) => String(r.id),
  selectable = true,
  searchable = true,
  searchPlaceholder = "Search…",
  searchText,
  defaultSort = null,
  sort: controlledSort,
  onSortChange,
  selected: controlledSelected,
  onSelectionChange,
  bulkActions,
  toolbar,
  pageSize = 20,
  maxHeight = 520,
  density = "comfortable",
  cardBreakpoint = 640,
  onRowClick,
  emptyState,
  ariaLabel = "Data table",
  className = "",
}: DataTableProps<T>) {
  const reduce = useReducedMotion();
  const [rootRef, width] = useElementWidth<HTMLDivElement>(960);
  const cards = width < cardBreakpoint;

  const [query, setQuery] = useState("");
  const [innerSort, setInnerSort] = useState<SortState>(defaultSort);
  const [innerSel, setInnerSel] = useState<Id[]>([]);
  const [limit, setLimit] = useState(pageSize);
  const [announce, setAnnounce] = useState("");
  const lastClicked = useRef<number | null>(null);

  const sort = controlledSort !== undefined ? controlledSort : innerSort;
  const selectedIds = controlledSelected ?? innerSel;
  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);

  const setSort = (s: SortState) => {
    if (controlledSort === undefined) setInnerSort(s);
    onSortChange?.(s);
    const col = columns.find((c) => c.key === s?.key);
    setAnnounce(s && col ? `Sorted by ${col.header}, ${s.dir === "asc" ? "ascending" : "descending"}` : "Sorting cleared");
  };
  const setSelected = (ids: Id[]) => {
    if (controlledSelected === undefined) setInnerSel(ids);
    onSelectionChange?.(ids);
  };

  const read = useCallback(
    (row: T, col: DataTableColumn<T>): Primitive => (col.accessor ? col.accessor(row) : ((row as Record<string, unknown>)[col.key] as Primitive)),
    [],
  );

  /* ----------------------------- filter + sort ----------------------------- */
  const processed = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = rows;
    if (q)
      list = rows.filter((r) => {
        if (searchText && searchText(r).toLowerCase().includes(q)) return true;
        return columns.some((c) => {
          const v = read(r, c);
          return v != null && String(v instanceof Date ? v.toISOString() : v).toLowerCase().includes(q);
        });
      });
    const col = sort ? columns.find((c) => c.key === sort.key) : undefined;
    return sort && col ? sortRows(list, (r) => read(r, col), sort.dir) : list;
  }, [rows, columns, query, sort, searchText, read]);

  useEffect(() => setLimit(pageSize), [query, pageSize]);
  const visible = processed.slice(0, limit);

  const cols = cards ? columns.filter((c) => !c.hideOnMobile) : columns;
  const primary = columns.find((c) => c.primary) ?? columns[0];
  const sortable = columns.filter((c) => c.sortable !== false);

  const tracks = [selectable ? "56px" : null, ...cols.map((c) => c.width ?? (c === primary ? "minmax(0,1.8fr)" : "minmax(0,1fr)"))]
    .filter(Boolean)
    .join(" ");

  /* ------------------------------- selection ------------------------------- */
  const allSelected = processed.length > 0 && processed.every((r) => selected.has(r.id));
  const someSelected = processed.some((r) => selected.has(r.id));

  const toggleAll = () => {
    const ids = new Set(selected);
    if (allSelected) processed.forEach((r) => ids.delete(r.id));
    else processed.forEach((r) => ids.add(r.id));
    setSelected([...ids]);
    lastClicked.current = null;
  };
  const toggleRow = (id: Id, index: number, e: React.MouseEvent) => {
    const ids = new Set(selected);
    if (e.shiftKey && lastClicked.current !== null) {
      const [a, b] = [Math.min(lastClicked.current, index), Math.max(lastClicked.current, index)];
      const turnOn = !selected.has(id);
      for (let i = a; i <= b; i++) {
        if (turnOn) ids.add(visible[i].id);
        else ids.delete(visible[i].id);
      }
    } else if (ids.has(id)) ids.delete(id);
    else ids.add(id);
    lastClicked.current = index;
    setSelected([...ids]);
  };

  const clickHeader = (col: DataTableColumn<T>) => {
    if (sort?.key !== col.key) setSort({ key: col.key, dir: "asc" });
    else if (sort.dir === "asc") setSort({ key: col.key, dir: "desc" });
    else setSort(null);
  };

  const spring = reduce ? { duration: 0 } : ({ type: "spring", duration: 0.55, bounce: 0.04 } as const);
  const rowPad = density === "compact" ? "py-1" : "py-2";
  const rowMin = density === "compact" ? "min-h-[44px]" : "min-h-[60px]";
  // Ore list rows: 1-unit dark divider, faint hover face; selected = Ore navbar
  // selection (#392a32, #1d1419 top / #4d3b45 bottom rule). White = focus only.

  /* -------------------------------- toolbar -------------------------------- */
  const selectionBar = (
    <motion.div
      key="sel"
      initial={{ opacity: 0, y: reduce ? 0 : 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduce ? 0 : -6, transition: { duration: 0.12 } }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className="flex h-full w-full items-center justify-between gap-3"
    >
      <p className="truncate text-base text-[#fbf9de]" aria-live="polite">
        {selectedIds.length} selected
      </p>
      <div className="flex shrink-0 items-center gap-2">
        {bulkActions?.(selectedIds)}
        <button type="button" onClick={() => setSelected([])} className="mc-button mc-button-general h-[52px] px-[10px] text-base">
          Clear
        </button>
      </div>
    </motion.div>
  );

  const normalBar = (
    <motion.div
      key="tools"
      initial={{ opacity: 0, y: reduce ? 0 : 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduce ? 0 : -6, transition: { duration: 0.12 } }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className="flex h-full w-full items-center justify-between gap-3"
    >
      {searchable ? (
        <label className="mc-field flex h-[46px] min-w-0 max-w-[320px] flex-1 items-center gap-2 px-[12px] pt-[4px]">
          <Search aria-hidden className="size-6 shrink-0 text-[#dcd1bc]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Search rows"
            className="h-full min-w-0 flex-1 bg-transparent text-base text-[#fbf9de] outline-none placeholder:text-[#dcd1bc] [&::-webkit-search-cancel-button]:hidden"
          />
        </label>
      ) : (
        <span className={`text-base ${muted}`}>{processed.length} rows</span>
      )}
      <div className="flex shrink-0 items-center gap-2">
        {searchable && <span className={`hidden text-base tabular-nums sm:block ${muted}`}>{processed.length} rows</span>}
        {toolbar}
      </div>
    </motion.div>
  );

  /* ---------------------------------- cells --------------------------------- */
  const renderCell = (row: T, col: DataTableColumn<T>): ReactNode => {
    if (col.cell) return col.cell(row);
    const v = read(row, col);
    return v == null ? <span className="text-[#aba092]">—</span> : String(v instanceof Date ? v.toLocaleDateString() : v);
  };

  /* ------------------------------ render: header ---------------------------- */
  const header = cards ? (
    <div className="flex items-center gap-2 pb-2">
      {selectable && <Checkbox checked={allSelected} indeterminate={!allSelected && someSelected} onToggle={toggleAll} label="Select all rows" />}
      <label className="mc-button mc-button-general relative flex h-[52px] min-w-0 flex-1 items-center has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-[#fbf9de]">
        <span className="sr-only">Sort by</span>
        <select
          value={sort?.key ?? ""}
          onChange={(e) => setSort(e.target.value ? { key: e.target.value, dir: sort?.dir ?? "desc" } : null)}
          className="h-full w-full min-w-0 cursor-pointer appearance-none truncate bg-transparent pl-[10px] pr-10 text-base text-mc-50 outline-none [&>option]:bg-[#1a1216] [&>option]:text-[#fbf9de]"
        >
          <option value="">Sort: default</option>
          {sortable.map((c) => (
            <option key={c.key} value={c.key}>
              Sort: {c.header}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute right-[10px] size-6 text-mc-50" />
      </label>
      <button
        type="button"
        disabled={!sort}
        aria-label={sort?.dir === "asc" ? "Sorted ascending. Switch to descending" : "Sorted descending. Switch to ascending"}
        onClick={() => sort && setSort({ key: sort.key, dir: sort.dir === "asc" ? "desc" : "asc" })}
        className="mc-button grid h-[52px] w-[52px] shrink-0 place-items-center"
      >
        <SortIcon state={sort?.dir ?? null} />
      </button>
    </div>
  ) : (
    <div role="row" className="sticky top-0 z-10">
      <div className="mc-popup-header grid items-center text-base" style={{ gridTemplateColumns: tracks }}>
        {selectable && (
          <div role="columnheader" className="grid h-[45px] place-items-center">
            <Checkbox checked={allSelected} indeterminate={!allSelected && someSelected} onToggle={toggleAll} label="Select all rows" />
          </div>
        )}
        {cols.map((c) => {
          const state = sort?.key === c.key ? sort.dir : null;
          const can = c.sortable !== false;
          return (
            <div
              key={c.key}
              role="columnheader"
              aria-sort={state === "asc" ? "ascending" : state === "desc" ? "descending" : can ? "none" : undefined}
              className={cx("flex h-[45px] min-w-0 items-center px-3", alignClass[c.align ?? "left"])}
            >
              {can ? (
                <button
                  type="button"
                  onClick={() => clickHeader(c)}
                  className={cx(
                    "-mx-2 inline-flex h-8 min-w-0 items-center gap-[6px] px-2 [-webkit-tap-highlight-color:transparent]",
                    c.align === "right" && "flex-row-reverse",
                    state ? "text-[#fbf9de]" : "text-[#f3eed5] [@media(hover:hover)]:hover:text-[#fbf9de]",
                    focus,
                  )}
                >
                  <span className="whitespace-nowrap">{c.header}</span>
                  <SortIcon state={state} />
                </button>
              ) : (
                <span className="truncate text-[#f3eed5]">{c.header}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  /* ------------------------------- render: rows ------------------------------ */
  const rowEls = visible.map((row, index) => {
    const isSel = selected.has(row.id);
    const label = getRowLabel(row);
    const common = {
      role: "row" as const,
      "aria-selected": selectable ? isSel : undefined,
      "aria-rowindex": index + 2,
    };
    const interactive = onRowClick
      ? {
          tabIndex: 0,
          onClick: (e: React.MouseEvent) => {
            if (!(e.target as HTMLElement).closest("button,a,input,select,label")) onRowClick(row);
          },
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              onRowClick(row);
            }
          },
        }
      : {};

    if (cards) {
      const rest = cols.filter((c) => c !== primary);
      return (
        <motion.div
          key={row.id}
          layout={reduce ? false : "position"}
          initial={false}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          transition={spring}
          {...common}
          {...interactive}
          className={cx(
            "p-[12px]",
            "mc-popup-frame",
            isSel && "mc-selected",
            onRowClick && cx("cursor-pointer", focus),
          )}
        >
          <div className="flex items-start gap-3">
            {selectable && <Checkbox checked={isSel} onToggle={(e) => toggleRow(row.id, index, e)} label={`Select ${label}`} />}
            <div role="cell" className="min-w-0 flex-1 text-base text-mc-50">
              {renderCell(row, primary)}
            </div>
          </div>
          {rest.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
              {rest.map((c) => (
                <div key={c.key} role="cell" className={cx("min-w-0", c.fullWidthOnMobile && "col-span-2")}>
                  <p className={`mb-1 truncate text-base ${muted}`}>{c.mobileLabel ?? c.header}</p>
                  <div className="text-base text-mc-50">{renderCell(row, c)}</div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      );
    }

    return (
      <motion.div
        key={row.id}
        layout={reduce ? false : "position"}
        initial={false}
        exit={{ opacity: 0, transition: { duration: 0.15 } }}
        transition={spring}
        {...common}
        {...interactive}
        className={cx(
          "grid items-center",
          rowMin,
          isSel ? "mc-selected" : "shadow-[inset_0_-2px_0_rgb(0_0_0/0.22)] [@media(hover:hover)]:hover:bg-[#352730]",
          onRowClick && cx("cursor-pointer", focus),
        )}
        style={{ gridTemplateColumns: tracks }}
      >
        {selectable && (
          <div role="cell" className="grid place-items-center">
            <Checkbox checked={isSel} onToggle={(e) => toggleRow(row.id, index, e)} label={`Select ${label}`} />
          </div>
        )}
        {cols.map((c) => (
          <div
            key={c.key}
            role="cell"
            className={cx("flex min-w-0 items-center px-3 text-base", rowPad, alignClass[c.align ?? "left"], c === primary ? "text-[#fbf9de]" : "text-[#f3eed5]")}
          >
            <div className="min-w-0 max-w-full">{renderCell(row, c)}</div>
          </div>
        ))}
      </motion.div>
    );
  });

  const empty = (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      {emptyState ?? (
        <>
          <p className="text-base text-mc-50">No results</p>
          <p className={`text-base ${muted}`}>{query ? `Nothing matches “${query}”.` : "There's nothing to show yet."}</p>
          {query && (
            <button type="button" onClick={() => setQuery("")} className="mc-button mc-button-general mt-2 h-[52px] px-[10px] text-base">
              Clear search
            </button>
          )}
        </>
      )}
    </div>
  );

  return (
    <div ref={rootRef} className={cx("w-full text-mc-50", className)}>
      {/* toolbar / selection bar (same height so nothing jumps) */}
      <div className="relative mb-[12px] h-[52px]">
        <AnimatePresence mode="wait" initial={false}>
          {selectedIds.length > 0 && selectable ? selectionBar : normalBar}
        </AnimatePresence>
      </div>

      {/* Ore popup body: #2a1d24 with a 1-unit outline; header + footer strips */}
      <div className={cx(!cards && "mc-popup-frame")}>
        {cards && header}
        <motion.div
          layoutScroll
          className={cx(!cards && "overflow-auto overscroll-contain")}
          style={!cards ? { maxHeight } : undefined}
          tabIndex={!cards ? 0 : undefined}
          aria-label={!cards ? `${ariaLabel} (scrollable)` : undefined}
        >
          <div
            role="table"
            aria-label={ariaLabel}
            aria-rowcount={processed.length + 1}
            aria-colcount={cols.length + (selectable ? 1 : 0)}
            className={cx(!cards && "min-w-[640px]")}
          >
            {!cards && header}
            <div role="rowgroup" className={cx("relative", cards && "flex flex-col gap-[12px]")}>
              <AnimatePresence initial={false} mode="popLayout">
                {rowEls}
              </AnimatePresence>
              {processed.length === 0 && empty}
            </div>
          </div>
        </motion.div>

        {processed.length > limit && (
          <>
            <div className={cx("flex items-center justify-between gap-3 text-base", cards ? "pt-[12px]" : "mc-popup-actions px-[12px] py-[8px]")}>
              <span className={cx("truncate tabular-nums", cards ? muted : "text-[#f3eed5]")}>
                Showing {visible.length} of {processed.length}
              </span>
              <button type="button" onClick={() => setLimit((l) => l + pageSize)} className="mc-button mc-button-general h-[52px] shrink-0 px-[10px] text-base">
                Show {Math.min(pageSize, processed.length - limit)} more
              </button>
            </div>
          </>
        )}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

export default DataTable;

/* ========================================================================== */
/*  Demo                                                                      */
/* ========================================================================== */

interface Product {
  id: number;
  name: string;
  category: string;
  revenue: number;
  orders: number;
  conversion: number;
  trend: number[];
  change: number;
}

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NAMES: [string, string][] = [
  ["Aero Desk Lamp", "Lighting"], ["Linen Throw", "Textiles"], ["Oak Side Table", "Furniture"], ["Ceramic Mug Set", "Kitchen"],
  ["Studio Headphones", "Audio"], ["Merino Beanie", "Apparel"], ["Brass Planter", "Home"], ["Walnut Tray", "Kitchen"],
  ["Canvas Tote", "Accessories"], ["Pocket Notebook", "Stationery"], ["Noise Speaker", "Audio"], ["Wool Rug", "Textiles"],
  ["Pour-over Kit", "Kitchen"], ["Floor Lamp", "Lighting"], ["Leather Wallet", "Accessories"], ["Desk Mat", "Stationery"],
  ["Glass Carafe", "Kitchen"], ["Linen Shirt", "Apparel"], ["Wall Clock", "Home"], ["Bamboo Shelf", "Furniture"],
  ["Soy Candle", "Home"], ["Travel Mug", "Kitchen"], ["Camp Blanket", "Textiles"], ["Cork Coasters", "Home"],
];

const PRODUCTS: Product[] = (() => {
  const r = rng(42);
  return NAMES.map(([name, category], i) => {
    const base = 800 + r() * 9200;
    const trend = Array.from({ length: 14 }, (_, k) => Math.round(base / 14 + (r() - 0.45) * (base / 22) + k * (r() - 0.35) * 18));
    const revenue = Math.round(trend.reduce((a, b) => a + b, 0) * 7.2);
    return {
      id: i + 1,
      name,
      category,
      revenue,
      orders: Math.round(revenue / (28 + r() * 70)),
      conversion: Math.round((1.2 + r() * 5.6) * 10) / 10,
      trend,
      change: Math.round((trend[13] / Math.max(1, trend[0]) - 1) * 1000) / 10,
    };
  });
})();

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const DEMO_COLUMNS: DataTableColumn<Product>[] = [
  {
    key: "name",
    header: "Product",
    primary: true,
    cell: (r) => (
      <span className="flex min-w-0 flex-col">
        <span className="truncate">{r.name}</span>
        <span className="truncate text-base text-[#dcd1bc]">{r.category}</span>
      </span>
    ),
  },
  { key: "revenue", header: "Revenue", align: "right", cell: (r) => <span className="tabular-nums">{usd.format(r.revenue)}</span> },
  { key: "orders", header: "Orders", align: "right", cell: (r) => <span className="tabular-nums">{r.orders.toLocaleString("en-US")}</span> },
  { key: "conversion", header: "Conv.", align: "right", cell: (r) => <span className="tabular-nums">{r.conversion.toFixed(1)}%</span>, hideOnMobile: true },
  {
    key: "trend",
    header: "14-day trend",
    sortable: false,
    width: "164px",
    fullWidthOnMobile: true,
    cell: (r) => <Sparkline data={r.trend} width={104} />,
    // on mobile cards the sparkline stretches to the full card width
  },
  { key: "change", header: "Change", align: "right", width: "120px", cell: (r) => <DeltaPill value={r.change} /> },
];

export function DataTableDemo() {
  return (
    <div className="min-h-dvh bg-mc-900 px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-5">
          <h1 className="text-base font-normal text-mc-50">Top products</h1>
          <p className="mt-1 text-base text-mc-300">Sort any column, select rows, or search. On a phone it turns into cards.</p>
        </div>
        <DataTable
          rows={PRODUCTS}
          columns={DEMO_COLUMNS}
          getRowLabel={(r) => r.name}
          defaultSort={{ key: "revenue", dir: "desc" }}
          pageSize={12}
          ariaLabel="Top products"
          bulkActions={(ids) => (
            <button
              type="button"
              onClick={() => alert(`Exporting ${ids.length} products`)}
              className="mc-button mc-button-colored h-[52px] px-[10px] text-base whitespace-nowrap"
            >
              Export
            </button>
          )}
        />
      </div>
    </div>
  );
}
