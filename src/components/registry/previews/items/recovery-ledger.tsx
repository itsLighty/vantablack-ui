import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <div className="mc-popup-frame w-full max-w-[300px] overflow-hidden pointer-events-none">
        <div className="mc-popup-header flex h-10 min-h-0 items-center justify-center text-base text-mc-50">Recovery Ledger</div>
        <div className="space-y-2 p-2">
          <motion.div
            animate={{ y: hovered ? -2 : 0 }}
            className="mc-selected flex items-center justify-between gap-2 px-2 py-2"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span className="size-3 shrink-0 border-2 border-mc-900 bg-[#387e24]" />
              <span className="truncate text-base text-mc-50">Head v3</span>
            </div>
            <span className="shrink-0 mc-tag mc-tag-green text-base">Current</span>
          </motion.div>
          <div className="flex items-center justify-between gap-2 px-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="size-3 shrink-0 border-2 border-mc-900 bg-mc-800" />
              <span className="truncate text-base text-mc-50">Snapshot v2</span>
            </div>
            <span className="mc-button flex h-11 items-center gap-2 px-3 text-base">
              <RotateCcw className="size-4" />
              Revert
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
