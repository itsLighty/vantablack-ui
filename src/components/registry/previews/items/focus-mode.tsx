import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

// Ore popup card: #585959 header strip over the #373a39 body; focused = white ring.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <motion.div
        animate={{
          y: hovered ? -4 : 0,
          boxShadow: hovered
            ? '0 0 0 2px #ffffff'
            : '0 0 0 2px rgba(255,255,255,0)',
        }}
        className="mc-popup-frame w-full max-w-[260px] pointer-events-none text-base leading-5"
      >
        <div className="mc-popup-header px-[14px] py-[10px] text-mc-50">Financials</div>
        <div className="p-4">
          <div className="flex justify-between gap-2">
            <span className="text-mc-50">Revenue Focus</span>
            <span className="text-mc-green">+18.4%</span>
          </div>
          <span className="mt-2 block text-mc-300">Press ESC to exit</span>
        </div>
      </motion.div>
    </div>
  );
}
