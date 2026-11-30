import { motion } from 'framer-motion';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

/* Ore UI: a row in an Ore popup frame; on hover it becomes the selected entry
   (#48494a face with dark top / light bottom rule) and unfolds its details
   in a sunken well. */
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  const Chevron = hovered ? ChevronDown : ChevronRight;
  return (
    <div className="flex h-52 items-center justify-center p-3">
      <div className="mc-popup-frame pointer-events-none w-full max-w-[280px] overflow-hidden text-base">
        <div className={'flex items-center justify-between gap-2 px-2 py-[6px] ' + (hovered ? 'mc-selected' : '')}>
          <div className="flex min-w-0 items-center gap-2">
            <Chevron className="size-6 shrink-0 text-[#b1b2b5]" />
            <span className="mc-slot grid size-[40px] shrink-0 place-items-center text-[#ffffff]">AW</span>
            <span className="truncate text-[#ffffff]">Alex Wright</span>
          </div>
          <span className="shrink-0 text-[#ffffff]">$2,450</span>
        </div>
        <motion.div
          initial={false}
          animate={{ height: hovered ? 'auto' : 0, opacity: hovered ? 1 : 0 }}
          className="overflow-hidden bg-[#313233] shadow-[inset_0_4px_0_#242425]"
        >
          <div className="flex justify-between gap-2 px-2 pt-[10px] pl-10">
            <span className="truncate text-[#b1b2b5]">Plan</span>
            <span className="truncate text-[#ffffff]">Enterprise</span>
          </div>
          <div className="flex items-center justify-between gap-2 px-2 pt-[4px] pb-[8px] pl-10">
            <span className="truncate text-[#b1b2b5]">Status</span>
            <span className="mc-tag mc-tag-green">Active</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
