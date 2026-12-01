import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

// October 2026, rows 2-4 (days 4-24): the picked day is an Ore selectable
// button in its current state (gold, sunk, dark label) that glides
// down a column. White is keyboard focus only, so no selection frame.
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAYS = [...Array(21)].map((_, i) => i + 4);
const SPRING = { type: 'spring', stiffness: 460, damping: 36 } as const;

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  // Oct 11 -> Oct 18 (one 36px row)
  const frameY = isHovered ? 72 : 36;
  const selected = isHovered ? 18 : 11;
  return (
    <div className="h-52 flex items-center justify-center p-2 pointer-events-none">
      <div className="mc-popup-frame w-fit select-none p-[6px]">
        {/* header */}
        <div className="mb-1 flex h-6 items-center justify-between gap-2">
          <ChevronLeft className="size-4 text-mc-300" />
          <span className="text-base text-mc-50">October 2026</span>
          <ChevronRight className="size-4 text-mc-300" />
        </div>

        {/* weekdays */}
        <div className="grid grid-cols-7" aria-hidden>
          {WEEKDAYS.map((w, i) => (
            <div key={i} className="grid h-[18px] w-9 place-items-center text-base leading-[18px] text-mc-400">
              {w}
            </div>
          ))}
        </div>

        {/* days */}
        <div className="relative grid grid-cols-7">
          <motion.span
            aria-hidden
            initial={false}
            animate={{ x: 0, y: frameY }}
            transition={SPRING}
            className="mc-button mc-button-current !absolute left-0 top-0 size-9 !min-h-0 !min-w-0"
          />
          {DAYS.map((d) => (
            <span
              key={d}
              className={`relative z-[2] grid h-9 w-9 place-items-center text-base leading-[18px] tabular-nums ${d === selected ? 'text-[#1e1418]' : 'text-mc-50'}`}
            >
              <span className={d === selected ? 'translate-y-[2px]' : undefined}>{d}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
