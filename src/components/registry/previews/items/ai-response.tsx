import { motion } from 'framer-motion';
import { Sparkles, Copy, ExternalLink } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';
import { motionTransitions } from '../../../../lib/motion-tokens';

export default function AIResponsePreview({ isHovered = false, motionPaused = false }: ComponentPreviewProps) {
  return (
    <div className="h-full flex items-center justify-center p-4 select-none w-full">
      <motion.div
        animate={{ y: isHovered ? -2 : 0 }}
        transition={motionTransitions.springSnappy}
        className="mc-popup-frame w-full max-w-[340px] text-base"
      >
        {/* Ore header strip */}
        <div className="mc-popup-header flex min-h-[47px] items-center justify-between gap-2 px-[14px]">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="size-6 shrink-0 text-mc-aqua" />
            <span className="text-mc-50">EasyAI</span>
            <span className="text-mc-200 truncate">v2.0</span>
          </div>
          <span className="text-mc-green flex items-center gap-2 shrink-0">
            <span className={`size-2 bg-mc-green${motionPaused ? '' : ' animate-pulse'}`} />
            Streaming
          </span>
        </div>

        {/* Content */}
        <div className="px-3 py-3 text-mc-50 space-y-2">
          <p className="truncate">
            Exported <span className="text-mc-yellow">motion tokens</span>:
          </p>
          <div className="mc-field h-11 pl-3 text-mc-50 flex items-center justify-between">
            <span className="truncate">springSnappy</span>
            <span className="grid size-10 place-items-center shrink-0">
              <Copy className="size-6 text-mc-200" />
            </span>
          </div>
        </div>

        {/* Ore action strip */}
        <div className="mc-popup-actions flex h-11 items-center justify-between px-3 text-mc-200">
          <span className="flex items-center gap-2">
            <span>2 sources</span>
            <ExternalLink className="size-6" />
          </span>
          <span className={isHovered ? 'text-mc-50' : 'text-mc-aqua'}>Copy</span>
        </div>
      </motion.div>
    </div>
  );
}
