'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronRight, Layers } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface BranchingSubmenuItem {
  id: string;
  label: string;
  description?: string;
  children?: Array<{ id: string; label: string; description?: string }>;
}

export interface BranchingSubmenuProps extends React.HTMLAttributes<HTMLDivElement> {
  items?: BranchingSubmenuItem[];
  label?: string;
}

const defaultItems: BranchingSubmenuItem[] = [
  {
    id: 'build',
    label: 'Build',
    description: 'Component pipeline',
    children: [
      { id: 'registry', label: 'Registry sync', description: 'Generate shadcn entries' },
      { id: 'types', label: 'Type check', description: 'Validate exports' },
      { id: 'audit', label: 'SEO audit', description: 'Review metadata' },
    ],
  },
  {
    id: 'review',
    label: 'Review',
    description: 'Quality gates',
    children: [
      { id: 'motion', label: 'Motion pass', description: 'Reduce noise' },
      { id: 'a11y', label: 'Accessibility', description: 'Keyboard and focus' },
    ],
  },
];

export const BranchingSubmenu: React.FC<BranchingSubmenuProps> = ({
  items = defaultItems,
  label = 'Branching navigation',
  className,
  ...props
}) => {
  const [activeId, setActiveId] = useState(items[0]?.id);
  const [focusIndex, setFocusIndex] = useState(0);
  const [open, setOpen] = useState(true);
  const [isKeyboardInteracting, setIsKeyboardInteracting] = useState(false);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reducedMotion = useReducedMotion();
  const pillId = `vantablack-branching-active-${useId()}`;
  const active = items.find((item) => item.id === activeId) || items[0];

  useEffect(() => {
    if (isKeyboardInteracting && open) {
      itemRefs.current[focusIndex]?.focus();
    }
  }, [focusIndex, isKeyboardInteracting, open]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIsKeyboardInteracting(true);
      setFocusIndex((index) => {
        const next = (index + 1) % items.length;
        setActiveId(items[next]?.id);
        return next;
      });
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setIsKeyboardInteracting(true);
      setFocusIndex((index) => {
        const prev = (index - 1 + items.length) % items.length;
        setActiveId(items[prev]?.id);
        return prev;
      });
    }
    if (event.key === 'ArrowRight' || event.key === 'Enter') {
      event.preventDefault();
      setIsKeyboardInteracting(true);
      setActiveId(items[focusIndex]?.id);
      setOpen(true);
    }
  };

  // OreMenuButton hover face: #2a1d24 gutter + face inside the #b8ad9c frame.
  // White is keyboard focus only (mc-menu-row :focus-visible ring).
  const activeFace = 'bg-[#2a1d24] shadow-[inset_0_0_0_2px_#2a1d24,inset_0_0_0_4px_#b8ad9c]';
  // content: 16px icon slot, 12px gap, 8px/10px inside the 1u gutter + 1u frame, min 48px
  const rowCls = 'mc-menu-row relative flex min-h-[52px] w-full items-center gap-[12px] px-[14px] py-[12px] text-left';

  return (
    <motion.div
      layout={!reducedMotion ? 'position' : false}
      transition={motionTransitions.springGentle}
      className={cn('grid w-full max-w-2xl grid-cols-1 items-start gap-[16px] select-none text-mc-50 sm:grid-cols-[256px_1fr]', className)}
      role="navigation"
      aria-label={label}
      onKeyDown={handleKeyDown}
      {...(props as any)}
    >
      {/* Master list: Ore titled popup of joined menu rows (1-unit overlap). */}
      <div className="mc-popup-frame flex flex-col">
        <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] py-[6px] text-base leading-5">
          <span className="truncate text-center">{label}</span>
        </div>
        {items.map((item, index) => {
          const selected = item.id === active?.id;
          return (
            <button
              key={item.id}
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              type="button"
              aria-expanded={selected && open}
              data-active={selected && reducedMotion ? 'true' : undefined}
              onFocus={() => setFocusIndex(index)}
              onMouseEnter={() => {
                setActiveId(item.id);
                setOpen(true);
              }}
              onClick={() => {
                setActiveId(item.id);
                setOpen(true);
              }}
              className={cn(rowCls, 'justify-between', selected && 'z-10')}
            >
              {/* Sliding selection: the Ore menu row's hover face glides between rows
                  (reduced motion: the row's own data-active hover face) */}
              {selected && !reducedMotion && (
                <motion.span
                  layoutId={pillId}
                  transition={motionTransitions.springMorph}
                  className={cn('absolute inset-0', activeFace)}
                />
              )}

              <span className="relative z-10 min-w-0">
                <span className="block text-base leading-5 text-mc-50">{item.label}</span>
                {item.description && <span className="block text-base leading-5 text-[#dcd1bc]">{item.description}</span>}
              </span>
              <ChevronRight className="relative z-10 size-4 shrink-0 text-mc-50" />
            </button>
          );
        })}
      </div>

      {/* Child list: a second Ore titled popup (centred title + seamless close). */}
      <motion.div
        layout={!reducedMotion}
        transition={motionTransitions.springGentle}
        className={cn('relative overflow-hidden', open && active && 'mc-popup-frame')}
      >
        <AnimatePresence mode="wait" initial={false}>
          {open && active && (
            <motion.div
              key={active.id}
              layout={!reducedMotion}
              initial={{ opacity: 0, y: reducedMotion ? 0 : 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reducedMotion ? 0 : -6 }}
              transition={motionTransitions.springGentle}
              className="flex flex-col"
            >
              <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] py-[6px] text-base leading-5">
                <span className="flex min-w-0 flex-[1_0_0] items-center justify-center gap-2">
                  <Layers className="size-4 shrink-0 text-mc-50" />
                  <span className="truncate">{active.label}</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-[8px]">
                  <button
                    type="button"
                    aria-label={`Close ${active.label}`}
                    className="mc-cross-button"
                    onClick={() => setOpen(false)}
                  />
                </span>
              </div>

              {(active.children || []).map((child, index) => (
                <motion.button
                  key={child.id}
                  type="button"
                  initial={reducedMotion ? false : { opacity: 0, x: -6 }}
                  animate={reducedMotion ? false : { opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.22,
                    delay: index * 0.035,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={cn(rowCls, 'flex-col items-start justify-center gap-0')}
                >
                  <span className="block text-base leading-5 text-mc-50">{child.label}</span>
                  {child.description && <span className="block text-base leading-5 text-[#dcd1bc]">{child.description}</span>}
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

