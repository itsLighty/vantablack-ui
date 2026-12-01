import { motion } from 'framer-motion';
import { CalendarDays, ChevronDown, ChevronUp } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

// October 2026 — the 1st falls on a Thursday (offset 4 with Sunday first)
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAYS = [...Array(35)].map((_, i) => (i >= 4 ? i - 3 : null));
const SPRING = { type: 'spring', stiffness: 520, damping: 38 } as const;

/* Ore UI: the trigger is a General (stone) dropdown button with a pixel
   calendar glyph; the popover is an Ore popup with a docked header strip and
   the picked day is the current (gold, sunk) Ore selectable button. */
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="pointer-events-none flex h-52 flex-col items-center justify-center p-2">
      {/* trigger */}
      <div
        className={`mc-button mc-button-general flex h-[44px] w-[252px] shrink-0 items-center gap-2 px-[10px] text-base ${
          isHovered ? 'mc-button-highlighted' : ''
        }`}
      >
        <CalendarDays className="size-6 shrink-0" />
        <span className="min-w-0 flex-1 truncate text-mc-50">Oct 11, 2026</span>
        {isHovered ? <ChevronUp className="size-6 shrink-0" /> : <ChevronDown className="size-6 shrink-0" />}
      </div>

      {/* popover pops from the trigger edge */}
      <motion.div
        initial={{ opacity: 0, y: -4 }}
        animate={{
          opacity: isHovered ? 1 : 0,
          y: isHovered ? 0 : -4,
        }}
        transition={SPRING}
        style={{
          transformOrigin: 'top center',
          visibility: isHovered ? 'visible' : 'hidden',
        }}
        className="mt-[6px] w-[252px] overflow-hidden mc-popup-frame"
      >
        <div className="mc-popup-header flex h-[28px] min-h-0 items-center justify-center text-base">October 2026</div>

        {/* days: weeks 2-3 (7 cols of 32×36); the picked day is a sunk gold
            button under its number, like the real calendar */}
        <div className="grid grid-cols-7 px-[14px] pb-[8px] pt-[4px]" aria-hidden>
          {WEEKDAYS.map((w, i) => (
            <div key={i} className="grid h-[18px] place-items-center text-base text-[#dcd1bc]">
              {w}
            </div>
          ))}
          {DAYS.slice(7, 21).map((d, i) => (
            <span
              key={i}
              className={`relative grid h-[36px] place-items-center text-base leading-[18px] tabular-nums ${
                d === 11 ? 'text-[#1e1418]' : 'text-[#ebe3cb]'
              }`}
            >
              {d === 11 && (
                <span className="mc-button mc-button-current !absolute inset-0 !min-h-0 !min-w-0" />
              )}
              <span className={d === 11 ? 'relative z-[2] translate-y-[2px]' : undefined}>{d ?? ''}</span>
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
