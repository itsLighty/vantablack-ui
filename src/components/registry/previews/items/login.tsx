import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-3">
            <motion.div
              animate={{ y: hovered ? -2 : 0 }}
              className="mc-popup-frame w-full max-w-[260px] flex flex-col pointer-events-none"
            >
              <div className="mc-popup-header flex h-9 min-h-0 items-center justify-center text-base text-mc-50">Welcome back</div>
              <div className="p-3">
                <div className="mc-field h-[46px] px-3 pt-[4px] text-base leading-5 text-mc-300 flex items-center">
                  <span className="truncate">************</span>
                </div>
              </div>
              <div className="mc-popup-actions px-2 py-2">
                <div
                  className="mc-button mc-button-colored h-[44px] text-base leading-5 text-mc-on-brand flex items-center justify-center whitespace-nowrap"
                  style={hovered ? { '--_face': 'var(--_bg-h)', '--_stroke': 'var(--_st-h)', '--_light': 'var(--_lt-h)' } as import('react').CSSProperties : undefined}
                >
                  Sign In
                </div>
              </div>
            </motion.div>
          </div>
        );
}
