import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

// Catalog thumbnail: advancement-style toast above a printed receipt slip.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3 text-base leading-[18px]">
      <div className="w-full max-w-[260px] flex flex-col items-center pointer-events-none">
        <div className="mc-toast relative z-10 h-16 w-full">
          <span className="absolute left-2 top-[10px] grid size-8 place-items-center text-mc-green">
            <Check className="size-6" />
          </span>
          <span className="mc-toast-title absolute left-[52px] right-2 top-[6px] truncate">Paid #4821</span>
          <span className="absolute left-[52px] right-2 top-[30px] truncate text-[14px] leading-[18px] text-mc-300">Receipt issued</span>
        </div>
        <motion.div
          animate={{ y: hovered ? 4 : 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          className="mc-no-shadow w-[88%] bg-mc-50 p-2 text-mc-panel-text space-y-1"
        >
          <div className="flex justify-between gap-2">
            <span className="truncate">EASYUI PRO</span>
            <span>$200.00</span>
          </div>
          <div
            aria-hidden
            className="h-[2px] w-full opacity-40"
            style={{ background: 'repeating-linear-gradient(90deg, currentColor 0 4px, transparent 4px 8px)' }}
          />
          <div className="flex justify-between gap-2">
            <span className="opacity-70">TOTAL:</span>
            <span className="font-bold">$200.00</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
