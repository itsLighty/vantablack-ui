import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3 pointer-events-none">
      <div className="w-full max-w-[240px]">
        <div className="text-base leading-5 text-mc-300 mb-2">Workspace</div>
        <div
          className={cn(
            'mc-button mc-button-general relative h-[52px] px-4 flex items-center justify-between gap-2 text-base leading-5',
            hovered && 'mc-button-highlighted'
          )}
        >
          <span className="truncate">Design Team</span>
          <motion.span
            animate={{ y: hovered ? -2 : 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="flex size-4 shrink-0"
          >
            {hovered ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </motion.span>
        </div>
      </div>
    </div>
  );
}
