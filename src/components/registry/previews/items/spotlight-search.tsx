import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <motion.div
        animate={{ y: hovered ? -2 : 0 }}
        className="w-full max-w-[280px] flex flex-col bg-[#2a1d24] shadow-[0_0_0_2px_#120c10] pointer-events-none"
      >
        <div className="p-3 flex flex-col gap-3">
          <div className="mc-field flex h-[46px] items-center gap-3 px-3 text-base leading-5 text-mc-300">
            <svg viewBox="0 0 8 8" width={16} height={16} fill="currentColor" aria-hidden className="shrink-0">
              <path d="M1 0h3v1H1zM0 1h1v3H0zM4 1h1v3H4zM1 4h3v1H1zM4 5h1v1H4zM5 6h1v1H5zM6 7h1v1H6z" />
            </svg>
            <span className="truncate">Search...</span>
          </div>
          <div className="mc-list p-1">
            <div className={hovered ? 'mc-selected flex h-10 items-center px-3' : 'flex h-10 items-center px-3'}>
              <span className="truncate text-base leading-5 text-mc-50">Magnetic Button</span>
            </div>
            <div className="flex h-10 items-center px-3">
              <span className="truncate text-base leading-5 text-mc-50">Spotlight Card</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
