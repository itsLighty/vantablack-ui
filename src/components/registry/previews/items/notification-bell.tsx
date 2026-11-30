import { motion } from 'framer-motion';
import { Bell } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-4">
            <motion.div
              animate={hovered ? { x: [0, -4, 4, -4, 2, 0] } : {}}
              transition={{ duration: 0.5 }}
              className="mc-button relative flex size-[52px] items-center justify-center text-mc-50 pointer-events-none"
            >
              <Bell className="size-6" />
              <motion.span
                animate={{ y: hovered ? [0, -2, 0] : 0 }}
                transition={{ repeat: hovered ? Infinity : 0, duration: 1 }}
                className="mc-tag mc-tag-red absolute -top-[16px] -right-[14px] min-w-[30px] text-base"
              >
                2
              </motion.span>
            </motion.div>
          </div>
        );
}
