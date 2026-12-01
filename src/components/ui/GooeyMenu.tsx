'use client';

import React, { useState, useRef, useEffect, useLayoutEffect, useId, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface GooeyMenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** List of menu item labels */
  options?: string[];
  /** Controlled active/selected item */
  value?: string;
  /** Initial selected option if uncontrolled */
  defaultValue?: string;
  /** Controlled open state */
  open?: boolean;
  /** Initial open state if uncontrolled */
  defaultOpen?: boolean;
  /** Callback fired when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Callback fired when an option is selected */
  onSelect?: (option: string, index: number) => void;
  /** Pixel width of the panel and the default trigger (default: 300) */
  width?: number;
  /** Non-interactive content for an optional custom trigger button */
  trigger?: React.ReactNode;
  /** Accessible name for a custom trigger (default: 'Toggle menu') */
  triggerLabel?: string;
  /** Custom trigger dimensions, padding, and corner shape */
  triggerClassName?: string;
  /** Inline styles for the trigger button */
  triggerStyle?: React.CSSProperties;
  /** Logical panel alignment relative to the trigger (default: 'start') */
  align?: 'start' | 'center' | 'end';
  /** Additional classes for all options or individual actions */
  optionClassName?: string | ((option: string, index: number) => string | undefined);
  /** Title in the popup's Ore header strip (default: 'Menu') */
  menuTitle?: string;
  /** Additional container styling */
  className?: string;
}

const DEFAULT_OPTIONS = ['Home', 'About', 'Projects', 'Contact', 'Book a call', 'Follow us'];

// Ore geometry (1 unit = 2px): a 52px General dropdown trigger, the Ore popup
// 4 units below it: 1-unit #120c10 frame, a 23-unit #4d3b45 header strip, then
// OreMenuButton rows (1u gutter + 1u frame around 24-unit content) flush to the
// frame and overlapping by one unit.
const W = 300;
const PILL_H = 52;
const GAP = 8;
const FRAME = 2;
const HEADER_H = 47;
const ROW_H = 52;
const ROW_PITCH = ROW_H - 2;

const DROP_SPRING = { type: 'spring', stiffness: 240, damping: 17, mass: 1 } as const;
const GROW_SPRING = { type: 'spring', stiffness: 210, damping: 22, mass: 1 } as const;
const SNAP_SPRING = { type: 'spring', stiffness: 240, damping: 20, mass: 0.9 } as const;
const ROW_SPRING = { type: 'spring', stiffness: 420, damping: 26 } as const;

type Corner = [number, number];
type TriggerGeometry = {
  width: number;
  height: number;
  corners: Corner[];
  rtl: boolean;
};

function measureTrigger(button: HTMLButtonElement): TriggerGeometry {
  // Layout dimensions stay correct inside scaled registry/demo previews.
  const width = button.offsetWidth;
  const height = button.offsetHeight;
  const style = getComputedStyle(button);
  const resolveRadius = (value: string, size: number) =>
    value.endsWith('%') ? parseFloat(value) / 100 * size : parseFloat(value);
  const corners: Corner[] = [style.borderTopLeftRadius, style.borderTopRightRadius,
    style.borderBottomRightRadius, style.borderBottomLeftRadius].map((radius) => {
    const [x, y = x] = radius.split(' ');
    return [resolveRadius(x, width), resolveRadius(y, height)];
  });
  // CSS scales overlapping radii together. Match the actual rendered outline.
  const factor = Math.min(1, width / (corners[0][0] + corners[1][0]),
    width / (corners[3][0] + corners[2][0]), height / (corners[0][1] + corners[3][1]),
    height / (corners[1][1] + corners[2][1]));
  return { width, height, corners: corners.map(([x, y]) => [x * factor, y * factor]), rtl: style.direction === 'rtl' };
}

/**
 * GooeyMenu: a dropdown whose panel springs out of its trigger.
 * Ore UI edition: the trigger is the General (light stone) dropdown button
 * with a chevron, the panel is the Ore popup holding Ore menu-button rows.
 * The panel grows from the button's box to its full size with the original
 * springs (width/height, so the frame stays pixel-crisp) — the liquid blur
 * filter is gone, Ore has no blur.
 */
export const GooeyMenu: React.FC<GooeyMenuProps> = ({
  options = DEFAULT_OPTIONS,
  value,
  defaultValue,
  open: controlledOpen,
  defaultOpen,
  onOpenChange,
  onSelect,
  width = W,
  trigger,
  triggerLabel,
  triggerClassName,
  triggerStyle,
  align = 'start',
  optionClassName,
  menuTitle = 'Menu',
  className,
  style,
  onKeyDown,
  ...props
}) => {
  const hasCustomTrigger = trigger !== undefined;
  const reducedMotion = useReducedMotion();
  const id = useId().replace(/:/g, '');
  const listId = `vantablack-goo-list-${id}`;
  const isControlledOpen = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = useState(defaultOpen ?? false);
  const open = isControlledOpen ? controlledOpen : internalOpen;

  const setOpen = useCallback((next: boolean | ((prev: boolean) => boolean)) => {
    const nextVal = typeof next === 'function' ? next(open) : next;
    if (!isControlledOpen) {
      setInternalOpen(nextVal);
    }
    onOpenChange?.(nextVal);
  }, [isControlledOpen, open, onOpenChange]);

  const [selected, setSelected] = useState(value ?? defaultValue ?? options[0] ?? 'Home');
  const [activeIndex, setActiveIndex] = useState(
    Math.max(0, options.indexOf(value ?? defaultValue ?? options[0]))
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const focusListOnOpen = useRef(false);
  const [geometry, setGeometry] = useState<TriggerGeometry>({
    width, height: PILL_H, corners: Array.from({ length: 4 }, () => [PILL_H / 2, PILL_H / 2]), rtl: false,
  });

  useLayoutEffect(() => {
    const button = triggerRef.current;
    if (!button) return;
    const measure = () => {
      const next = measureTrigger(button);
      if (!next.width || !next.height) return;
      setGeometry((previous) => JSON.stringify(previous) === JSON.stringify(next) ? previous : next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(button);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [width, trigger, triggerClassName, triggerStyle, open]);

  useEffect(() => {
    if (open && focusListOnOpen.current) {
      listRef.current?.focus({ preventScroll: true });
      focusListOnOpen.current = false;
    }
  }, [open]);

  // Sync external controlled value
  useEffect(() => {
    if (value !== undefined) {
      setSelected(value);
      const idx = options.indexOf(value);
      if (idx !== -1) setActiveIndex(idx);
    }
  }, [value, options]);

  // Close on outside click
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        if (listRef.current?.contains(document.activeElement)) {
          triggerRef.current?.focus({ preventScroll: true });
        }
        setOpen(false);
      }
    };
    if (open) {
      window.addEventListener('pointerdown', handlePointerDown);
    }
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [open, setOpen]);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.defaultPrevented) return;
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        focusListOnOpen.current = true;
        setOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      listRef.current?.focus({ preventScroll: true });
      if (options.length) setActiveIndex((prev) => (prev + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      listRef.current?.focus({ preventScroll: true });
      if (options.length) setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (e.target === triggerRef.current) return;
      e.preventDefault();
      choose(activeIndex);
    }
  };

  const choose = (index: number) => {
    const opt = options[index];
    if (opt !== undefined) {
      setSelected(opt);
      setActiveIndex(index);
      onSelect?.(opt, index);
    }
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };

  const panelHeight = FRAME * 2 + HEADER_H + (options.length ? options.length * ROW_PITCH + 2 : 0);
  const panelY = geometry.height + GAP;
  const panelX = align === 'center' ? (geometry.width - width) / 2
    : (align === 'end') !== geometry.rtl ? geometry.width - width : 0;
  const totalHeight = panelY + panelHeight + 24;
  const surfaceLeft = Math.min(0, panelX);
  const surfaceWidth = Math.max(geometry.width, panelX + width) - surfaceLeft;

  return (
    <div
      {...props}
      ref={containerRef}
      onKeyDown={(event) => { onKeyDown?.(event); handleKeyDown(event); }}
      className={cn('relative inline-flex flex-col items-center select-none', className)}
      style={{ width: hasCustomTrigger ? 'fit-content' : width, ...style }}
    >
      <div className="relative" style={hasCustomTrigger ? undefined : { width, height: totalHeight }}>
        {/* Panel surface: the popup frame springs out of the trigger's box */}
        <div
          className="absolute top-0 pointer-events-none"
          style={{ left: surfaceLeft, width: surfaceWidth, height: totalHeight }}
        >
          <motion.div
            data-testid="gooey-menu-surface"
            className="absolute top-0 box-border border-2 border-[#120c10] bg-[#2a1d24] shadow-[4px_4px_0_0_rgb(10_7_9/0.5)]"
            style={{ left: -surfaceLeft, willChange: 'transform' }}
            initial={false}
            animate={
              open
                ? { x: panelX, y: panelY, width, height: panelHeight, opacity: 1 }
                : { x: 0, y: 0, width: geometry.width, height: geometry.height, opacity: 0 }
            }
            transition={
              reducedMotion ? { duration: 0 } : open
                ? { ...DROP_SPRING, width: { ...GROW_SPRING, delay: 0.05 }, height: { ...GROW_SPRING, delay: 0.05 }, opacity: { duration: 0.08 } }
                : { ...SNAP_SPRING, opacity: { duration: 0.12, delay: 0.1 } }
            }
          />
        </div>

        {/* Trigger Header Button */}
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={triggerLabel ?? (hasCustomTrigger ? 'Toggle menu' : undefined)}
          data-testid="gooey-menu-trigger"
          onClick={() => setOpen((o) => !o)}
          className={cn('z-20 flex cursor-pointer items-center justify-between',
            hasCustomTrigger ? 'relative bg-transparent' : 'mc-button mc-button-general absolute left-0 top-0 gap-2 px-[16px]',
            open && 'mc-button-highlighted', triggerClassName)}
          style={{ ...(hasCustomTrigger ? {} : { width, height: PILL_H }), ...triggerStyle }}
        >
          {hasCustomTrigger ? trigger : <>
          <span className="truncate text-base leading-5">
            {selected}
          </span>
          <motion.span
            key={open ? 'up' : 'down'}
            className="flex size-4 shrink-0 items-center justify-center"
            initial={{ opacity: 0, y: open ? 2 : -2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 20 }}
          >
            {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </motion.span>
          </>}
        </button>

        {/* Ore popup header strip: centred title + seamless close */}
        <motion.div
          aria-hidden={!open}
          inert={!open}
          className="mc-popup-header absolute z-20 flex items-center gap-[8px] px-[14px] text-base leading-5"
          style={{ left: panelX + FRAME, top: panelY + FRAME, width: width - FRAME * 2, height: HEADER_H, pointerEvents: open ? 'auto' : 'none' }}
          initial={false}
          animate={open ? { opacity: 1 } : { opacity: 0 }}
          transition={reducedMotion ? { duration: 0 } : open ? { duration: 0.12, delay: 0.1 } : { duration: 0.08 }}
        >
          <span className="min-w-0 flex-[1_0_0] truncate text-center">{menuTitle}</span>
          <span className="inline-flex shrink-0 items-center gap-[8px]">
            <button
              type="button"
              aria-label="Close menu"
              className="mc-cross-button"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus({ preventScroll: true });
              }}
            />
          </span>
        </motion.div>

        {/* List of Options */}
            <motion.ul
              ref={listRef}
              id={listId}
              role="listbox"
              tabIndex={-1}
              aria-label={triggerLabel ?? 'Menu options'}
              aria-hidden={!open}
              inert={!open}
              aria-activedescendant={options.length ? `${listId}-opt-${activeIndex}` : undefined}
              data-testid="gooey-menu-options"
              className="absolute m-0 list-none p-0 z-20 outline-none"
              style={{ left: panelX + FRAME, top: panelY + FRAME + HEADER_H, width: width - FRAME * 2, pointerEvents: open ? 'auto' : 'none' }}
              initial="closed"
              animate={open ? 'open' : 'closed'}
              variants={{
                open: { transition: { staggerChildren: reducedMotion ? 0 : 0.035, delayChildren: reducedMotion ? 0 : 0.12 } },
                closed: { transition: { staggerChildren: reducedMotion ? 0 : 0.015, staggerDirection: -1 } },
              }}
            >
              {options.map((opt, i) => {
                const isActive = i === activeIndex;
                const isCurrentSelected = opt === selected;
                return (
                  <motion.li
                    key={`${i}-${opt}`}
                    id={`${listId}-opt-${i}`}
                    role="option"
                    aria-selected={isCurrentSelected}
                    onMouseEnter={() => setActiveIndex(i)}
                    onClick={() => choose(i)}
                    variants={{
                      open: { opacity: 1, y: 0, transition: reducedMotion ? { duration: 0 } : ROW_SPRING },
                      closed: { opacity: 0, y: reducedMotion ? 0 : -10, transition: reducedMotion ? { duration: 0 } : SNAP_SPRING },
                    }}
                    data-active={isActive ? 'true' : undefined}
                    className={cn(
                      // OreMenuButton row (#58464f gutter, 1-unit #b8ad9c frame,
                      // content 8px/10px); the keyboard/pointer cursor takes the
                      // Ore hover face (#2a1d24) via data-active. White = focus only.
                      'mc-menu-row relative flex select-none items-center justify-between gap-[12px] px-[14px] py-[12px] text-base leading-5',
                      typeof optionClassName === 'function' ? optionClassName(opt, i) : optionClassName
                    )}
                  >
                    <span className="truncate">{opt}</span>
                    {isCurrentSelected && (
                      <svg viewBox="0 0 7 7" width={14} height={14} fill="currentColor" shapeRendering="crispEdges" aria-hidden="true" className="shrink-0 text-mc-gold">
                        <path d="M6 1h1v1H6zM5 2h1v1H5zM4 3h1v1H4zM3 4h1v1H3zM2 5h1v1H2zM1 4h1v1H1zM0 3h1v1H0z" />
                      </svg>
                    )}
                  </motion.li>
                );
              })}
            </motion.ul>
      </div>
    </div>
  );
};

export default GooeyMenu;
