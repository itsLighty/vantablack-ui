import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  const active = hovered ? 4 : 2;
  return (
    <div className="h-52 flex items-center justify-center p-3 pointer-events-none">
      <nav className="inline-flex items-center bg-black p-[2px]" aria-label="Pagination">
        {[1, 2, 3, 4, 5, 6].map((p) => {
          const isActive = p === active;
          return (
            <span
              key={p}
              className={`relative inline-flex h-[34px] min-w-[34px] items-center justify-center border-solid bg-[#48494a] px-[2px] text-base leading-none text-mc-50 ${
                isActive ? 'border-0' : 'border-2 [border-color:#6d6d6e_#2c2d2e_#2c2d2e_#6d6d6e]'
              }`}
            >
              <span className="relative z-10">{p}</span>
              {isActive && (
                <motion.span
                  layoutId="slide-pagination-card-pill"
                  className="absolute bottom-[2px] left-[calc(50%-8px)] h-[2px] w-4 bg-mc-50"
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
