import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

// Catalog thumbnail: the stats card on the dark popup panel with a stepped
// pixel chart. Hover swaps to the downtick (§c red) state.
const UP = [30, 28, 26, 26, 22, 20, 20, 14, 16, 10, 8, 4];
const DOWN = [4, 6, 8, 12, 12, 16, 20, 18, 24, 26, 28, 30];

function stepped(ys: number[]) {
  const dx = 280 / (ys.length - 1);
  let d = `M 0 ${ys[0]}`;
  for (let i = 1; i < ys.length; i++) {
    const x = Math.round((i * dx) / 2) * 2;
    const mid = Math.round(((i - 0.5) * dx) / 2) * 2;
    d += ` H ${mid} V ${ys[i]} H ${x}`;
  }
  return d;
}

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  const ys = hovered ? DOWN : UP;
  const stroke = hovered ? '#ff8a8a' : '#9ddf77';

  return (
    <div className="h-52 w-full flex items-center justify-center p-2 pointer-events-none select-none overflow-hidden relative text-base leading-[20px]">
      <div className="w-[284px] flex flex-col items-center relative">
        <motion.div
          animate={{ opacity: hovered ? 0 : 1, y: hovered ? -8 : 0 }}
          transition={{ type: 'spring', stiffness: 350, damping: 26 }}
          className="mc-toast absolute -top-12 z-20 flex h-10 items-center gap-[8px] px-[4px] text-mc-50"
        >
          <ArrowDown className="size-4 text-[#b1b2b5]" />
          <span>Pull down</span>
        </motion.div>

        <div className="mc-popup w-full">
          <div className="flex items-baseline">
            <span className="text-2xl leading-[36px] text-mc-50">{hovered ? '$42,712' : '$43,128'}</span>
            <span className="text-2xl leading-[36px] text-[#8c8d90]">{hovered ? '.18' : '.40'}</span>
          </div>
          <div className="flex gap-2">
            <span className={hovered ? 'text-mc-red' : 'text-mc-green'}>{hovered ? '-416.22' : '+982.55'}</span>
            <span className="text-[#b1b2b5]">today</span>
          </div>

          <svg viewBox="0 0 280 34" className="mt-2 h-[34px] w-full" shapeRendering="crispEdges" aria-hidden>
            <path d={stepped(ys)} fill="none" stroke={stroke} strokeWidth="2" />
          </svg>
        </div>
      </div>
    </div>
  );
}
