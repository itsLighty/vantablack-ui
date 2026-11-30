import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3 pointer-events-none">
      <motion.div
        animate={{ scale: hovered ? [0.94, 1.02, 1] : 1, y: hovered ? 0 : 0 }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="mc-popup-frame w-full max-w-[300px] overflow-hidden text-center"
      >
        <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] py-0 pl-[14px] pr-[14px] text-base text-mc-50">
          <span className="min-w-0 flex-[1_0_0] truncate text-center">Confirm archive</span>
          <span className="inline-flex shrink-0 items-center gap-[8px]">
            <span className="mc-cross-button" />
          </span>
        </div>
        <div className="px-3 py-3 text-base text-mc-50">Content settles in</div>
        <div className="mc-popup-actions flex justify-center gap-2 p-2">
          <span className="mc-button mc-button-general flex h-11 flex-1 items-center justify-center text-base">Cancel</span>
          <span className="mc-button mc-button-colored flex h-11 flex-1 items-center justify-center text-base">Archive</span>
        </div>
      </motion.div>
    </div>
  );
}
