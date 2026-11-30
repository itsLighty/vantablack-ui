import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-4">
      <div className="flex items-center gap-2 pointer-events-none">
        {/* Ore green CTA + stone secondary (mc-button construction) */}
        <motion.span
          animate={{ y: hovered ? -2 : 0 }}
          className={`mc-button mc-button-colored inline-flex h-[52px] items-center gap-2 px-[10px] text-base ${hovered ? 'mc-button-highlighted' : ''}`}
        >
          <Sparkles className="size-6" />
          Primary
        </motion.span>
        <span className="mc-button mc-button-general inline-flex h-[52px] items-center px-[10px] text-base">
          Secondary
        </span>
      </div>
    </div>
  );
}
