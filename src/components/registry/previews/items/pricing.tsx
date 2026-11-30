import { motion } from 'framer-motion';
import { Pricing } from '../../../ui/Pricing';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 w-full flex items-center justify-center p-2 pointer-events-none overflow-hidden select-none">
            <div className="w-[300px] h-[195px] flex items-center justify-center overflow-hidden">
              <motion.div
                animate={{ scale: 0.5, y: hovered ? -4 : 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                className="origin-center shrink-0 flex items-center justify-center"
                style={{ width: 600 }}
              >
                <Pricing columns={2} className="w-[600px]" />
              </motion.div>
            </div>
          </div>
        );
}
