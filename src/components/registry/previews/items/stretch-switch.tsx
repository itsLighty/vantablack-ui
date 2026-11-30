import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

// Mirrors StretchSwitch: Ore switch (25 × 14 units) with a stone handle that
// stretches 2 units while it travels.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3 pointer-events-none">
      <div className="w-full max-w-[240px] flex items-center justify-between gap-4">
        <span className="text-base text-mc-50 truncate">Reduce motion</span>
        <span data-state={hovered ? 'checked' : 'unchecked'} className="mc-switch">
          {/* Handle base = top 0 / left 0 of the 50 × 28 switch box. It
              stretches 2 units mid-travel, then settles square at x 22. */}
          <motion.span
            initial={false}
            animate={{
              x: hovered ? [0, 10, 22] : [22, 10, 0],
              y: [0, 2, 0],
              width: [28, 32, 28],
              height: [28, 24, 28],
            }}
            transition={{ duration: 0.32, times: [0, 0.5, 1], ease: 'easeOut' }}
            style={{ width: 28, height: 28, translate: 'none' }}
            className="mc-switch-handle block"
          />
        </span>
      </div>
    </div>
  );
}
