import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  const active = hovered ? 4 : 2;
  return (
    <div className="h-52 flex items-center justify-center p-3 pointer-events-none">
      <nav className="inline-flex items-center bg-mc-900 p-[2px]" aria-label="Pagination">
        {[1, 2, 3, 4, 5, 6].map((p) => {
          const isActive = p === active;
          return (
            <span
              key={p}
              className={`relative inline-flex h-[34px] min-w-[34px] items-center justify-center border-solid bg-[#392a32] px-[2px] text-base leading-none text-mc-50 ${
                isActive ? 'border-0 !text-mc-gold' : 'border-2 [border-color:#6e5c66_#1d1419_#1d1419_#6e5c66]'
              }`}
            >
              <span className="relative z-10">{p}</span>
              {isActive && (
                <motion.span
                  layoutId="slide-pagination-card-pill"
                  className="absolute bottom-[2px] left-[calc(50%-8px)] h-[2px] w-4 bg-[#e1be7b]"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </span>
          );
        })}
      </nav>
    </div>
  );
}
