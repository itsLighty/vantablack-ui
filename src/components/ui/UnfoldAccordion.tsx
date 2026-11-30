'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface UnfoldAccordionItem {
  id: string;
  title: string;
  subtitle?: string;
  content: React.ReactNode;
}

export interface UnfoldAccordionProps {
  items: UnfoldAccordionItem[];
  /** Allow multiple items to be open at once */
  allowMultiple?: boolean;
  /** Default open item ids */
  defaultOpen?: string[];
  /** Optional title, shown centred in an Ore popup header strip */
  title?: string;
  className?: string;
}

/**
 * UnfoldAccordion — Content unfolds with the chevron and spacing moving
 * together. The chevron flips (down/up sprite, never rotated pixel art), while the content area expands its
 * height. The spacing between the title and content collapses with a
 * tighter timing so the content slides up into place alongside the chevron
 * rotation, producing a "single motion" feel.
 */
export const UnfoldAccordion: React.FC<UnfoldAccordionProps> = ({
  items,
  allowMultiple = false,
  defaultOpen = [],
  title,
  className,
}) => {
  const [openIds, setOpenIds] = useState<string[]>(defaultOpen);

  const toggle = (id: string) => {
    if (allowMultiple) {
      setOpenIds((prev) =>
        prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
      );
    } else {
      setOpenIds((prev) => (prev.includes(id) ? [] : [id]));
    }
  };

  return (
    // Ore popup (1-unit #1e1e1f frame) holding joined OreMenuButton rows
    // (#636365 gutter, 1-unit #999999 frame; neighbours overlap by one unit).
    // An open row docks a #373a39 popup body underneath it.
    <div className={cn('mc-popup-frame flex w-full flex-col', className)}>
      {title && (
        <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] py-[6px] text-base leading-5">
          <span className="truncate text-center">{title}</span>
        </div>
      )}
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        return (
          <React.Fragment key={item.id}>
            <button
              type="button"
              onClick={() => toggle(item.id)}
              aria-expanded={isOpen}
              className={cn(
                // content: 12px gap, 8px/10px inside the 1u gutter + 1u frame, min 48px
                'mc-menu-row relative flex w-full items-center justify-between gap-[12px] px-[14px] text-left',
                item.subtitle ? 'min-h-[64px] py-[12px]' : 'min-h-[52px] py-[12px]'
              )}
            >
              <div className="min-w-0">
                <div className="text-base text-mc-50">{item.title}</div>
                {item.subtitle && <div className="text-base text-mc-300">{item.subtitle}</div>}
              </div>

              {/* Chevron flips between pixel glyphs (never rotated pixel art) */}
              <span className="flex size-4 shrink-0 items-center justify-center text-mc-50">
                {isOpen ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="content"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={motionTransitions.springGentle}
                  className="overflow-hidden bg-mc-750"
                >
                  {/* Inner motion moves the spacing between the title and the
                      content together with the height: when closed, no extra
                      padding; when open, the content slides up into place. */}
                  <motion.div
                    initial={{ y: -4, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -4, opacity: 0 }}
                    transition={{
                      // Slightly faster than the height transition so the
                      // content "leads" the chevron by a hair.
                      duration: 0.28,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    // Ore popup content: 10-unit padding, white body text
                    className="p-[20px] text-base text-mc-50"
                  >
                    {item.content}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </React.Fragment>
        );
      })}
    </div>
  );
};
