'use client';

import React, { useState, useRef, useId } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface PillSubItem {
  id: string;
  label: string;
  badge?: string;
}

export interface PillNavigationItem {
  id: string;
  label: string;
  children?: PillSubItem[];
}

export interface PillNavigationProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  items?: PillNavigationItem[];
  defaultValue?: string;
  defaultSubValue?: string;
  onChange?: (id: string, subId?: string) => void;
}

const defaultItems: PillNavigationItem[] = [
  { id: 'overview', label: 'Overview' },
  {
    id: 'motion',
    label: 'Motion',
    children: [
      { id: 'springs', label: 'Spring Physics' },
      { id: 'caustics', label: 'Liquid Caustics' },
      { id: 'gestures', label: 'Gesture Drag' },
    ],
  },
  { id: 'access', label: 'Access' },
  {
    id: 'code',
    label: 'Code',
    children: [
      { id: 'react', label: 'React JSX' },
      { id: 'tailwind', label: 'Tailwind v3' },
    ],
  },
];

export const PillNavigation: React.FC<PillNavigationProps> = ({
  items = defaultItems,
  defaultValue,
  defaultSubValue,
  onChange,
  className,
  ...props
}) => {
  const [activeId, setActiveId] = useState(defaultValue || items[0]?.id);
  const [activeSubId, setActiveSubId] = useState<string | undefined>(defaultSubValue);
  const [submenuOpen, setSubmenuOpen] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  // Framer layoutIds are global: scope them to this instance so a second
  // (even hidden) PillNavigation on the page can't steal the indicators.
  const uid = useId();
  const mainIndicatorId = `easyui-pill-main-indicator-${uid}`;
  const subIndicatorId = `easyui-pill-sub-indicator-${uid}`;

  const activeItem = items.find((item) => item.id === activeId) || items[0];
  const hasSubmenu = Boolean(activeItem?.children && activeItem.children.length > 0);

  const selectMain = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (id === activeId && item?.children) {
      // Toggle submenu on repeated click
      setSubmenuOpen((prev) => !prev);
      return;
    }

    setActiveId(id);
    setSubmenuOpen(true);
    const firstChild = item?.children?.[0]?.id;
    setActiveSubId(firstChild);
    onChange?.(id, firstChild);
  };

  const selectSub = (subId: string) => {
    setActiveSubId(subId);
    onChange?.(activeId, subId);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = items.findIndex((item) => item.id === activeId);
    if (currentIndex === -1) return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const nextIndex = (currentIndex + 1) % items.length;
      selectMain(items[nextIndex].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevIndex = (currentIndex - 1 + items.length) % items.length;
      selectMain(items[prevIndex].id);
    } else if (e.key === 'ArrowDown' && hasSubmenu && activeItem?.children) {
      e.preventDefault();
      const currentSubIndex = activeItem.children.findIndex((s) => s.id === activeSubId);
      const nextSubIndex = (currentSubIndex + 1) % activeItem.children.length;
      selectSub(activeItem.children[nextSubIndex].id);
    } else if (e.key === 'ArrowUp' && hasSubmenu && activeItem?.children) {
      e.preventDefault();
      const currentSubIndex = activeItem.children.findIndex((s) => s.id === activeSubId);
      const prevSubIndex =
        (currentSubIndex - 1 + activeItem.children.length) % activeItem.children.length;
      selectSub(activeItem.children[prevSubIndex].id);
    } else if (e.key === 'Escape') {
      setSubmenuOpen(false);
    }
  };

  return (
    <motion.div
      ref={containerRef}
      layout={!reducedMotion}
      transition={motionTransitions.springGentle}
      className={cn('inline-flex min-w-0 max-w-full flex-col items-center gap-[8px] select-none outline-none', className)}
      role="navigation"
      aria-label="Pill navigation with submenu"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      {...(props as any)}
    >
      {/* 1. Main bar: an Ore horizontal navbar. Every item is a 54px mc-tab,
          neighbours joined at one unit; the selected item IS the sunk
          mc-tab-selected face (#373a39), white text throughout. Only Ore's
          26×1-unit white line slides between tabs (scoped layoutId).
          When the bar is wider than its container the tabs wrap onto a second
          centred row instead of clipping; every tab overlaps its neighbours by
          one unit on both axes and the 2px start padding pays that back. */}
      <div role="tablist" className="flex max-w-full flex-wrap items-end justify-center pl-[2px] pt-[2px]">
        {items.map((item) => {
          const active = item.id === activeId;
          const itemHasChildren = Boolean(item.children && item.children.length > 0);

          return (
            <motion.button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-expanded={active && itemHasChildren ? submenuOpen : undefined}
              tabIndex={active ? 0 : -1}
              onClick={() => selectMain(item.id)}
              // While the sliding line animates, hide the tab's own static line.
              style={active && !reducedMotion ? ({ '--ore-v-ind': 'transparent' } as React.CSSProperties) : undefined}
              className={cn(
                'mc-tab relative -ml-[2px] -mt-[2px] flex h-[54px] shrink-0 items-center gap-[8px] whitespace-nowrap px-[10px] text-base leading-[20px] font-normal text-mc-50 outline-none cursor-pointer',
                active && 'mc-tab-selected z-[1]'
              )}
            >
              {/* Ore selected line: 26×1 units centred on the bottom outline */}
              {active && !reducedMotion && (
                <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center">
                  <motion.span
                    layoutId={mainIndicatorId}
                    transition={motionTransitions.springMorph}
                    className="block h-[2px] w-[52px] max-w-[calc(100%-16px)] bg-white"
                  />
                </span>
              )}

              <span>{item.label}</span>

              {/* open/closed shown by swapping the glyph, never by rotating pixel art */}
              {itemHasChildren &&
                (active && submenuOpen ? (
                  <ChevronUp className="size-6 shrink-0" />
                ) : (
                  <ChevronDown className="size-6 shrink-0" />
                ))}
            </motion.button>
          );
        })}
      </div>

      {/* 2. Fluid Morphing Submenu Bar */}
      <AnimatePresence mode="wait">
        {hasSubmenu && submenuOpen && (
          <motion.div
            key={activeItem.id}
            layout={!reducedMotion}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={motionTransitions.springGentle}
            role="menu"
            aria-label={`${activeItem.label} submenu`}
            className="mc-slot inline-flex max-w-full flex-wrap items-center justify-center gap-[4px] px-[4px] pt-[6px] pb-[4px]"
          >
            {(activeItem.children || []).map((subItem) => {
              const isSubActive = subItem.id === activeSubId;

              return (
                <motion.button
                  key={subItem.id}
                  type="button"
                  role="menuitem"
                  aria-checked={isSubActive}
                  onClick={() => selectSub(subItem.id)}
                  // Ore navbar entry: selected = #48494a face with the dark/light
                  // 1-unit rules (mc-selected); white is keyboard focus only.
                  className={cn(
                    'relative flex h-[44px] items-center whitespace-nowrap px-[12px] text-base leading-[20px] font-normal outline-none cursor-pointer',
                    'focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-white focus-visible:-outline-offset-2',
                    isSubActive ? 'text-mc-50' : 'text-[#b1b2b5] hover:bg-[#48494a] hover:text-mc-50'
                  )}
                >
                  {isSubActive && !reducedMotion && (
                    <motion.span
                      layoutId={subIndicatorId}
                      transition={motionTransitions.springMorph}
                      className="mc-selected absolute inset-0"
                    />
                  )}
                  {isSubActive && reducedMotion && <span className="mc-selected absolute inset-0" />}

                  <span className="relative z-10">{subItem.label}</span>
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PillNavigation;
