'use client';

import React, { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';
import { useMotionHold } from '../../lib/motion-hold';

/* -----------------------------------------------------------------------------
   Ore scroll area: native scrolling (wheel, touch, keyboard, scroll anchoring)
   in a focusable viewport, with the native bars hidden and Ore bars drawn
   beside it. Track: 2px #120c10 frame around a #1a1216 well. Thumb: raised
   plum (#45343d face, light top-left bevel, #58464f stroke, 4px ledge) that
   turns gold while hovered or dragged. Everything sits on the 2px grid.
   --------------------------------------------------------------------------- */

export type ScrollAreaOrientation = 'vertical' | 'horizontal' | 'both';
export type ScrollAreaType = 'always' | 'hover' | 'scroll';

export interface ScrollAreaProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onScroll' | 'aria-label' | 'aria-labelledby'> {
  children?: React.ReactNode;
  /** Which bars to draw. Default 'vertical'. */
  orientation?: ScrollAreaOrientation;
  /** When the bars show: always, on hover/focus/scroll, or only while scrolling. Default 'hover'. */
  type?: ScrollAreaType;
  /** Maximum height of the viewport (number = px). */
  maxHeight?: number | string;
  /** Fixed height of the viewport (number = px). */
  height?: number | string;
  /** Draw Ore step buttons (pixel chevrons) at both ends of each bar. */
  steppers?: boolean;
  /** Distance in px a step button scrolls. Default 40. */
  step?: number;
  /** For type 'scroll': ms the bars stay after scrolling stops. Default 900. */
  scrollHideDelay?: number;
  /** Accessible name of the scrollable region. Default 'Scrollable content'. */
  'aria-label'?: string;
  /** Id of an element that names the scrollable region (overrides aria-label). */
  'aria-labelledby'?: string;
  /** Extra classes for the scrolling viewport (padding goes here). */
  viewportClassName?: string;
  /** Ref to the scrolling viewport element. */
  viewportRef?: React.Ref<HTMLDivElement>;
  /** Scroll events of the viewport. */
  onScroll?: React.UIEventHandler<HTMLDivElement>;
  /** Skip the bar fade (also automatic with reduced motion / Pause animations). */
  paused?: boolean;
}

type Axis = 'y' | 'x';
interface AxisMetrics {
  overflow: boolean;
  size: number;
  offset: number;
}

const TRACK = 20; // 2px frame + 16px well + 2px frame
const STEPPER = 16;
const MIN_THUMB = 24;
const EMPTY: AxisMetrics = { overflow: false, size: 0, offset: 0 };
const snap = (n: number) => Math.round(n / 2) * 2;

function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (!ref) return;
  if (typeof ref === 'function') ref(value);
  else (ref as React.MutableRefObject<T | null>).current = value;
}

function sameMetrics(a: AxisMetrics, b: AxisMetrics) {
  return a.overflow === b.overflow && a.size === b.size && a.offset === b.offset;
}

/** Raised Ore thumb: plum at rest, gold while hovered or dragged. */
function thumbStyle(axis: Axis, active: boolean): React.CSSProperties {
  const face = active ? '#e1be7b' : '#45343d';
  const stroke = active ? '#c9a463' : '#58464f';
  const light = active ? 'rgb(255 255 255 / 0.35)' : 'rgb(255 255 255 / 0.3)';
  const ledge = active ? '#8a6a36' : '#261a21';
  return {
    backgroundColor: face,
    borderStyle: 'solid',
    borderColor: '#120c10',
    borderWidth: axis === 'y' ? '2px 0' : '0 2px',
    boxShadow: `inset 0 -4px 0 ${ledge}, inset 0 -6px 0 ${stroke}, inset -2px 0 0 ${stroke}, inset 2px 2px 0 ${light}`,
  };
}

/** 5×3-pixel Ore chevron (2px per art pixel). */
const CHEVRONS = {
  up: 'M2 0h1v1H2zM1 1h3v1H1zM0 2h5v1H0z',
  down: 'M0 0h5v1H0zM1 1h3v1H1zM2 2h1v1H2z',
  left: 'M0 2h1v1H0zM1 1h1v3H1zM2 0h1v5H2z',
  right: 'M0 0h1v5H0zM1 1h1v3H1zM2 2h1v1H2z',
} as const;

function StepChevron({ dir }: { dir: keyof typeof CHEVRONS }) {
  const vertical = dir === 'up' || dir === 'down';
  return (
    <svg
      width={vertical ? 10 : 6}
      height={vertical ? 6 : 10}
      viewBox={vertical ? '0 0 5 3' : '0 0 3 5'}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="block"
    >
      <path d={CHEVRONS[dir]} />
    </svg>
  );
}

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  {
    children,
    orientation = 'vertical',
    type = 'hover',
    maxHeight,
    height,
    steppers = false,
    step = 40,
    scrollHideDelay = 900,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    viewportClassName,
    viewportRef,
    onScroll,
    paused = false,
    className,
    style,
    onPointerEnter,
    onPointerLeave,
    ...rest
  },
  ref
) {
  const hold = useMotionHold(paused);
  const wantY = orientation !== 'horizontal';
  const wantX = orientation !== 'vertical';

  const viewport = useRef<HTMLDivElement | null>(null);
  const content = useRef<HTMLDivElement | null>(null);
  const rails = useRef<Record<Axis, HTMLDivElement | null>>({ x: null, y: null });
  const bars = useRef<Record<Axis, HTMLDivElement | null>>({ x: null, y: null });

  const [my, setMy] = useState<AxisMetrics>(EMPTY);
  const [mx, setMx] = useState<AxisMetrics>(EMPTY);
  const [hovering, setHovering] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [focusVisible, setFocusVisible] = useState(false);
  const [dragging, setDragging] = useState<Axis | null>(null);
  const [thumbHover, setThumbHover] = useState<Axis | null>(null);
  const [barHover, setBarHover] = useState(false);

  const frame = useRef(0);
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const repeat = useRef<{ delay?: ReturnType<typeof setTimeout>; every?: ReturnType<typeof setInterval> }>({});

  /** Thumb geometry straight from the DOM. */
  const readAxis = useCallback((axis: Axis): AxisMetrics => {
    const vp = viewport.current;
    if (!vp) return EMPTY;
    const client = axis === 'y' ? vp.clientHeight : vp.clientWidth;
    const total = axis === 'y' ? vp.scrollHeight : vp.scrollWidth;
    const pos = axis === 'y' ? vp.scrollTop : Math.abs(vp.scrollLeft);
    if (total - client <= 1) return EMPTY;
    const rail = rails.current[axis];
    const len = rail ? (axis === 'y' ? rail.clientHeight : rail.clientWidth) : 0;
    if (len <= 0) return { overflow: true, size: 0, offset: 0 };
    const size = Math.min(len, Math.max(MIN_THUMB, snap((client / total) * len)));
    const offset = snap(Math.min(len - size, Math.max(0, (pos / (total - client)) * (len - size))));
    return { overflow: true, size, offset };
  }, []);

  const measure = useCallback(() => {
    if (wantY) {
      const next = readAxis('y');
      setMy((prev) => (sameMetrics(prev, next) ? prev : next));
    }
    if (wantX) {
      const next = readAxis('x');
      setMx((prev) => (sameMetrics(prev, next) ? prev : next));
    }
  }, [readAxis, wantX, wantY]);

  const scheduleMeasure = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(measure);
  }, [measure]);

  // Re-measure once the bars (and their rails) exist, so the thumb gets its length.
  useLayoutEffect(() => {
    measure();
  }, [measure, my.overflow, mx.overflow, steppers]);

  useEffect(() => {
    const vp = viewport.current;
    if (!vp || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(vp);
    if (content.current) ro.observe(content.current);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [scheduleMeasure]);

  useEffect(() => {
    const r = repeat.current;
    return () => {
      clearTimeout(scrollTimer.current);
      clearTimeout(r.delay);
      clearInterval(r.every);
    };
  }, []);

  // Wheel over a bar scrolls the viewport (bars sit outside it).
  useEffect(() => {
    const handlers: Array<[HTMLDivElement, (e: WheelEvent) => void]> = [];
    (['y', 'x'] as Axis[]).forEach((axis) => {
      const bar = bars.current[axis];
      if (!bar) return;
      const fn = (e: WheelEvent) => {
        const vp = viewport.current;
        if (!vp) return;
        const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? (axis === 'y' ? vp.clientHeight : vp.clientWidth) : 1;
        const delta = (axis === 'y' ? e.deltaY : e.deltaX || e.deltaY) * unit;
        const before = axis === 'y' ? vp.scrollTop : vp.scrollLeft;
        if (axis === 'y') vp.scrollTop += delta;
        else vp.scrollLeft += delta;
        const after = axis === 'y' ? vp.scrollTop : vp.scrollLeft;
        if (after !== before) e.preventDefault();
      };
      bar.addEventListener('wheel', fn, { passive: false });
      handlers.push([bar, fn]);
    });
    return () => handlers.forEach(([bar, fn]) => bar.removeEventListener('wheel', fn));
  }, [my.overflow, mx.overflow]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    onScroll?.(e);
    scheduleMeasure();
    setScrolling(true);
    clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(() => setScrolling(false), scrollHideDelay);
  };

  const scrollByAxis = (axis: Axis, delta: number) => {
    const vp = viewport.current;
    if (!vp) return;
    if (axis === 'y') vp.scrollTop += delta;
    else vp.scrollLeft += delta;
  };

  const stopRepeat = () => {
    clearTimeout(repeat.current.delay);
    clearInterval(repeat.current.every);
    repeat.current = {};
  };

  /** Run `tick` now, then repeat while the pointer is held (Ore press-and-hold). */
  const startRepeat = (tick: () => boolean | void, every = 60) => {
    stopRepeat();
    if (tick() === false) return;
    repeat.current.delay = setTimeout(() => {
      repeat.current.every = setInterval(() => {
        if (tick() === false) stopRepeat();
      }, every);
    }, 350);
  };

  /* --------------------------------------------------------- thumb drag */
  const drag = useRef<{ axis: Axis; start: number; scroll: number; ratio: number } | null>(null);

  const onThumbDown = (axis: Axis) => (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const vp = viewport.current;
    const rail = rails.current[axis];
    const m = axis === 'y' ? my : mx;
    if (!vp || !rail) return;
    const len = axis === 'y' ? rail.clientHeight : rail.clientWidth;
    const range = axis === 'y' ? vp.scrollHeight - vp.clientHeight : vp.scrollWidth - vp.clientWidth;
    const free = Math.max(1, len - m.size);
    drag.current = {
      axis,
      start: axis === 'y' ? e.clientY : e.clientX,
      scroll: axis === 'y' ? vp.scrollTop : vp.scrollLeft,
      ratio: range / free,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDragging(axis);
  };

  const onThumbMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const vp = viewport.current;
    if (!d || !vp) return;
    const pos = d.axis === 'y' ? e.clientY : e.clientX;
    const next = d.scroll + (pos - d.start) * d.ratio;
    if (d.axis === 'y') vp.scrollTop = next;
    else vp.scrollLeft = next;
  };

  const onThumbUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    drag.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    setDragging(null);
  };

  /* ------------------------------------------------- track click = page */
  const onRailDown = (axis: Axis) => (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || e.target !== e.currentTarget) return;
    e.preventDefault();
    const rail = e.currentTarget;
    const pointer = axis === 'y' ? e.clientY : e.clientX;
    rail.setPointerCapture?.(e.pointerId);
    startRepeat(() => {
      const vp = viewport.current;
      if (!vp) return false;
      const rect = rail.getBoundingClientRect();
      const at = pointer - (axis === 'y' ? rect.top : rect.left);
      const m = readAxis(axis);
      if (at >= m.offset && at <= m.offset + m.size) return false; // thumb reached the pointer
      const page = (axis === 'y' ? vp.clientHeight : vp.clientWidth) * 0.875;
      scrollByAxis(axis, at < m.offset ? -page : page);
    }, 90);
  };

  const onStepDown = (axis: Axis, dir: -1 | 1) => (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    startRepeat(() => scrollByAxis(axis, dir * step));
  };

  /* ----------------------------------------------------------- visibility */
  const showBars =
    type === 'always' ||
    dragging !== null ||
    barHover ||
    scrolling ||
    (type === 'hover' && (hovering || focusVisible));

  const onFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    let fv = false;
    try {
      fv = e.currentTarget.matches(':focus-visible');
    } catch {
      fv = true;
    }
    setFocusVisible(fv);
  };

  const setViewport = (el: HTMLDivElement | null) => {
    viewport.current = el;
    setRef(viewportRef, el);
  };

  const sizeStyle = (v: number | string | undefined) => (typeof v === 'number' ? `${v}px` : v);
  const showY = wantY && my.overflow;
  const showX = wantX && mx.overflow;
  const fade: React.CSSProperties = {
    opacity: showBars ? 1 : 0,
    transition: hold ? 'none' : 'opacity 150ms steps(3, end)',
  };

  const renderBar = (axis: Axis) => {
    const m = axis === 'y' ? my : mx;
    const active = dragging === axis || thumbHover === axis;
    const vertical = axis === 'y';
    const stepper = (dir: -1 | 1) => (
      <div
        className={cn(
          'flex shrink-0 cursor-pointer items-center justify-center text-[#fbf9de] hover:bg-[rgb(255_255_255/0.1)] active:text-[#e1be7b]',
          vertical ? 'h-4 w-full' : 'h-full w-4'
        )}
        style={
          vertical
            ? { height: STEPPER, [dir < 0 ? 'borderBottom' : 'borderTop']: '2px solid #120c10' }
            : { width: STEPPER, [dir < 0 ? 'borderRight' : 'borderLeft']: '2px solid #120c10' }
        }
        onPointerDown={onStepDown(axis, dir)}
        onPointerUp={stopRepeat}
        onPointerCancel={stopRepeat}
        data-vb-scroll-step={dir < 0 ? 'back' : 'forward'}
      >
        <StepChevron dir={vertical ? (dir < 0 ? 'up' : 'down') : dir < 0 ? 'left' : 'right'} />
      </div>
    );
    return (
      <div
        ref={(el) => {
          bars.current[axis] = el;
        }}
        aria-hidden="true"
        data-vb-scrollbar={vertical ? 'vertical' : 'horizontal'}
        className={cn('flex touch-none select-none', vertical ? 'flex-col' : 'flex-row')}
        style={{
          gridColumn: vertical ? 2 : 1,
          gridRow: vertical ? 1 : 2,
          [vertical ? 'width' : 'height']: TRACK,
          background: '#1a1216',
          border: '2px solid #120c10',
          boxShadow: 'inset 0 2px 0 #171014',
          ...fade,
        }}
        onPointerEnter={() => setBarHover(true)}
        onPointerLeave={() => setBarHover(false)}
      >
        {steppers && stepper(-1)}
        <div
          ref={(el) => {
            rails.current[axis] = el;
          }}
          className="relative min-h-0 min-w-0 flex-1"
          onPointerDown={onRailDown(axis)}
          onPointerUp={stopRepeat}
          onPointerCancel={stopRepeat}
        >
          {m.size > 0 && (
            <div
              data-vb-scroll-thumb={vertical ? 'vertical' : 'horizontal'}
              data-state={dragging === axis ? 'dragging' : thumbHover === axis ? 'hover' : 'idle'}
              className="absolute left-0 top-0 cursor-grab active:cursor-grabbing"
              style={{
                ...thumbStyle(axis, active),
                [vertical ? 'width' : 'height']: '100%',
                [vertical ? 'height' : 'width']: m.size,
                transform: vertical ? `translateY(${m.offset}px)` : `translateX(${m.offset}px)`,
              }}
              onPointerDown={onThumbDown(axis)}
              onPointerMove={onThumbMove}
              onPointerUp={onThumbUp}
              onPointerCancel={onThumbUp}
              onPointerEnter={() => setThumbHover(axis)}
              onPointerLeave={() => setThumbHover((h) => (h === axis ? null : h))}
            />
          )}
        </div>
        {steppers && stepper(1)}
      </div>
    );
  };

  return (
    <div
      ref={ref}
      data-vb-scroll-area=""
      data-type={type}
      className={cn('relative grid min-w-0', className)}
      style={{
        gridTemplateColumns: showY ? `minmax(0, 1fr) ${TRACK}px` : 'minmax(0, 1fr)',
        gridTemplateRows: showX ? `minmax(0, 1fr) ${TRACK}px` : 'minmax(0, 1fr)',
        outline: focusVisible ? '2px solid #fbf9de' : undefined,
        outlineOffset: 0,
        ...style,
      }}
      onPointerEnter={(e) => {
        setHovering(true);
        onPointerEnter?.(e);
      }}
      onPointerLeave={(e) => {
        setHovering(false);
        onPointerLeave?.(e);
      }}
      {...rest}
    >
      <div
        ref={setViewport}
        data-vb-scroll-viewport=""
        role="region"
        aria-label={ariaLabelledBy ? undefined : ariaLabel ?? 'Scrollable content'}
        aria-labelledby={ariaLabelledBy}
        tabIndex={showX || showY ? 0 : undefined}
        className={cn(
          'min-h-0 min-w-0 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          viewportClassName
        )}
        style={{
          gridColumn: 1,
          gridRow: 1,
          overflowY: wantY ? 'auto' : 'hidden',
          overflowX: wantX ? 'auto' : 'hidden',
          maxHeight: sizeStyle(maxHeight),
          height: sizeStyle(height),
        }}
        onScroll={handleScroll}
        onFocus={onFocus}
        onBlur={() => setFocusVisible(false)}
      >
        <div ref={content} style={wantX ? { display: 'table', minWidth: '100%' } : undefined}>
          {children}
        </div>
      </div>
      {showY && renderBar('y')}
      {showX && renderBar('x')}
      {showX && showY && (
        <div aria-hidden="true" style={{ gridColumn: 2, gridRow: 2, background: '#120c10', ...fade }} />
      )}
    </div>
  );
});

/** Alias: the same Ore scroll area under its other common name. */
export const Scrollbar = ScrollArea;
export type ScrollbarProps = ScrollAreaProps;

export default ScrollArea;
