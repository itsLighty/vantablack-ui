import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  Reorder,
  motion,
  useDragControls,
  type HTMLMotionProps,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CloudCheck,
  GripVertical,
  Plus,
  Timer,
  Trash2,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

/* ---------------- Types ---------------- */

export type ScheduleViewMode = 'day' | 'week' | 'month';

export type ScheduleTaskColor =
  | 'sky'
  | 'indigo'
  | 'violet'
  | 'pink'
  | 'rose'
  | 'orange'
  | 'amber'
  | 'emerald'
  | 'teal'
  | 'slate';

export interface ScheduleTask {
  id: string;
  title: string;
  /** YYYY-MM-DD in local time */
  date: string;
  /** Minutes from midnight; null = all-day */
  start: number | null;
  /** Duration in minutes */
  duration: number;
  done: boolean;
  color?: ScheduleTaskColor;
  /** Optional tracked focus time in minutes (shown as a badge in the agenda) */
  loggedMinutes?: number;
  /** Optional flag to mark an uncompleted task as overdue in the overview */
  overdue?: boolean;
}

export interface SchedulePlannerProps extends Omit<HTMLMotionProps<'div'>, 'onChange'> {
  /** Controlled list of tasks */
  tasks?: ScheduleTask[];
  /** Initial tasks when used uncontrolled */
  defaultTasks?: ScheduleTask[];
  /** Callback fired whenever tasks are added, edited, reordered, moved, or deleted */
  onTasksChange?: (tasks: ScheduleTask[]) => void;
  /** Initial anchor date (YYYY-MM-DD) */
  initialDate?: string;
  /** Initial calendar view mode */
  initialView?: ScheduleViewMode;
  /** Sync status label shown in the toolbar */
  syncLabel?: string;
  className?: string;
}

/* ---------------- Color Tokens ---------------- */

// Ore UI port: an event is a dark Ore face with a 1-unit status marker in one
// of the Ore colours down its left edge; swatches and dots are flat blocks of it.
const TASK_COLORS: Record<ScheduleTaskColor, { label: string; hex: string }> = {
  sky: { label: 'Blue', hex: '#89afff' },
  indigo: { label: 'Indigo', hex: '#2e6be5' },
  violet: { label: 'Violet', hex: '#7345e5' },
  pink: { label: 'Pink', hex: '#ad99e7' },
  rose: { label: 'Red', hex: '#ff8a8a' },
  orange: { label: 'Orange', hex: '#d9a441' },
  amber: { label: 'Amber', hex: '#ebcd92' },
  emerald: { label: 'Green', hex: '#9ddf77' },
  teal: { label: 'Teal', hex: '#2ccea6' },
  slate: { label: 'Gray', hex: '#aba092' },
};

/** Event chip: dark Ore face, #120c10 outline, 1-unit coloured status marker. */
const EVENT_CLASS = 'border-2 border-mc-900 bg-mc-700 text-mc-50';
const markerStyle = (color: ScheduleTaskColor | undefined, done?: boolean): React.CSSProperties => ({
  boxShadow: `inset 2px 0 0 ${TASK_COLORS[color ?? 'sky'].hex}`,
  ...(done ? { backgroundColor: '#1a1216' } : null),
});

const COLOR_ORDER = Object.keys(TASK_COLORS) as ScheduleTaskColor[];

/* ---------------- Date & Layout Helpers ---------------- */

const MINUTES_PER_DAY = 24 * 60;
const SNAP_MINUTES = 15;
// 64px hours give a 75-minute event room for a two-line title + its start time.
const HOUR_PX = 64;
const PX_PER_MIN = HOUR_PX / 60;
// The week grid shows a fixed window of whole hours under the sticky day
// header, so the viewport always ends on an hour line, never mid-event-text.
const VISIBLE_HOURS = 9;
const DRAG_THRESHOLD_PX = 4;

const pad = (n: number) => String(n).padStart(2, '0');
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const snap = (m: number, step = SNAP_MINUTES) => Math.round(m / step) * step;

const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromISO = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const addDays = (iso: string, days: number) => {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
};

const addMonths = (iso: string, months: number) => {
  const d = fromISO(iso);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return toISO(d);
};

const startOfWeek = (iso: string) => addDays(iso, -fromISO(iso).getDay());
const weekDays = (iso: string) => Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(iso), i));

const monthGridDays = (iso: string) => {
  const d = fromISO(iso);
  const first = toISO(new Date(d.getFullYear(), d.getMonth(), 1));
  const start = startOfWeek(first);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
};

const isoWeekNumber = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1);
  return Math.ceil(((date.getTime() - yearStart) / 86400000 + 1) / 7);
};

const sameMonth = (a: string, b: string) => a.slice(0, 7) === b.slice(0, 7);

const monthYearFmt = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const monthDayFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const weekdayShortFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
const weekdayLongFmt = new Intl.DateTimeFormat('en-US', { weekday: 'long' });

const formatMonthYear = (iso: string) => monthYearFmt.format(fromISO(iso)).replace(' ', ', ');
const formatMonthDay = (iso: string) => monthDayFmt.format(fromISO(iso));
const formatWeekdayShort = (iso: string) => weekdayShortFmt.format(fromISO(iso)).toUpperCase();
const formatWeekdayLong = (iso: string) => weekdayLongFmt.format(fromISO(iso));
const dayOfMonth = (iso: string) => fromISO(iso).getDate();
const formatTime = (minutes: number) => `${pad(Math.floor(minutes / 60) % 24)}:${pad(minutes % 60)}`;
const formatRange = (start: number, duration: number) =>
  `${formatTime(start)} – ${formatTime(start + duration)}`;
const formatDuration = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h ? `${h}h` : '', m ? `${m}m` : ''].filter(Boolean).join(' ') || '0m';
};

const tasksOn = (tasks: ScheduleTask[], date: string) =>
  tasks
    .filter((t) => t.date === date)
    .sort((a, b) => (a.start ?? -1) - (b.start ?? -1));

interface PlacedTask {
  task: ScheduleTask;
  col: number;
  cols: number;
}

function layoutDay(dayTasks: ScheduleTask[]): PlacedTask[] {
  const sorted = [...dayTasks]
    .filter((t) => t.start !== null)
    .sort((a, b) => a.start! - b.start! || b.duration - a.duration);

  const placed: PlacedTask[] = [];
  let cluster: PlacedTask[] = [];
  let clusterEnd = -1;
  let colEnds: number[] = [];

  const flush = () => {
    const total = Math.max(1, colEnds.length);
    for (const p of cluster) p.cols = total;
    cluster = [];
    colEnds = [];
  };

  for (const task of sorted) {
    const start = task.start!;
    const end = start + Math.max(15, task.duration);
    if (cluster.length && start >= clusterEnd) flush();
    let col = colEnds.findIndex((e) => e <= start);
    if (col === -1) {
      col = colEnds.length;
      colEnds.push(end);
    } else {
      colEnds[col] = end;
    }
    clusterEnd = Math.max(clusterEnd, end);
    const item: PlacedTask = { task, col, cols: 1 };
    cluster.push(item);
    placed.push(item);
  }
  flush();
  return placed;
}

/* ---------------- Default Demo Tasks ---------------- */

export const DEFAULT_SCHEDULE_TASKS: ScheduleTask[] = [
  {
    id: 't-1',
    title: 'Tree revn',
    date: '2026-11-22',
    start: 12 * 60 + 30,
    duration: 105,
    done: true,
    color: 'sky',
    loggedMinutes: 30,
  },
  {
    id: 't-2',
    title: 'Trees qns',
    date: '2026-11-22',
    start: 15 * 60,
    duration: 135,
    done: true,
    color: 'emerald',
  },
  {
    id: 't-3',
    title: 'Algohunt v2 final checks',
    date: '2026-11-22',
    start: 17 * 60 + 15,
    duration: 75,
    done: true,
    color: 'sky',
  },
  {
    id: 't-4',
    title: 'System design article',
    date: '2026-11-22',
    start: 22 * 60,
    duration: 90,
    done: true,
    color: 'pink',
    loggedMinutes: 240,
  },
  {
    id: 't-5',
    title: 'Tree qns contd.',
    date: '2026-11-23',
    start: 11 * 60 + 30,
    duration: 180,
    done: true,
    color: 'sky',
  },
  {
    id: 't-6',
    title: 'Project',
    date: '2026-11-23',
    start: 18 * 60,
    duration: 105,
    done: false,
    color: 'orange',
    overdue: true,
  },
  {
    id: 't-7',
    title: 'System design',
    date: '2026-11-24',
    start: 11 * 60 + 15,
    duration: 120,
    done: true,
    color: 'orange',
  },
  {
    id: 't-8',
    title: 'DSA',
    date: '2026-11-24',
    start: 13 * 60 + 30,
    duration: 195,
    done: false,
    color: 'sky',
    overdue: true,
  },
];

/* ---------------- Main Component ---------------- */

const VIEWS: { id: ScheduleViewMode; label: string }[] = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
];

export const SchedulePlanner: React.FC<SchedulePlannerProps> = ({
  tasks: controlledTasks,
  defaultTasks = DEFAULT_SCHEDULE_TASKS,
  onTasksChange,
  initialDate = '2026-11-22',
  initialView = 'week',
  syncLabel = 'Synced',
  className,
  ...props
}) => {
  const [internalTasks, setInternalTasks] = useState<ScheduleTask[]>(defaultTasks);
  const tasks = controlledTasks ?? internalTasks;

  const commitTasks = (updater: (prev: ScheduleTask[]) => ScheduleTask[]) => {
    const next = updater(tasks);
    if (controlledTasks === undefined) setInternalTasks(next);
    onTasksChange?.(next);
  };

  const [view, setView] = useState<ScheduleViewMode>(initialView);
  const [cursor, setCursor] = useState<string>(initialDate);
  const [selected, setSelected] = useState<string>(initialDate);
  const [composer, setComposer] = useState<{
    task?: ScheduleTask;
    date: string;
    start: number | null;
    duration?: number;
  } | null>(null);

  const today = initialDate;
  const days = view === 'day' ? [cursor] : weekDays(cursor);

  const step = (dir: 1 | -1) => {
    const next =
      view === 'day'
        ? addDays(cursor, dir)
        : view === 'week'
          ? addDays(cursor, 7 * dir)
          : addMonths(cursor, dir);
    setCursor(next);
    setSelected(
      view === 'month'
        ? sameMonth(next, today)
          ? today
          : `${next.slice(0, 8)}01`
        : view === 'week'
          ? addDays(selected, 7 * dir)
          : next
    );
  };

  const goToday = () => {
    setCursor(today);
    setSelected(today);
  };

  const updateTask = (id: string, patch: Partial<ScheduleTask>) => {
    commitTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const updateMany = (patches: { id: string; patch: Partial<ScheduleTask> }[]) => {
    const map = new Map(patches.map((p) => [p.id, p.patch]));
    commitTasks((prev) => prev.map((t) => (map.has(t.id) ? { ...t, ...map.get(t.id)! } : t)));
  };

  const addTask = (task: Omit<ScheduleTask, 'id'>) => {
    const id = `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    commitTasks((prev) => [...prev, { ...task, id }]);
  };

  const removeTask = (id: string) => {
    commitTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const weekNum = isoWeekNumber(addDays(startOfWeek(cursor), 1));
  const subtitle =
    view === 'day'
      ? `Week ${weekNum} · ${formatWeekdayLong(cursor)}, ${formatMonthDay(cursor)}`
      : view === 'week'
        ? (() => {
            const [first, last] = [days[0], days[6]];
            const end = sameMonth(first, last)
              ? String(Number(last.slice(8)))
              : formatMonthDay(last);
            return `Week ${weekNum} · ${formatMonthDay(first)} – ${end}`;
          })()
        : (() => {
            const inMonth = monthGridDays(cursor).filter((d) => sameMonth(d, cursor));
            return `${formatMonthDay(inMonth[0])} – ${Number(inMonth[inMonth.length - 1].slice(8))}`;
          })();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={motionTransitions.springSnappy}
      className={cn(
        'mc-popup-frame overflow-hidden text-mc-50',
        className
      )}
      {...props}
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-end gap-x-4 gap-y-4 p-5">
        <div className="mr-auto min-w-[240px]">
          <h2 className="text-2xl font-normal leading-8 text-mc-50">{formatMonthYear(cursor)}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="text-base leading-5 text-mc-300">{subtitle}</p>
            {syncLabel && (
              <span className="inline-flex items-center gap-2 text-base leading-5 text-mc-green">
                <CloudCheck className="size-4 shrink-0" aria-hidden="true" />
                {syncLabel}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={goToday}
            className="mc-button h-[52px] px-3 text-base"
          >
            Today
          </button>

          <div className="flex">
            {([-1, 1] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => step(dir)}
                aria-label={dir < 0 ? `Previous ${view}` : `Next ${view}`}
                className={cn('mc-button flex size-[52px] items-center justify-center', dir > 0 && '-ml-[2px]')}
              >
                {dir < 0 ? <ArrowLeft className="size-4" aria-hidden="true" /> : <ArrowRight className="size-4" aria-hidden="true" />}
              </button>
            ))}
          </div>

          {/* One joined Day / Week / Month selector (Ore selectable buttons) */}
          <div role="tablist" aria-label="Calendar view" className="flex">
            {VIEWS.map((v, i) => {
              const active = view === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setView(v.id)}
                  className={cn(
                    'mc-button mc-selectable min-w-[76px] px-3 text-base',
                    i > 0 && '-ml-[2px]',
                    active ? 'mc-button-current' : 'mc-button-general'
                  )}
                >
                  {v.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setComposer({ date: selected, start: 9 * 60 })}
            className="mc-button mc-button-colored inline-flex h-[52px] items-center gap-2 whitespace-nowrap px-3 text-base"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add task
          </button>
        </div>
      </div>
      <div className="mc-separator-top" aria-hidden="true" />

      {/* Main Split: Calendar Grid + Agenda Sidebar */}
      <div className="flex flex-col 2xl:flex-row">
        <div className="flex min-w-0 flex-1 flex-col">
          {view === 'month' ? (
            <MonthGrid
              cursor={cursor}
              today={today}
              selectedDate={selected}
              tasks={tasks}
              onSelectDate={setSelected}
              onOpenDay={(d) => {
                setCursor(d);
                setView('day');
              }}
              onCreateAt={(date, start) => setComposer({ date, start })}
              onOpenTask={(task) => setComposer({ task, date: task.date, start: task.start })}
            />
          ) : (
            <TimeGrid
              days={days}
              today={today}
              selectedDate={selected}
              tasks={tasks}
              onSelectDate={(d) => (view === 'day' ? setCursor(d) : setSelected(d))}
              onCreateAt={(date, start, duration) => setComposer({ date, start, duration })}
              onOpenTask={(task) => setComposer({ task, date: task.date, start: task.start })}
              onUpdateTask={updateTask}
            />
          )}
        </div>

        <aside className="border-t-2 border-mc-900 2xl:w-[360px] 2xl:shrink-0 2xl:border-l-2 2xl:border-t-0">
          <AgendaPanel
            date={selected}
            today={today}
            tasks={tasks}
            onAdd={() => setComposer({ date: selected, start: 9 * 60 })}
            onOpenTask={(task) => setComposer({ task, date: task.date, start: task.start })}
            onUpdateTask={updateTask}
            onUpdateMany={updateMany}
          />
        </aside>
      </div>

      {/* Task Composer Modal */}
      <AnimatePresence>
        {composer && (
          <TaskComposerModal
            draft={composer}
            onClose={() => setComposer(null)}
            onSave={(payload) => {
              if (composer.task) updateTask(composer.task.id, payload);
              else addTask(payload);
              setSelected(payload.date);
              setComposer(null);
            }}
            onDelete={
              composer.task
                ? () => {
                    removeTask(composer.task!.id);
                    setComposer(null);
                  }
                : undefined
            }
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ---------------- TimeGrid ---------------- */

interface DragState {
  id: string;
  mode: 'move' | 'resize';
  grabOffset: number;
  originX: number;
  originY: number;
  start: number;
  duration: number;
  dayIdx: number;
  moved: boolean;
}

const TimeGrid: React.FC<{
  days: string[];
  today: string;
  selectedDate: string;
  tasks: ScheduleTask[];
  onSelectDate: (iso: string) => void;
  onCreateAt: (date: string, start: number | null, duration?: number) => void;
  onOpenTask: (task: ScheduleTask) => void;
  onUpdateTask: (id: string, patch: Partial<ScheduleTask>) => void;
}> = ({
  days,
  today,
  selectedDate,
  tasks,
  onSelectDate,
  onCreateAt,
  onOpenTask,
  onUpdateTask,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const colsRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [headerH, setHeaderH] = useState(46);

  // Track the sticky header height (day labels wrap on narrow columns).
  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const read = () => setHeaderH(el.offsetHeight);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Open on the whole hour before the first event, placed right under the
  // sticky header.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    const grid = colsRef.current;
    if (!el || !grid) return;
    const starts = tasks
      .filter((t) => days.includes(t.date) && t.start !== null)
      .map((t) => t.start!);
    const target = starts.length ? Math.floor((Math.min(...starts) - 15) / 60) * 60 : 8 * 60;
    const gridTop = grid.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop;
    el.scrollTop = Math.max(0, gridTop - (headerRef.current?.offsetHeight ?? 0) + Math.max(0, target) * PX_PER_MIN);
  }, [days[0], days.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const beginDrag = (e: React.PointerEvent, task: ScheduleTask, mode: DragState['mode']) => {
    if (e.button !== 0 || task.start === null || !colsRef.current) return;
    e.stopPropagation();
    const cols = colsRef.current;
    const rect = cols.getBoundingClientRect();
    const initial: DragState = {
      id: task.id,
      mode,
      grabOffset: (e.clientY - rect.top) / PX_PER_MIN - task.start,
      originX: e.clientX,
      originY: e.clientY,
      start: task.start,
      duration: task.duration,
      dayIdx: Math.max(0, days.indexOf(task.date)),
      moved: false,
    };
    dragRef.current = initial;

    const onMove = (ev: PointerEvent) => {
      const s = dragRef.current;
      if (!s) return;
      if (!s.moved && Math.hypot(ev.clientX - s.originX, ev.clientY - s.originY) < DRAG_THRESHOLD_PX)
        return;
      const r = cols.getBoundingClientRect();
      const pointerMin = (ev.clientY - r.top) / PX_PER_MIN;
      const next: DragState =
        s.mode === 'move'
          ? {
              ...s,
              moved: true,
              start: clamp(snap(pointerMin - s.grabOffset), 0, MINUTES_PER_DAY - s.duration),
              dayIdx: clamp(
                Math.floor(((ev.clientX - r.left) / r.width) * days.length),
                0,
                days.length - 1
              ),
            }
          : {
              ...s,
              moved: true,
              duration: clamp(snap(pointerMin), s.start + SNAP_MINUTES, MINUTES_PER_DAY) - s.start,
            };
      dragRef.current = next;
      setDrag(next);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      const s = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      if (!s) return;
      if (s.moved) onUpdateTask(s.id, { start: s.start, duration: s.duration, date: days[s.dayIdx] });
      else onOpenTask(task);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const hours = Array.from({ length: 24 }, (_, h) => h);

  return (
    <div
      ref={scrollRef}
      className="mc-list overflow-auto"
      style={{ maxHeight: headerH + VISIBLE_HOURS * HOUR_PX }}
    >
      {/* Pixel type is wide: each day column keeps >= ~116px (room for a
          two-line title and "-14:15"); narrower, the week scrolls sideways */}
      <div className={cn(days.length > 1 && 'min-w-[880px]')}>
      {/* Day Headers */}
      <div ref={headerRef} className="sticky top-0 z-20 flex border-b-2 border-mc-900 bg-mc-750">
        <div className="w-16 shrink-0 border-r-2 border-mc-900" />
        <div
          className="grid flex-1"
          style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}
        >
          {days.map((d) => {
            const isSelected = d === selectedDate;
            const isToday = d === today;
            return (
              <button
                key={d}
                type="button"
                onClick={() => onSelectDate(d)}
                className={cn(
                  'flex min-h-11 min-w-0 cursor-pointer flex-wrap items-center gap-x-2 border-l-2 border-mc-900 px-2 py-2 text-left first:border-l-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-mc-50',
                  isSelected ? 'mc-selected' : 'hover:bg-white/[0.06]'
                )}
              >
                <span
                  className={cn(
                    'text-base',
                    isToday ? 'text-mc-yellow' : 'text-mc-300'
                  )}
                >
                  {formatWeekdayShort(d)}
                </span>
                <span
                  className={cn(
                    'text-base',
                    isToday ? 'text-mc-yellow' : 'text-mc-50'
                  )}
                >
                  {dayOfMonth(d)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ALL DAY Strip */}
      <div className="flex border-b-2 border-mc-900 bg-mc-800">
        <div className="flex w-16 shrink-0 items-center justify-end border-r-2 border-mc-900 px-2 py-1 text-right text-base leading-5 text-mc-400">
          ALL DAY
        </div>
        <div
          className="grid flex-1"
          style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}
        >
          {days.map((d) => {
            const allDay = tasksOn(tasks, d).filter((t) => t.start === null);
            return (
              <div
                key={d}
                onClick={() => onCreateAt(d, null)}
                className="min-h-10 cursor-pointer border-l-2 border-mc-900 p-1 first:border-l-0"
              >
                {allDay.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenTask(t);
                    }}
                    style={markerStyle(t.color, t.done)}
                    className={cn(
                      'mb-1 block w-full truncate px-2 text-left text-base leading-5',
                      EVENT_CLASS,
                      t.done && 'text-mc-400 line-through'
                    )}
                  >
                    {t.title}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Hourly Grid */}
      <div className="relative flex" style={{ height: 24 * HOUR_PX }}>
        {/* Time Gutter */}
        <div className="w-16 shrink-0 border-r-2 border-mc-900 bg-mc-800">
          {hours.map((h) => (
            <div
              key={h}
              style={{ height: HOUR_PX }}
              className="pr-1 pt-[2px] text-right text-base leading-5 text-mc-300"
            >
              {/* label sits just under its hour line, so the sticky header never cuts it */}
              {`${pad(h)}:00`}
            </div>
          ))}
        </div>

        {/* Columns */}
        <div
          ref={colsRef}
          className="relative grid flex-1"
          style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}
        >
          {/* Horizontal hour lines */}
          <div className="pointer-events-none absolute inset-0">
            {hours.map((h) => (
              <div
                key={h}
                style={{ height: HOUR_PX }}
                className="border-b-2 border-mc-800"
              />
            ))}
          </div>

          {days.map((d, dayIdx) => {
            const placed = layoutDay(
              tasks
                .filter((t) => t.date === d && t.start !== null && t.id !== drag?.id)
                .concat(
                  drag && drag.dayIdx === dayIdx
                    ? tasks
                        .filter((t) => t.id === drag.id)
                        .map((t) => ({ ...t, start: drag.start, duration: drag.duration, date: d }))
                    : []
                )
            );

            return (
              <div
                key={d}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const mins = snap(clamp((e.clientY - rect.top) / PX_PER_MIN, 0, MINUTES_PER_DAY - 60));
                  onCreateAt(d, mins, 60);
                }}
                className={cn(
                  'relative border-l-2 border-mc-900 first:border-l-0',
                  d === selectedDate && 'bg-mc-700/30'
                )}
              >
                {placed.map(({ task, col, cols }) => {
                  const top = task.start! * PX_PER_MIN;
                  const height = Math.max(24, task.duration * PX_PER_MIN);
                  const widthPct = 100 / cols;
                  // content room: box (-4 margin) minus 2-unit frame and 1-unit padding.
                  // The toggle is the native 28px Ore checkbox: a 'start' event is
                  // title (20/40) + toggle row (28) flush, the time bottom-aligned.
                  const room = height - 12;
                  const titleLines = room >= 68 ? 2 : 1;
                  const timeMode: 'range' | 'start' | 'none' =
                    room >= 84 ? 'range' : room >= 48 ? 'start' : 'none';
                  const toggle = (
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateTask(task.id, { done: !task.done });
                      }}
                      aria-label={task.done ? 'Mark incomplete' : 'Mark complete'}
                      className={cn(
                        'mc-checkbox shrink-0 cursor-pointer',
                        task.done
                          ? 'mc-checkbox-checked'
                          : 'opacity-0 focus-visible:opacity-100 group-hover:opacity-100'
                      )}
                    />
                  );
                  return (
                    <div
                      key={task.id}
                      onPointerDown={(e) => beginDrag(e, task, 'move')}
                      title={`${task.title}, ${formatRange(task.start!, task.duration)}`}
                      style={{
                        top: top + 2,
                        height: height - 4,
                        left: `calc(${col * widthPct}% + 2px)`,
                        width: `calc(${widthPct}% - 4px)`,
                        ...markerStyle(task.color, task.done),
                      }}
                      className={cn(
                        'group absolute z-10 flex cursor-grab flex-col overflow-hidden py-[2px] pl-[6px] pr-[2px] select-none active:cursor-grabbing',
                        timeMode === 'range' && 'gap-1',
                        EVENT_CLASS
                      )}
                    >
                      {/* Title gets the full width; it wraps to two lines before it truncates */}
                      <div className="flex items-start justify-between gap-1">
                        <span
                          className={cn(
                            'min-w-0 break-words text-base leading-5',
                            titleLines === 2 ? 'line-clamp-2' : 'truncate',
                            task.done && 'text-mc-400 line-through'
                          )}
                        >
                          {task.title}
                        </span>
                        {timeMode === 'none' && room >= 28 && toggle}
                      </div>
                      {timeMode !== 'none' && (
                        <div className="flex items-end justify-between gap-1">
                          <span className="flex min-w-0 flex-wrap text-base leading-5 text-mc-300">
                            <span>{formatTime(task.start!)}</span>
                            {timeMode === 'range' && (
                              <span>-{formatTime((task.start! + task.duration) % MINUTES_PER_DAY)}</span>
                            )}
                          </span>
                          {toggle}
                        </div>
                      )}
                      {/* Resize handle */}
                      <div
                        onPointerDown={(e) => beginDrag(e, task, 'resize')}
                        className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize"
                      />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      </div>
    </div>
  );
};

/* ---------------- MonthGrid ---------------- */

const MonthGrid: React.FC<{
  cursor: string;
  today: string;
  selectedDate: string;
  tasks: ScheduleTask[];
  onSelectDate: (iso: string) => void;
  onOpenDay: (iso: string) => void;
  onCreateAt: (date: string, start: number | null) => void;
  onOpenTask: (task: ScheduleTask) => void;
}> = ({
  cursor,
  today,
  selectedDate,
  tasks,
  onSelectDate,
  onOpenDay,
  onCreateAt,
  onOpenTask,
}) => {
  const days = monthGridDays(cursor);
  return (
    <div className="flex flex-1 flex-col overflow-x-auto">
      <div className="flex min-w-[640px] flex-1 flex-col">
      <div className="grid grid-cols-7 border-b-2 border-mc-900 bg-mc-750">
        {days.slice(0, 7).map((d) => (
          <div
            key={d}
            className="truncate border-l-2 border-mc-900 px-2 py-3 text-base leading-5 text-mc-300 first:border-l-0"
          >
            {formatWeekdayShort(d)}
          </div>
        ))}
      </div>
      <div className="mc-list grid flex-1 grid-cols-7 grid-rows-6">
        {days.map((d) => {
          const inMonth = sameMonth(d, cursor);
          const dayTasks = tasksOn(tasks, d);
          return (
            <div
              key={d}
              onClick={() => onSelectDate(d)}
              onDoubleClick={() => onCreateAt(d, 9 * 60)}
              className={cn(
                'min-h-24 min-w-0 cursor-pointer border-b-2 border-l-2 border-mc-900 p-1 first:border-l-0',
                !inMonth && 'bg-mc-900 opacity-60',
                d === selectedDate && 'mc-selected'
              )}
            >
              <div className="mb-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenDay(d);
                  }}
                  className={cn(
                    'flex h-6 min-w-8 cursor-pointer items-center justify-center px-1 text-base leading-5',
                    d === today
                      ? 'bg-[#e1be7b] text-[#1e1418]'
                      : 'text-mc-200 hover:bg-mc-600 hover:text-mc-50'
                  )}
                >
                  {dayOfMonth(d)}
                </button>
              </div>
              <div className="space-y-1">
                {dayTasks.slice(0, 3).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenTask(t);
                    }}
                    style={markerStyle(t.color, t.done)}
                    className={cn(
                      'block w-full truncate px-2 text-left text-base leading-5',
                      EVENT_CLASS,
                      t.done && 'text-mc-400 line-through'
                    )}
                  >
                    {t.title}
                  </button>
                ))}
                {dayTasks.length > 3 && (
                  <p className="truncate px-1 text-base text-mc-300">
                    +{dayTasks.length - 3} more
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      </div>
    </div>
  );
};

/* ---------------- AgendaPanel & WeekInsights ---------------- */


const AgendaPanel: React.FC<{
  date: string;
  today: string;
  tasks: ScheduleTask[];
  onAdd: () => void;
  onOpenTask: (task: ScheduleTask) => void;
  onUpdateTask: (id: string, patch: Partial<ScheduleTask>) => void;
  onUpdateMany: (patches: { id: string; patch: Partial<ScheduleTask> }[]) => void;
}> = ({ date, today, tasks, onAdd, onOpenTask, onUpdateTask, onUpdateMany }) => {
  const dayTasks = tasksOn(tasks, date);
  const allDay = dayTasks.filter((t) => t.start === null);
  const timed = dayTasks.filter((t) => t.start !== null);
  const doneCount = dayTasks.filter((t) => t.done).length;

  const handleReorder = (ids: string[]) => {
    const slots = timed.map((t) => t.start!).sort((a, b) => a - b);
    onUpdateMany(ids.map((id, i) => ({ id, patch: { start: slots[i] } })));
  };

  const dayLabel =
    date === today
      ? 'Today'
      : date === addDays(today, 1)
        ? 'Tomorrow'
        : formatWeekdayLong(date);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 px-5 py-3">
        <div className="min-w-0">
          <p className="truncate text-base leading-5 text-mc-50">
            {dayLabel}
            <span className="text-mc-300">
              , {formatMonthDay(date)}
            </span>
          </p>
          <p className="mt-1 text-base leading-5 text-mc-300">
            {dayTasks.length === 0 ? 'Nothing planned' : `${dayTasks.length} planned · ${doneCount} done`}
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          aria-label="Add a task to this day"
          className="mc-button flex size-11 shrink-0 items-center justify-center"
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mc-separator-top" aria-hidden="true" />
      <div className="mc-list min-h-0 flex-1 overflow-y-auto px-5 py-3">
        {dayTasks.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-10 text-center">
            <span className="mc-slot flex size-11 items-center justify-center text-mc-300">
              <CalendarClock className="size-4" aria-hidden="true" />
            </span>
            <p className="mt-3 text-base text-mc-50">A free day</p>
            <p className="mt-1 text-base text-mc-300">
              Click the + button or any slot on the grid to schedule a task.
            </p>
          </div>
        ) : (
          <>
            {allDay.length > 0 && (
              <ul className="mb-2 space-y-2">
                {allDay.map((t) => (
                  <li key={t.id}>
                    <AgendaRow task={t} onOpenTask={onOpenTask} onUpdateTask={onUpdateTask} />
                  </li>
                ))}
              </ul>
            )}
            <MotionConfig reducedMotion="never">
              <Reorder.Group
                axis="y"
                values={timed.map((t) => t.id)}
                onReorder={handleReorder}
                className="space-y-2"
              >
                {timed.map((t) => (
                  <DraggableAgendaRow
                    key={t.id}
                    task={t}
                    onOpenTask={onOpenTask}
                    onUpdateTask={onUpdateTask}
                  />
                ))}
              </Reorder.Group>
            </MotionConfig>
            {timed.length > 1 && (
              <p className="mt-3 text-base leading-5 text-mc-400">
                Drag by the handle to reorder; tasks swap time slots.
              </p>
            )}
          </>
        )}
      </div>

      <WeekOverview date={date} today={today} tasks={tasks} />
    </div>
  );
};

const DraggableAgendaRow: React.FC<{
  task: ScheduleTask;
  onOpenTask: (task: ScheduleTask) => void;
  onUpdateTask: (id: string, patch: Partial<ScheduleTask>) => void;
}> = (props) => {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={props.task.id}
      dragListener={false}
      dragControls={controls}
      className="relative"
      whileDrag={{ scale: 1.02, zIndex: 10 }}
      transition={motionTransitions.springSnappy}
    >
      <AgendaRow {...props} onGrab={(e) => controls.start(e)} />
    </Reorder.Item>
  );
};

const AgendaRow: React.FC<{
  task: ScheduleTask;
  onOpenTask: (task: ScheduleTask) => void;
  onUpdateTask: (id: string, patch: Partial<ScheduleTask>) => void;
  onGrab?: (e: React.PointerEvent) => void;
}> = ({ task, onOpenTask, onUpdateTask, onGrab }) => {
  const color = TASK_COLORS[task.color ?? 'sky'];
  return (
    <div className="flex min-h-[52px] items-center gap-2 border-2 border-mc-900 bg-mc-800 px-1 py-1">
      {onGrab ? (
        <button
          type="button"
          onPointerDown={onGrab}
          aria-label={`Reorder ${task.title}`}
          className="flex h-11 w-6 shrink-0 cursor-grab touch-none items-center justify-center text-mc-400 hover:text-mc-50 active:cursor-grabbing"
        >
          <GripVertical className="size-4" aria-hidden="true" />
        </button>
      ) : (
        <span className="w-6 shrink-0" />
      )}
      <button
        type="button"
        onClick={() => onUpdateTask(task.id, { done: !task.done })}
        aria-label={task.done ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
        className={cn(
          'mc-checkbox shrink-0 cursor-pointer',
          task.done && 'mc-checkbox-checked'
        )}
      >
      </button>
      <button
        type="button"
        onClick={() => onOpenTask(task)}
        className="min-w-0 flex-1 cursor-pointer text-left"
      >
        <p
          className={cn(
            'truncate text-base leading-5 text-mc-50',
            task.done && 'text-mc-400 line-through'
          )}
        >
          {task.title}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-base leading-5 text-mc-300">
          <span className="size-2 shrink-0" style={{ backgroundColor: color.hex }} aria-hidden="true" />
          {task.start === null ? 'All day' : formatRange(task.start, task.duration)}
          {task.loggedMinutes ? (
            <span className="inline-flex items-center gap-1 text-base text-mc-aqua">
              <Timer className="size-4" aria-hidden="true" />
              {formatDuration(task.loggedMinutes)}
            </span>
          ) : null}
        </p>
      </button>
    </div>
  );
};

const WeekOverview: React.FC<{
  date: string;
  today: string;
  tasks: ScheduleTask[];
}> = ({ date, today, tasks }) => {
  const days = weekDays(date);
  const week = new Set(days);
  const inWeek = tasks.filter((t) => week.has(t.date));

  const counts = useMemo(() => {
    const statuses = [
      { id: 'todo', label: 'Not started', color: 'bg-mc-400', count: 0 },
      { id: 'doing', label: 'In progress', color: 'bg-[#89afff]', count: 0 },
      { id: 'late', label: 'Overdue', color: 'bg-[#ff8a8a]', count: 0 },
      { id: 'done', label: 'Completed', color: 'bg-[#e1be7b]', count: 0 },
    ];
    for (const t of inWeek) {
      if (t.done) statuses[3].count++;
      else if (t.overdue || t.date < today) statuses[2].count++;
      else if (t.loggedMinutes) statuses[1].count++;
      else statuses[0].count++;
    }
    return statuses;
  }, [inWeek, today]);

  return (
    <div className="border-t-2 border-mc-900 px-5 py-4">
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <p className="text-base leading-5 text-mc-50">Tasks overview</p>
          <p className="text-base leading-5 text-mc-300">
            {formatMonthDay(days[0])} –{' '}
            {sameMonth(days[0], days[6]) ? dayOfMonth(days[6]) : formatMonthDay(days[6])}
          </p>
        </div>
        <h3 className="mt-1 text-base font-normal leading-5 text-mc-300">Everything at a glance</h3>

        {/* Ore progress construction: framed #392a32 track, full-height flat segments */}
        <div className="mc-progress mt-3 flex gap-[2px]">
          {inWeek.length === 0 ? (
            <span className="h-full flex-1" />
          ) : (
            counts
              .filter((c) => c.count > 0)
              .map((c) => (
                <span
                  key={c.id}
                  className={cn(
                    'h-full min-w-2 transition-[flex-grow] duration-500 ease-out',
                    c.color
                  )}
                  style={{ flexGrow: c.count }}
                />
              ))
          )}
        </div>

        <ul className="mt-3">
          {counts.map((c, i) => (
            <li
              key={c.id}
              className={cn(
                'flex h-10 items-center gap-2 text-base text-mc-50',
                i > 0 && 'border-t-2 border-mc-800',
                !c.count && 'text-mc-400'
              )}
            >
              <span className={cn('size-2 shrink-0', c.color)} />
              <span className="flex-1 truncate">{c.label}</span>
              <span className="shrink-0 text-mc-300">
                {c.count} {c.count === 1 ? 'task' : 'tasks'}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

/* ---------------- TaskComposerModal ---------------- */

const TaskComposerModal: React.FC<{
  draft: { task?: ScheduleTask; date: string; start: number | null; duration?: number };
  onClose: () => void;
  onSave: (task: Omit<ScheduleTask, 'id'>) => void;
  onDelete?: () => void;
}> = ({ draft, onClose, onSave, onDelete }) => {
  const [title, setTitle] = useState(draft.task?.title ?? '');
  const [date, setDate] = useState(draft.task?.date ?? draft.date);
  const [start, setStart] = useState<number>(draft.task?.start ?? draft.start ?? 9 * 60);
  const [duration, setDuration] = useState<number>(draft.task?.duration ?? draft.duration ?? 60);
  const [color, setColor] = useState<ScheduleTaskColor>(draft.task?.color ?? 'sky');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      date,
      start,
      duration,
      done: draft.task?.done ?? false,
      color,
      loggedMinutes: draft.task?.loggedMinutes,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-mc-950/50 p-4"
    >
      <motion.form
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={motionTransitions.springSnappy}
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label={draft.task ? 'Edit task' : 'Schedule task'}
        className="mc-popup-frame w-full max-w-lg overflow-hidden text-mc-50"
      >
        {/* Ore popup header: title centred left of the seamless close */}
        <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] py-[6px] pl-[14px] pr-[14px]">
          <h3 className="min-w-0 flex-[1_0_0] truncate text-center text-base font-normal leading-5 text-mc-50">
            {draft.task ? 'Edit task' : 'Schedule task'}
          </h3>
          <span className="inline-flex shrink-0 items-center gap-[8px]">
            <button type="button" onClick={onClose} aria-label="Close" className="mc-cross-button" />
          </span>
        </div>

        <div className="mc-popup-body space-y-5">
          <label className="block text-base leading-5 text-mc-300">
            Title
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title (e.g. System design)"
              className="mc-field mt-2 h-[46px] w-full px-3 text-base outline-none placeholder:text-mc-300"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)_minmax(0,2fr)]">
            <label className="block text-base leading-5 text-mc-300">
              Date
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mc-field mt-2 h-[46px] w-full min-w-0 px-3 text-base outline-none [color-scheme:dark]"
              />
            </label>
            <label className="block text-base leading-5 text-mc-300">
              Start
              <input
                type="time"
                value={formatTime(start)}
                onChange={(e) => {
                  const [h, m] = e.target.value.split(':').map(Number);
                  setStart(h * 60 + m);
                }}
                className="mc-field mt-2 h-[46px] w-full min-w-0 px-3 text-base outline-none [color-scheme:dark]"
              />
            </label>
            <label className="block text-base leading-5 text-mc-300">
              Duration (m)
              <input
                type="number"
                min={15}
                step={15}
                value={duration}
                onChange={(e) => setDuration(Math.max(15, Number(e.target.value)))}
                className="mc-field mt-2 h-[46px] w-full min-w-0 px-3 text-base outline-none [color-scheme:dark]"
              />
            </label>
          </div>

          <div>
            <p id="schedule-task-colour" className="text-base leading-5 text-mc-300">
              Colour <span className="text-mc-50">{TASK_COLORS[color].label}</span>
            </p>
            {/* Ore selectable buttons, joined; the chosen colour is the current
                (sunk gold) button. White is keyboard focus only. */}
            <div role="radiogroup" aria-labelledby="schedule-task-colour" className="mt-2 flex flex-wrap items-center pb-[2px] pl-[4px] pr-[2px] pt-[4px]">
              {COLOR_ORDER.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={color === c}
                  onClick={() => setColor(c)}
                  aria-label={TASK_COLORS[c].label}
                  title={TASK_COLORS[c].label}
                  className={cn(
                    'mc-button mc-selectable grid size-[54px] shrink-0 cursor-pointer place-items-center px-0 -ml-[2px] -mt-[2px]',
                    color === c ? 'mc-button-current' : 'mc-button-general'
                  )}
                >
                  <span className="block size-6 shadow-[0_0_0_2px_#120c10]" style={{ backgroundColor: TASK_COLORS[c].hex }} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Ore action strip: destructive left, Cancel stone, one gold Save */}
        <div className="mc-popup-actions flex flex-wrap items-center justify-between gap-2 p-2">
          {onDelete ? (
            <button
              type="button"
              onClick={onDelete}
              className="mc-button mc-button-destructive inline-flex h-[52px] items-center gap-2 whitespace-nowrap px-3 text-base"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="mc-button mc-button-general h-[52px] min-w-[120px] whitespace-nowrap px-3 text-base"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="mc-button mc-button-colored h-[52px] min-w-[120px] whitespace-nowrap px-3 text-base"
            >
              Save
            </button>
          </div>
        </div>
      </motion.form>
    </motion.div>
  );
};