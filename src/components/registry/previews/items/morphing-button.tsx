import { motion } from 'framer-motion';
import { Check, Save } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-4">
            <motion.div
              animate={{ y: hovered ? -2 : 0 }}
              className="mc-button mc-button-colored h-[52px] w-[240px] px-[10px] text-base leading-[20px] text-mc-on-brand whitespace-nowrap flex items-center justify-center gap-[8px] pointer-events-none"
            >
              {hovered ? <Check className="size-6" /> : <Save className="size-6" />}
              <span>{hovered ? 'Saved' : 'Save Changes'}</span>
            </motion.div>
          </div>
        );
}
