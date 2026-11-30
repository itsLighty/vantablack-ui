import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

/* Ore UI: three popup cards stacked in depth; the front card slides forward on
   hover (no rotation, so the pixel art stays square). */
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="flex h-52 items-center justify-center p-4" style={{ perspective: '600px' }}>
      <div className="pointer-events-none relative flex h-24 w-52 items-center justify-center" style={{ transformStyle: 'preserve-3d' }}>
        <motion.div
          animate={{ z: hovered ? -60 : -40, y: -16, opacity: hovered ? 0.3 : 0.4 }}
          className="absolute h-16 w-44 mc-popup-frame"
        />
        <motion.div
          animate={{ z: hovered ? -30 : -20, y: -8, opacity: hovered ? 0.6 : 0.7 }}
          className="absolute h-[72px] w-48 mc-popup-frame"
        />
        <motion.div
          animate={{ z: 0, y: hovered ? 8 : 0 }}
          className="absolute flex h-[88px] w-52 flex-col mc-popup-frame"
        >
          <span className="mc-popup-header min-h-0 px-[10px] py-[4px] text-base text-[#ffffff]">Spatial Layer</span>
          <span className="px-[10px] py-[8px] text-base text-[#b1b2b5]">
            <span className="text-[#9ddf77]">translateZ</span> depth
          </span>
        </motion.div>
      </div>
    </div>
  );
}
