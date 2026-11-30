'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface AccordionItem {
  id: string;
  title: string;
  subtitle?: string;
  content: React.ReactNode;
}

export interface SmoothAccordionProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
  defaultOpen?: string[];
  className?: string;
}

export const SmoothAccordion: React.FC<SmoothAccordionProps> = ({
  items,
  allowMultiple = false,
  defaultOpen = [],
  className,
}) => {
  const [openIds, setOpenIds] = useState<string[]>(defaultOpen);

  const toggle = (id: string) => {
    if (allowMultiple) {
      setOpenIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    } else {
      setOpenIds((prev) => (prev.includes(id) ? [] : [id]));
    }
  };

  return (
    // Each header is an Ore button; an open item drops an Ore popup body under it.
    <div className={cn('flex flex-col gap-2', className)}>
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        return (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => toggle(item.id)}
              className={cn(
                'mc-button flex w-full h-[52px] items-center justify-between gap-2 px-3 text-left text-base leading-5',
                isOpen && 'mc-button-highlighted'
              )}
              aria-expanded={isOpen}
            >
              <span className="min-w-0 truncate whitespace-nowrap">{item.title}</span>
              {/* pixel art is never rotated: swap the arrow instead */}
              <span className="size-6 shrink-0 text-mc-50">
                {isOpen ? <ChevronUp className="size-6" /> : <ChevronDown className="size-6" />}
              </span>
            </button>
            {/* Buttons are one line, so the subtitle sits under the button (§7). */}
            {item.subtitle && (
              <div className="truncate px-3 pt-2 pb-1 text-base leading-5 text-mc-300">{item.subtitle}</div>
            )}

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="content"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={motionTransitions.springGentle}
                  className="overflow-hidden"
                >
                  <div className="border-2 border-t-0 border-[#1e1e1f] bg-[#373a39] px-4 py-4 text-base leading-5 text-mc-50">
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};
