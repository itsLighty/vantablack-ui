import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

// Mirrors UnfoldAccordion: Ore menu rows with a popup body docked under the
// open row.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3 pointer-events-none">
      <div className="mc-popup-frame flex w-full max-w-[260px] flex-col">
        <div className="mc-menu-row flex min-h-[52px] items-center justify-between gap-[12px] px-[14px]">
          <span className="truncate text-base text-mc-50">Spring physics</span>
          {hovered ? <ChevronUp className="size-4 shrink-0" /> : <ChevronDown className="size-4 shrink-0" />}
        </div>
        <AnimatePresence initial={false}>
          {hovered && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 30 }}
              className="overflow-hidden bg-mc-750"
            >
              <div className="p-[20px] text-base text-mc-50">Chevron, height and content move together.</div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="mc-menu-row flex min-h-[52px] items-center justify-between gap-[12px] px-[14px]">
          <span className="truncate text-base text-mc-50">Accessible</span>
          <ChevronDown className="size-4 shrink-0" />
        </div>
      </div>
    </div>
  );
}
