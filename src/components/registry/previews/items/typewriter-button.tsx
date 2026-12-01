import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false, isInViewport = true }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-4">
            <motion.div
              className={`mc-button mc-button-colored h-[52px] px-[10px] text-base text-[#1e1418] flex items-center pointer-events-none whitespace-nowrap ${hovered ? "mc-button-highlighted" : ''}`}
            >
              <span>{hovered ? 'npx vantablack add' : 'vantablack deploy'}</span>
              <motion.span
                animate={isInViewport ? { opacity: [1, 0] } : { opacity: 1 }}
                transition={{ repeat: isInViewport ? Infinity : 0, duration: 0.6 }}
              >
                _
              </motion.span>
            </motion.div>
          </div>
        );
}
