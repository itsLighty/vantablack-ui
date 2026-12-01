'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface StackCard {
  id: string;
  title: string;
  subtitle?: string;
  content: React.ReactNode;
  badge?: string;
  disabled?: boolean;
}

export interface StackUnfoldPanelProps {
  /** Array of cards in the stack. */
  cards: StackCard[];
  /** Controlled array of expanded card IDs. */
  expandedIds?: string[];
  /** Expansion change callback. */
  onExpandedChange?: (ids: string[]) => void;
  /** Allow multiple cards to remain open simultaneously. Default is false. */
  allowMultiple?: boolean;
  /** Visual presentation style. Default is 'default'. */
  variant?: 'default' | 'minimal';
  /** Custom CSS class names. */
  className?: string;
}

export const StackUnfoldPanel: React.FC<StackUnfoldPanelProps> = ({
  cards,
  expandedIds: controlledExpandedIds,
  onExpandedChange,
  allowMultiple = false,
  variant = 'default',
  className,
}) => {
  const [internalExpandedIds, setInternalExpandedIds] = useState<string[]>([cards[0]?.id || '']);

  const activeIds = controlledExpandedIds !== undefined ? controlledExpandedIds : internalExpandedIds;

  const toggleCard = (id: string) => {
    let nextIds: string[];
    if (activeIds.includes(id)) {
      nextIds = activeIds.filter((item) => item !== id);
    } else {
      nextIds = allowMultiple ? [...activeIds, id] : [id];
    }

    if (onExpandedChange) onExpandedChange(nextIds);
    else setInternalExpandedIds(nextIds);
  };

  return (
    <div className={cn('w-full', variant === 'minimal' ? 'space-y-0' : 'space-y-3', className)}>
      {cards.map((card, idx) => {
        const isExpanded = activeIds.includes(card.id);

        return (
          <motion.div
            key={card.id}
            layout
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={motionTransitions.springSmooth}
            // Ore popup entries (#2a1d24 in a 1-unit frame). An open entry's
            // header takes the hover face; white is keyboard focus only.
            className={cn(
              'overflow-hidden',
              variant === 'minimal'
                ? 'border-b-2 border-[#120c10] shadow-[0_2px_0_rgb(255_255_255/0.08)]'
                : 'mc-popup-frame'
            )}
          >
            {/* Header / Trigger */}
            <button
              type="button"
              onClick={() => toggleCard(card.id)}
              disabled={card.disabled}
              aria-expanded={isExpanded}
              aria-controls={`stack-content-${card.id}`}
              className={cn(
                'w-full min-h-16 px-3 py-3 flex items-center justify-between gap-3 text-left text-base leading-5 outline-none focus-visible:shadow-[inset_0_0_0_2px_#fbf9de]',
                card.disabled ? 'cursor-default' : 'cursor-pointer hover:bg-[#392a32]',
                isExpanded && 'bg-[#392a32]'
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* index in a sunken Ore slot, where a list draws its icon */}
                <span className="mc-slot size-11 shrink-0 flex items-center justify-center text-mc-50">
                  0{idx + 1}
                </span>
                <div className="min-w-0 flex flex-col gap-1">
                  <h4 className={cn('truncate', card.disabled ? 'text-[#aba092]' : 'text-mc-50')}>{card.title}</h4>
                  {card.subtitle && <p className="truncate text-mc-300">{card.subtitle}</p>}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {card.badge && (
                  // Ore tag: pastel grey face, 1-unit outline, dark text
                  <span className="mc-tag hidden min-[420px]:inline-flex">
                    {card.badge}
                  </span>
                )}
                {/* pixel art is never rotated: swap the arrow instead */}
                <span className="size-6 text-mc-50">
                  {isExpanded ? <ChevronUp className="size-6" /> : <ChevronDown className="size-6" />}
                </span>
              </div>
            </button>

            {/* Unfolding Body */}
            <AnimatePresence initial={false}>
              {isExpanded && (
                <motion.div
                  id={`stack-content-${card.id}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={motionTransitions.springSmooth}
                >
                  <div className="px-3 pt-3 pb-4 text-base leading-5 text-mc-50">
                    {card.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
};
