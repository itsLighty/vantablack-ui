import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

// Catalog thumbnail: the success state on the dark popup panel.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <motion.div
        animate={{ y: hovered ? -2 : 0 }}
        className="mc-popup w-full max-w-[280px] space-y-2 pointer-events-none text-base leading-[20px]"
      >
        <div className="flex items-center gap-2">
          <span className="mc-slot grid size-12 shrink-0 place-items-center text-mc-50">
            <Check className="size-6 text-mc-green" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-mc-green">Payment Successful</div>
            <div className="truncate text-mc-50">$149.00</div>
          </div>
        </div>
        <div className="mc-separator-top" aria-hidden />
        <div className="flex justify-between gap-2 text-[#dcd1bc]">
          <span className="truncate">Apple Pay</span>
          <span className="shrink-0 text-mc-50">4242</span>
        </div>
      </motion.div>
    </div>
  );
}
