import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

/* Ore UI: a popup card with 1× text and a square lens framed by the Ore
   selection frame (1-unit outline + white ring), showing the text at 2×. */
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="relative flex h-52 items-center justify-center overflow-hidden p-4">
      <div className="pointer-events-none relative w-full max-w-[232px] mc-popup-frame mc-popup-body text-center">
        <span className="text-base text-[#dcd1bc]">Normal Res</span>
        <motion.div
          animate={{ x: hovered ? [0, 30, -30, 0] : 0 }}
          transition={{ duration: 3, repeat: hovered ? Infinity : 0 }}
          className="absolute top-1/2 left-1/2 -mt-10 -ml-10 grid size-20 place-items-center border-2 border-[#fbf9de] bg-[#120c10] text-2xl text-[#fbf9de] shadow-[0_0_0_2px_#120c10]"
        >
          2x
        </motion.div>
      </div>
    </div>
  );
}
