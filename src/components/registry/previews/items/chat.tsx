import { motion } from 'framer-motion';
import { Send, Bot, User } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';
import { motionTransitions } from '../../../../lib/motion-tokens';

export default function ChatPreview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="h-full flex items-center justify-center p-2 select-none w-full pointer-events-none">
      <motion.div
        animate={{ y: isHovered ? -2 : 0 }}
        transition={motionTransitions.springSnappy}
        className="mc-popup w-full max-w-[340px] p-0 space-y-2"
      >
        {/* User Message */}
        <div className="flex items-start justify-end gap-2">
          <div className="bg-mc-750 border-2 border-mc-950 px-2 py-1 text-base leading-[18px] text-mc-50 max-w-[240px] truncate">
            How do I add Vantablack UI?
          </div>
          <div className="mc-slot size-9 flex items-center justify-center text-mc-50 shrink-0">
            <User className="size-6" />
          </div>
        </div>

        {/* Assistant Response */}
        <div className="flex items-start gap-2">
          <div className="mc-slot size-9 flex items-center justify-center text-mc-50 shrink-0">
            <Bot className="size-6" />
          </div>
          <div className="min-w-0 bg-mc-950 border-2 border-mc-700 px-2 py-1 text-base leading-[18px] text-mc-50">
            <p className="truncate">Run the CLI:</p>
            <p className="truncate text-mc-field-text bg-mc-800 px-1">npx shadcn add vantablack-ui</p>
          </div>
        </div>

        {/* Mini Composer */}
        <div className="flex items-center gap-1">
          <div className="mc-field flex-1 h-10 flex items-center px-2 text-base text-mc-uneditable truncate">
            Ask something...
          </div>
          <div className="mc-button size-10 flex items-center justify-center text-mc-50 shrink-0">
            <Send className="size-6" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
