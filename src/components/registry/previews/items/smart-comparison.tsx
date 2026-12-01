import { motion } from 'framer-motion';
import { cn } from '../../../../lib/utils';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <motion.div
        animate={{ y: hovered ? -2 : 0 }}
        className={cn(
          'w-full max-w-[280px] bg-[#1a1216] pointer-events-none',
          hovered ? 'shadow-[0_0_0_2px_#fbf9de]' : 'shadow-[0_0_0_2px_#120c10]'
        )}
      >
        <div className="mc-popup-header flex items-center justify-between gap-2 h-10 min-h-0 px-[14px]">
          <span className="text-base leading-5 text-mc-50 truncate">Pro Tier</span>
          <span className="text-base leading-5 text-mc-50 shrink-0">
            $29<span className="text-mc-300">/mo</span>
          </span>
        </div>
        <div className="text-base leading-5 text-mc-300">
          <div className="flex items-center justify-between gap-2 h-10 px-3">
            <span className="truncate">Multi-Region</span>
            <svg viewBox="0 0 7 7" width={14} height={14} fill="currentColor" aria-hidden className="shrink-0 text-mc-green">
              <path d="M6 1h1v1H6zM5 2h1v1H5zM4 3h1v1H4zM3 4h1v1H3zM2 5h1v1H2zM1 4h1v1H1zM0 3h1v1H0z" />
            </svg>
          </div>
          <div className="flex items-center justify-between gap-2 h-10 px-3 border-t-2 border-[#1d1419]">
            <span className="truncate">Nodes</span>
            <span className="text-mc-50">250</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
