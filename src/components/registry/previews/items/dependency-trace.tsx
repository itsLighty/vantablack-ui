import { motion } from 'framer-motion';
import { Database, Globe } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

/* Ore UI: two selectable icon tiles joined by a pixel wire that turns from a
   dashed grey line into a solid Ore green one when traced; the traced source
   tile becomes the current (green, sunk) tile. */
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="flex h-52 items-center justify-center p-3">
      <div className="pointer-events-none flex items-start gap-2">
        <div className="flex flex-col items-center gap-[6px]">
          <div className={`mc-button mc-selectable grid size-[54px] place-items-center ${hovered ? 'mc-button-current' : 'mc-button-general'}`}>
            <Globe className="size-6" />
          </div>
          <span className={`mc-tag text-base ${hovered ? 'mc-tag-green' : 'mc-tag-dark'}`}>API</span>
        </div>
        <motion.div
          animate={{ opacity: hovered ? 1 : 0.7 }}
          className="mt-[26px] h-[2px] w-12"
          style={{
            background: hovered ? '#9ddf77' : 'repeating-linear-gradient(90deg, #8c8d90 0 4px, transparent 4px 8px)',
          }}
        />
        <div className="flex flex-col items-center gap-[6px]">
          <div className="mc-button mc-selectable grid size-[54px] place-items-center">
            <Database className="size-6" />
          </div>
          <span className="mc-tag mc-tag-dark text-base">DB</span>
        </div>
      </div>
    </div>
  );
}
