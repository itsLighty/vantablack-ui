import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

// Mini Ore navbar: popup bar, slot logo, an Ore horizontal-navbar tab pair
// (joined at one unit, the current tab sunk into #373a39 with the white
// line), one green CTA.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <motion.div
        animate={{ y: hovered ? -2 : 0 }}
        className="mc-popup !border-[8px] w-full max-w-[320px] px-1 flex items-center justify-between gap-2 pointer-events-none text-base leading-5"
      >
        <span className="mc-slot flex size-11 shrink-0 items-center justify-center text-mc-50">E</span>
        <div className="flex items-end pl-[2px]">
          <span className={`mc-tab -ml-[2px] flex h-[54px] items-center px-3 text-mc-50${hovered ? '' : ' mc-tab-selected z-[1]'}`}>Docs</span>
          <span className={`mc-tab -ml-[2px] flex h-[54px] items-center px-3 text-mc-50${hovered ? ' mc-tab-selected z-[1]' : ''}`}>Blog</span>
        </div>
        <span className="mc-button mc-button-colored flex h-[44px] items-center px-3 whitespace-nowrap">Launch</span>
      </motion.div>
    </div>
  );
}
