import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

// Two rows so the popup fits the 208px tile at the native 52px Ore row height.
const OPTIONS = ['Next.js', 'Remix'];
const ROW = 50; // 52px Ore menu rows, overlapping by one unit (50px pitch)
const SPRING = { type: 'spring', stiffness: 520, damping: 40 } as const;

/* 7×7 white pixel check (2px art pixels) */
const CHECK = ['.......', '......X', '.....X.', 'X...X..', '.X.X...', '..X....', '.......'];
const PixelCheck = () => (
  <svg aria-hidden viewBox="0 0 7 7" width={14} height={14} fill="#ffffff" shapeRendering="crispEdges">
    {CHECK.flatMap((r, y) => Array.from(r).map((c, x) => (c === 'X' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null)))}
  </svg>
);

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="h-52 flex flex-col items-center justify-start pt-1 p-2 pointer-events-none">
      {/* Ore dropdown trigger: General (stone) button + chevron */}
      <div className="mc-button mc-button-general flex h-11 w-56 items-center gap-2 px-4 text-base">
        <span className="flex-1 truncate text-left">Next.js</span>
        <ChevronDown className="size-4 shrink-0" />
      </div>

      {/* Ore titled menu popup: centred title strip + joined menu rows */}
      <motion.div
        initial={false}
        animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : -4 }}
        transition={SPRING}
        className="mt-2 w-56 mc-popup-frame"
      >
        <div className="mc-popup-header flex h-8 min-h-0 items-center justify-center text-base">Framework</div>
        <div className="relative flex flex-col">
          {OPTIONS.map((label) => (
            <div key={label} className="mc-menu-row relative flex items-center gap-[12px] px-[14px] py-[12px] text-base leading-5 [&>*]:relative [&>*]:z-[2]">
              <span className="flex-1">{label}</span>
              {label === 'Next.js' && <PixelCheck />}
            </div>
          ))}
          {/* active row = Ore menu hover face (#373a39 inside the #999999
              frame), gliding between rows; white is keyboard focus only */}
          <motion.span
            aria-hidden
            initial={false}
            animate={{ y: isHovered ? ROW : 0 }}
            transition={SPRING}
            className="absolute inset-x-0 top-0 z-[1] h-[52px] bg-[#373a39] shadow-[inset_0_0_0_2px_#373a39,inset_0_0_0_4px_#999999]"
          />
        </div>
      </motion.div>
    </div>
  );
}
