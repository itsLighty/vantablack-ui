import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

// Ore popup list: the open FAQ entry's header takes the hover face; white is focus only.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <motion.div
        animate={{ y: hovered ? -2 : 0 }}
        className="mc-popup !border-[4px] w-full max-w-[280px] pointer-events-none flex flex-col gap-[4px] text-base leading-5"
      >
        <div>
          <div className="flex items-center justify-between gap-2 bg-[#424444] px-3 py-3 text-mc-50">
            <span>How to use the CLI?</span>
            <ChevronUp className="size-6 text-mc-50" />
          </div>
          <div className="px-3 pt-2 text-mc-300">Run npx shadcn add ...</div>
        </div>
        <div className="flex items-center justify-between gap-2 px-3 py-3 text-mc-50">
          <span>Is it free?</span>
          <ChevronDown className="size-6 text-mc-300" />
        </div>
      </motion.div>
    </div>
  );
}
