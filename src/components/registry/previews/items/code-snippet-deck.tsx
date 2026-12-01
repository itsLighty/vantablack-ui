import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-3">
            <motion.div
              animate={{ y: hovered ? -2 : 0 }}
              className="mc-popup-frame w-full max-w-[320px] overflow-hidden pointer-events-none"
            >
              <div className="mc-popup-header flex h-10 min-h-0 items-center px-[14px] text-base">
                <span className="truncate">client.ts</span>
              </div>
              <div className="p-2 text-base leading-5">
                <div className="flex items-end">
                  <span className="mc-tab mc-tab-selected z-10 h-[54px] px-3 flex items-center text-mc-50">TypeScript</span>
                  <span className="mc-tab -ml-[2px] h-[54px] px-3 flex items-center text-mc-50">cURL</span>
                </div>
                <div className="-mt-[2px] border-2 border-[#120c10] bg-[#1a1216] shadow-[inset_0_4px_0_0_#171014] px-2 pt-2 pb-1 text-mc-50">
                  <div className="truncate">import &#123; Vantablack &#125; from "@vantablack/sdk";</div>
                  <div className={hovered ? 'text-[#9ddf77] truncate' : 'text-[#aba092] truncate'}>
                    {hovered ? '// Connected to cluster' : '// Instant completions API'}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        );
}
