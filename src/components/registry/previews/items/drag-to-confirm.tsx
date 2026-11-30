import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

/* Ore UI: a sunken Ore well whose stone handle carries a pixel icon; on hover
   it slides across, the track fills Ore green and confirms. */
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="flex h-52 items-center justify-center p-4">
      <div className="pointer-events-none relative flex h-[52px] w-[252px] items-center overflow-hidden border-2 border-[#1e1e1f] bg-[#313233] shadow-[inset_0_4px_0_#242425]">
        {/* fill */}
        <motion.div
          animate={{ width: hovered ? '100%' : '26px' }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="absolute top-0 bottom-0 left-0 bg-[#387e24] shadow-[inset_0_2px_0_rgb(255_255_255/0.2)]"
        />

        {/* text */}
        <div className="absolute inset-0 z-10 flex items-center justify-center pl-[52px] text-base">
          <motion.span
            animate={{ opacity: hovered ? 0 : 1, x: hovered ? 10 : 0 }}
            transition={{ duration: 0.18 }}
            className="text-[#ffffff]"
          >
            Slide to confirm
          </motion.span>
        </div>
        <motion.span
          initial={false}
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 z-10 flex items-center justify-center pr-[52px] text-base text-[#ffffff]"
        >
          Confirmed
        </motion.span>

        {/* handle */}
        <motion.div
          animate={{ x: hovered ? 196 : 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="mc-button mc-button-general absolute top-0 bottom-0 left-0 z-20 flex !min-h-0 w-[52px] items-center justify-center"
        >
          {hovered ? (
            <svg viewBox="0 0 7 7" width={14} height={14} fill="#1e1e20" aria-hidden shapeRendering="crispEdges">
              <path d="M6 1h1v1H6zM5 2h1v1H5zM4 3h1v1H4zM3 4h1v1H3zM2 5h1v1H2zM1 4h1v1H1zM0 3h1v1H0z" />
            </svg>
          ) : (
            <ChevronRight className="size-6" />
          )}
        </motion.div>
      </div>
    </div>
  );
}
