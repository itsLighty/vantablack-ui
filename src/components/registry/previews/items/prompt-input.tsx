import { motion } from 'framer-motion';
import { ArrowUp, ChevronDown, FileText, Paperclip, X } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';
import { motionTransitions } from '../../../../lib/motion-tokens';

/* Compact catalog-card rendering of <PromptInput />: attachment chip,
   Ore textbox, stone model dropdown and the green send button. */

export default function PromptInputPreview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="flex h-52 w-full select-none items-center justify-center overflow-hidden px-2 py-2 pointer-events-none text-base leading-[20px]">
      <motion.div animate={{ y: isHovered ? -2 : 0 }} transition={motionTransitions.springSnappy} className="w-full max-w-[300px]">
        <div className="mc-popup !border-[8px]">
          {/* attachment chip */}
          <div className="mb-[8px] flex w-fit max-w-full items-center gap-[8px] bg-[#48494a] p-[2px] shadow-[0_0_0_2px_#1e1e1f]">
            <span className="mc-slot grid size-11 shrink-0 place-items-center text-mc-50">
              <FileText className="size-6" />
            </span>
            <span className="min-w-0">
              <span className="block max-w-[130px] truncate text-mc-50">launch-brief.pdf</span>
            </span>
            <span className="mc-button grid size-11 shrink-0 place-items-center p-0">
              <X className="size-4" />
            </span>
          </div>

          {/* field */}
          <div className={`mc-field flex h-[46px] items-center px-[12px] pt-[4px] ${isHovered ? 'mc-field-highlighted' : ''}`}>
            <p className="truncate text-mc-field-text">
              Summarize this brief<span className="text-mc-field-text">_</span>
            </p>
          </div>

          {/* toolbar */}
          <div className="mt-[8px] flex items-center justify-between gap-[8px]">
            <div className="flex min-w-0 items-center gap-[8px]">
              <span className="mc-button grid size-11 place-items-center p-0">
                <Paperclip className="size-6" />
              </span>
              <span className="mc-button mc-button-general inline-flex h-11 items-center gap-[8px] px-[10px]">
                <span className="truncate">Fast</span>
                <ChevronDown className="size-6 shrink-0" />
              </span>
            </div>
            <span className="mc-button mc-button-colored grid size-11 shrink-0 place-items-center p-0">
              <ArrowUp className="size-6" />
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
