import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-4 select-none pointer-events-none">
            {/* The trigger is a plain stone button: hover = sprite swap, only the arrow nudges (2px steps) */}
            <div
              className={`mc-button h-10 w-[240px] px-2 text-base text-mc-50 flex items-center justify-center gap-2 ${
                hovered ? 'mc-button-highlighted' : ''
              }`}
            >
              <span>Start Journey</span>
              <motion.span
                animate={{ x: hovered ? 4 : 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                aria-hidden="true"
              >
                →
              </motion.span>
            </div>
          </div>
        );
}
