import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-3">
            <div className="w-full max-w-[260px] relative pointer-events-none">
              <div className="border-2 border-[#120c10] bg-[#1a1216] p-1 mb-3">
                <div className="mc-selected min-h-11 px-3 flex items-center gap-3">
                  <span className="mc-checkbox mc-checkbox-checked shrink-0" />
                  <span className="text-base text-mc-50 truncate">3 items selected</span>
                </div>
              </div>
              <motion.div
                animate={{ y: hovered ? 0 : 4, opacity: hovered ? 1 : 0.7 }}
                className="border-2 border-[#120c10] mc-popup-actions flex gap-2 px-2 py-3 text-base"
              >
                <span className="mc-button mc-button-colored h-11 flex-1 px-[10px] flex items-center justify-center">Archive</span>
                <span className="mc-button mc-button-destructive h-11 flex-1 px-[10px] flex items-center justify-center">Delete</span>
              </motion.div>
            </div>
          </div>
        );
}
