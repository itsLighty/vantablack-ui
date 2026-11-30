import { motion } from 'framer-motion';
import { Download, Trash2 } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <motion.div
        animate={{ y: hovered ? -4 : 0 }}
        className="mc-popup-frame flex flex-col overflow-hidden pointer-events-none"
      >
        <div className="mc-popup-header flex min-h-[47px] items-center gap-2 pl-[14px] pr-[14px]">
          <span className="mc-popup-badge shrink-0 text-base">3</span>
          <span className="min-w-0 flex-auto truncate whitespace-nowrap text-center text-base text-mc-50">items selected</span>
          <span className="inline-flex shrink-0 items-center gap-[8px]">
            <span className="mc-cross-button" />
          </span>
        </div>
        <div className="mc-popup-actions flex items-center justify-center gap-2 p-2">
          <span className="mc-button inline-flex h-11 items-center gap-2 whitespace-nowrap px-3 text-base">
            <Download className="size-4" />
            Export
          </span>
          <span className="mc-button mc-button-destructive inline-flex h-11 items-center gap-2 whitespace-nowrap px-3 text-base">
            <Trash2 className="size-4" />
            Delete
          </span>
        </div>
      </motion.div>
    </div>
  );
}
