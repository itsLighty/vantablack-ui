import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

// Compact Ore toast (mc-toast) with the 2-unit countdown strip along the bottom.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <motion.div
        animate={{ y: hovered ? -4 : 0 }}
        className="mc-toast relative w-full max-w-[300px] pointer-events-none"
      >
        <div className="flex min-h-[52px] items-center gap-3 pb-[2px]">
          <Trash2 className="size-4 shrink-0 text-mc-50" />
          <div className="min-w-0 flex-1">
            <p className="mc-toast-title truncate">Archived</p>
            <p className="mt-[4px] truncate [font-family:'Noto_Sans',sans-serif] text-[14px] leading-[18px] text-mc-300">Click to undo</p>
          </div>
          <span className="mc-button flex h-11 shrink-0 items-center px-[10px] font-sans text-base text-mc-50">Undo</span>
        </div>
        <div className="absolute -bottom-[4px] -left-[8px] -right-[8px] h-[4px] bg-mc-700">
          <motion.div
            animate={{ width: hovered ? '10%' : '75%' }}
            transition={{ duration: 1.5 }}
            className="h-full bg-mc-dark-green"
          />
        </div>
      </motion.div>
    </div>
  );
}
