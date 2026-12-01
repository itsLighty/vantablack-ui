import { motion } from 'framer-motion';
import { Cpu, Trash2 } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

// Catalog thumbnail: an Ore popup with one list row; on hover the row is
// takes the #392a32 hover face and its red delete button appears.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <div className="mc-popup-frame w-full max-w-[300px] pointer-events-none text-base leading-[20px]">
        <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] py-[6px]">
          <span className="min-w-0 flex-[1_0_0] truncate text-center text-mc-50">Resources</span>
          <span className="inline-flex shrink-0 items-center gap-[8px]">
            <span className="mc-popup-badge">3</span>
          </span>
        </div>
        <div className="p-[8px]">
          <div className={`flex items-center gap-[12px] p-[8px] ${hovered ? 'bg-[#392a32]' : ''}`}>
            <span className="mc-slot grid size-12 shrink-0 place-items-center text-mc-50">
              <Cpu className="size-6" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-mc-50">Edge Cluster</div>
              <div className="truncate text-[#dcd1bc]">12 workers</div>
            </div>
            <motion.span
              animate={{ opacity: hovered ? 1 : 0 }}
              transition={{ duration: 0.12 }}
              className="mc-button mc-button-destructive grid size-11 shrink-0 place-items-center p-0"
            >
              <Trash2 className="size-4" />
            </motion.span>
          </div>
        </div>
      </div>
    </div>
  );
}
