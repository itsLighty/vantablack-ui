'use client';

import React, { useState, useRef, useId, useLayoutEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export type TooltipSide = 'top' | 'right' | 'bottom' | 'left';
export type TooltipAlign = 'start' | 'center' | 'end';

export interface DirectionalTooltipProps {
  /** Trigger element(s) */
  children: React.ReactElement;
  /** Tooltip content */
  content: React.ReactNode;
  /** Preferred side; may be flipped if there's no space (auto by default) */
  side?: TooltipSide;
  /** Alignment along the side */
  align?: TooltipAlign;
  /** Delay before showing, in ms */
  delayDuration?: number;
  /** Whether to show an arrow */
  showArrow?: boolean;
  /** Offset from the trigger in px */
  offset?: number;
  className?: string;
  /** Force the tooltip to always be visible (for design previews) */
  forceOpen?: boolean;
}

const sideTransform: Record<TooltipSide, { x: number; y: number }> = {
  top: { x: 0, y: 8 },
  right: { x: -8, y: 0 },
  bottom: { x: 0, y: -8 },
  left: { x: 8, y: 0 },
};

const opposite: Record<TooltipSide, TooltipSide> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

/* Ore tooltip tail: the asymmetric 3-step pixel pointer (6×4 units). Its first
   row lies on the bubble's outline so the bubble face flows into the tail
   seamlessly. Drawn per side (transposed / flipped), never rotated.
   O = #1e1e1f outline, F = bubble face. Base map = tail under the bubble. */
const TAIL_DOWN = ['OFFFFO', 'OOOFFO', '..OOOO', '....OO'];
const U = 2; // one Ore unit in CSS px
const TAIL_DEPTH = TAIL_DOWN.length - 1; // units the tail reaches past the bubble
const TAIL_LEN = TAIL_DOWN[0].length * U; // tail size along the bubble edge (px)
const EDGE = 8; // keep the bubble this far inside the viewport / preview
const MAX_W = 320; // Ore tooltip max width

function tailMap(side: TooltipSide): string[] {
  const down = TAIL_DOWN;
  if (side === 'top') return down;
  if (side === 'bottom') return [...down].reverse();
  // transpose: rows become columns (tail points sideways)
  const t = down[0].split('').map((_, x) => down.map((row) => row[x]).join(''));
  if (side === 'left') return t; // bubble left of trigger → tail on its right edge
  return t.map((row) => row.split('').reverse().join(''));
}

const tailPos = (side: TooltipSide, at: number): React.CSSProperties =>
  side === 'top'
    ? { top: `calc(100% - ${U}px)`, left: at }
    : side === 'bottom'
      ? { bottom: `calc(100% - ${U}px)`, left: at }
      : side === 'left'
        ? { left: `calc(100% - ${U}px)`, top: at }
        : { right: `calc(100% - ${U}px)`, top: at };

function OreTail({ side, at }: { side: TooltipSide; at: number }) {
  const map = tailMap(side);
  const w = map[0].length * U;
  const h = map.length * U;
  return (
    <svg
      aria-hidden="true"
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="pointer-events-none absolute"
      style={tailPos(side, at)}
      shapeRendering="crispEdges"
    >
      {map.flatMap((row, y) =>
        row.split('').map((c, x) =>
          c === '.' ? null : (
            <rect key={`${x}-${y}`} x={x * U} y={y * U} width={U} height={U} fill={c === 'O' ? '#1e1e1f' : '#48494a'} />
          )
        )
      )}
    </svg>
  );
}

/** Visible box for the tooltip: the viewport, clipped by any scroll/clip ancestor (e.g. a preview). */
function visibleBounds(el: HTMLElement) {
  let top = 0, left = 0, right = window.innerWidth, bottom = window.innerHeight;
  for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
    const cs = getComputedStyle(a);
    if (/(hidden|clip|auto|scroll)/.test(cs.overflowX + cs.overflowY)) {
      const r = a.getBoundingClientRect();
      top = Math.max(top, r.top);
      left = Math.max(left, r.left);
      right = Math.min(right, r.right);
      bottom = Math.min(bottom, r.bottom);
    }
  }
  return { top: top + EDGE, left: left + EDGE, right: right - EDGE, bottom: bottom - EDGE };
}

type Placement = { side: TooltipSide; left: number; top: number; tail: number; maxW: number };

/**
 * DirectionalTooltip — Appears from the direction it originates.
 * The tooltip starts a small distance outside the trigger in its preferred
 * direction and springs inward, so the user perceives it as materializing
 * from the trigger toward the content.
 * Ore edition: mc-tooltip bubble with the 3-step pixel tail; long text wraps
 * inside a 320px max width, and the tooltip flips to the opposite side (and
 * slides along it) when it would leave the viewport or the clipping preview.
 * Positions are snapped to whole pixels so the pixel font stays crisp.
 */
export const DirectionalTooltip: React.FC<DirectionalTooltipProps> = ({
  children,
  content,
  side = 'top',
  align = 'center',
  delayDuration = 150,
  showArrow = true,
  offset = 8,
  className,
  forceOpen = false,
}) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const id = useId();

  const handleOpen = () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setOpen(true), delayDuration);
  };
  const handleClose = () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    setOpen(false);
  };

  // Clone the trigger and wire ref + hover handlers
  const trigger = React.cloneElement(children, {
    ref: (node: HTMLElement | null) => {
      triggerRef.current = node;
      // forward existing ref if any
      const existingRef = (children as any).ref;
      if (typeof existingRef === 'function') existingRef(node);
      else if (existingRef && 'current' in existingRef) {
        (existingRef as any).current = node;
      }
    },
    onMouseEnter: (e: React.MouseEvent) => {
      handleOpen();
      (children.props as any).onMouseEnter?.(e);
    },
    onMouseLeave: (e: React.MouseEvent) => {
      handleClose();
      (children.props as any).onMouseLeave?.(e);
    },
    onFocus: (e: React.FocusEvent) => {
      handleOpen();
      (children.props as any).onFocus?.(e);
    },
    onBlur: (e: React.FocusEvent) => {
      handleClose();
      (children.props as any).onBlur?.(e);
    },
    'aria-describedby': open ? id : undefined,
  } as any);

  const isOpen = open || forceOpen;
  const wrapRef = useRef<HTMLSpanElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<Placement | null>(null);

  useLayoutEffect(() => {
    if (!isOpen) {
      setPlace(null);
      return;
    }
    const compute = () => {
      const trig = triggerRef.current;
      const wrap = wrapRef.current;
      const bubble = measureRef.current;
      if (!trig || !wrap || !bubble) return;
      const b = visibleBounds(wrap);
      const baseMax = Math.max(120, Math.min(MAX_W, Math.floor(b.right - b.left)));
      const measure = (mw: number) => {
        bubble.style.maxWidth = `${mw}px`;
        return { w: bubble.offsetWidth, h: bubble.offsetHeight };
      };
      const t = trig.getBoundingClientRect();
      const o = wrap.getBoundingClientRect();
      const gap = offset + (showArrow ? TAIL_DEPTH * U : 0);
      const room: Record<TooltipSide, number> = {
        top: t.top - gap - b.top,
        bottom: b.bottom - (t.bottom + gap),
        left: t.left - gap - b.left,
        right: b.right - (t.right + gap),
      };
      const horizontal = (sd: TooltipSide) => sd === 'left' || sd === 'right';
      // preferred side, then the opposite one, then the perpendicular pair
      const order: TooltipSide[] = horizontal(side)
        ? [side, opposite[side], 'top', 'bottom']
        : [side, opposite[side], 'right', 'left'];
      let pick: { sd: TooltipSide; maxW: number; w: number; h: number } | null = null;
      for (const cand of order) {
        let mw = baseMax;
        let { w, h } = measure(mw);
        if (horizontal(cand)) {
          const avail = Math.floor(room[cand]);
          if (avail < Math.min(w, 120)) continue;
          if (w > avail) {
            // narrower bubble: wrap into the room beside the trigger
            mw = avail;
            ({ w, h } = measure(mw));
          }
          if (h > b.bottom - b.top) continue;
        } else if (h > room[cand]) continue;
        pick = { sd: cand, maxW: mw, w, h };
        break;
      }
      if (!pick) {
        const sd = room[opposite[side]] > room[side] ? opposite[side] : side;
        pick = { sd, maxW: baseMax, ...measure(baseMax) };
      }
      const { sd, maxW, w, h } = pick;

      const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, Math.max(lo, hi)));
      let x: number;
      let y: number;
      let tail: number;
      if (sd === 'top' || sd === 'bottom') {
        x = align === 'start' ? t.left : align === 'end' ? t.right - w : t.left + (t.width - w) / 2;
        x = Math.round(clamp(x, b.left, b.right - w));
        y = Math.round(sd === 'top' ? t.top - gap - h : t.bottom + gap);
        tail = Math.round(clamp(t.left + t.width / 2 - TAIL_LEN / 2 - x, 2 * U, w - TAIL_LEN - 2 * U));
      } else {
        y = align === 'start' ? t.top : align === 'end' ? t.bottom - h : t.top + (t.height - h) / 2;
        y = Math.round(clamp(y, b.top, b.bottom - h));
        x = Math.round(sd === 'left' ? t.left - gap - w : t.right + gap);
        tail = Math.round(clamp(t.top + t.height / 2 - TAIL_LEN / 2 - y, 2 * U, h - TAIL_LEN - 2 * U));
      }
      // whole screen pixels for the bubble (relative to the wrapper)
      const next = { side: sd, left: x - o.left, top: y - o.top, tail, maxW };
      setPlace((prev) =>
        prev && prev.side === next.side && prev.left === next.left && prev.top === next.top && prev.tail === next.tail && prev.maxW === next.maxW
          ? prev
          : next
      );
    };
    compute();
    window.addEventListener('resize', compute);
    window.addEventListener('scroll', compute, true);
    return () => {
      window.removeEventListener('resize', compute);
      window.removeEventListener('scroll', compute, true);
    };
  }, [isOpen, side, align, offset, showArrow, content]);

  const actual = place?.side ?? side;
  const offsetT = sideTransform[actual];
  // Ore tooltip bubble: #48494a face, 1-unit outline, stepped corners; wraps at 320px
  const bubbleCls = cn('mc-tooltip w-max max-w-[320px] whitespace-normal break-words text-base text-[#ffffff]', className);

  return (
    <span ref={wrapRef} className="relative inline-flex">
      {trigger}
      {isOpen && (
        // hidden twin, measured to decide side and position before paint
        <div
          ref={measureRef}
          aria-hidden="true"
          className={cn(bubbleCls, 'pointer-events-none invisible absolute left-0 top-0')}
        >
          {content}
        </div>
      )}
      <AnimatePresence>
        {isOpen && place && (
          <motion.div
            key={actual}
            id={id}
            role="tooltip"
            initial={{ opacity: 0, x: offsetT.x, y: offsetT.y }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: offsetT.x * 0.5, y: offsetT.y * 0.5 }}
            transition={motionTransitions.springSnappy}
            className="pointer-events-none absolute z-50"
            style={{ left: place.left, top: place.top }}
          >
            <div className={bubbleCls} style={{ maxWidth: place.maxW }}>
              {content}
            </div>
            {showArrow && <OreTail side={actual} at={place.tail} />}
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
};
