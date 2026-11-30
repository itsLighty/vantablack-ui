import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

// Catalog thumbnail: green CTA over a stone secondary; on hover the CTA shows
// its hover face and the press squash (the component's signature motion).
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex flex-col items-center justify-center gap-[8px] p-4 pointer-events-none">
      <motion.span
        animate={{ scaleX: hovered ? 0.96 : 1, scaleY: hovered ? 0.94 : 1 }}
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        className={`mc-button mc-button-colored flex h-[52px] w-[240px] max-w-full items-center justify-center text-base leading-[20px] ${hovered ? 'mc-button-highlighted' : ''}`}
      >
        Save changes
      </motion.span>
      <span className="mc-button mc-button-general flex h-[52px] w-[240px] max-w-full items-center justify-center text-base leading-[20px]">
        Cancel
      </span>
    </div>
  );
}
