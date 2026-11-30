import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

// Catalog thumbnail: the peek card is a small Ore popup (header strip + body).
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <motion.div
        animate={{ y: hovered ? -4 : 0 }}
        className="mc-popup-frame w-full max-w-[260px] pointer-events-none text-base leading-[20px]"
      >
        <div className="mc-popup-header flex justify-between gap-[8px] px-[14px] py-[8px]">
          <span className="truncate text-mc-50">Payment #3948</span>
          <span className="shrink-0 text-mc-50">$249.00</span>
        </div>
        <div className="flex flex-col gap-[4px] p-[12px]">
          <div className="truncate text-[#b1b2b5]">Alexander Wright</div>
          <div className="text-mc-green">Succeeded</div>
        </div>
      </motion.div>
    </div>
  );
}
