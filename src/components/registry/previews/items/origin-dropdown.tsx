import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-start justify-center pt-4 p-3 pointer-events-none">
            <div className="relative">
              <span className="mc-button mc-button-general inline-flex h-[52px] min-w-[200px] items-center justify-between gap-[12px] px-[16px] text-base leading-[20px] whitespace-nowrap">
                Account
                {hovered ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
              </span>
              <motion.div
                animate={{
                  opacity: hovered ? 1 : 0,
                  y: hovered ? 0 : -8,
                }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="absolute top-full left-0 z-10 mt-[8px] w-[240px] mc-popup-frame"
              >
                <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] py-[6px] text-base text-mc-50">
                  <span className="min-w-0 flex-[1_0_0] truncate text-center">Account</span>
                  <span className="inline-flex shrink-0 items-center gap-[8px]">
                    <span className="mc-cross-button" />
                  </span>
                </div>
                <div className="flex flex-col">
                  <div className="mc-menu-row flex min-h-[52px] items-center px-[14px] text-base">Profile</div>
                  <div className="mc-menu-row flex min-h-[52px] items-center px-[14px] text-base">Preferences</div>
                </div>
              </motion.div>
            </div>
          </div>
        );
}
