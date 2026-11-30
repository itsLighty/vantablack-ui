import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <div className="w-full max-w-[260px] space-y-2 pointer-events-none">
        <motion.div
          animate={{ y: hovered ? -2 : 0 }}
          className="mc-popup-frame text-base leading-5 text-mc-50"
        >
          <div className="min-h-12 px-3 py-2 flex items-center justify-between gap-2 bg-[#424444]">
            <span className="truncate">Edge Runtime v2</span>
            <ChevronUp className="size-6 shrink-0 text-mc-50" />
          </div>
          <div className="px-3 py-2 text-mc-300">Zero cold starts.</div>
        </motion.div>
        <motion.div
          animate={{ y: hovered ? 2 : 0 }}
          className="mc-popup-frame min-h-12 px-3 py-2 flex items-center justify-between gap-2 text-base leading-5 text-mc-50"
        >
          <span className="truncate">Binary Protocol</span>
          <ChevronDown className="size-6 shrink-0" />
        </motion.div>
      </div>
    </div>
  );
}
