import { motion } from 'framer-motion';
import { Focus } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

// Ore popup card (header strip over the #2a1d24 body). Hover = focused: the
// card lifts 2 units with Ore's hard drop shadow and the gold "Focus Mode" tag
// and the [ESC] hint appear, as in the component's status bar.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <motion.div
        animate={{
          y: hovered ? -4 : 0,
          boxShadow: hovered ? '4px 4px 0 0 rgba(10,7,9,0.5)' : '0px 0px 0 0 rgba(10,7,9,0)',
        }}
        className="mc-popup-frame w-full max-w-[260px] pointer-events-none text-base leading-5"
      >
        <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] text-mc-50">
          <span className="min-w-0 flex-1">Financials</span>
          <Focus className="size-6 shrink-0" />
        </div>
        <div className="flex flex-col gap-[8px] p-[16px]">
          <div className="flex items-center justify-between gap-[8px]">
            <span className="text-mc-heading">Revenue</span>
            <span className="text-mc-green">+18.4%</span>
          </div>
          <div className="flex min-h-[32px] items-center gap-[8px] text-mc-400">
            {hovered ? (
              <>
                <span className="mc-tag mc-tag-gold text-base">Focus Mode</span>
                <span className="mc-tag mc-tag-dark text-base">ESC</span>
              </>
            ) : (
              <span>Focus on one card</span>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
