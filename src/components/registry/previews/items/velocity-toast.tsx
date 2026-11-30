import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

// Ore toast (mc-toast) sliding up with velocity.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-end justify-center p-3 pointer-events-none overflow-hidden">
      <motion.div
        animate={{ y: hovered ? [22, 0] : 0, opacity: hovered ? 1 : 0.85 }}
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        className="mc-toast relative w-full max-w-[280px]"
      >
        <div className="flex min-h-[52px] items-center gap-3 pb-[2px]">
          <Check className="size-4 shrink-0 text-mc-green" />
          <div className="min-w-0 flex-1">
            <div className="mc-toast-title truncate">File uploaded</div>
            <div className="mt-[4px] truncate text-[14px] leading-[18px] text-mc-300">Ready to share</div>
          </div>
        </div>
        <div className="absolute -bottom-[4px] -left-[8px] -right-[8px] h-[4px] bg-mc-700">
          <motion.div
            animate={{ width: hovered ? '8%' : '78%' }}
            transition={{ duration: 1.2 }}
            className="h-full bg-mc-dark-green"
          />
        </div>
      </motion.div>
    </div>
  );
}
