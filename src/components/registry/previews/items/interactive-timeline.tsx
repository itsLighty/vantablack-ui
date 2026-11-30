import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { OreSpinner } from '../../../../lib/mc';
import type { ComponentPreviewProps } from '../types';

// Two timeline rows: slot nodes on a 2-GUI-px track, the active row selected.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-3">
            <div className="w-full max-w-[280px] space-y-2 pointer-events-none text-base leading-[18px]">
              <motion.div animate={{ x: hovered ? 2 : 0 }} className="flex items-center gap-2 p-1">
                <span className="mc-slot flex size-9 shrink-0 items-center justify-center">
                  <Check className="size-6 text-mc-green" />
                </span>
                <span className="truncate text-mc-50">Build verified</span>
                <span className="ml-auto text-mc-green">48s</span>
              </motion.div>
              <motion.div animate={{ x: hovered ? 4 : 0 }} className="mc-selected flex items-center gap-2 p-1">
                <span className="mc-slot flex size-9 shrink-0 items-center justify-center text-mc-yellow">
                  {hovered ? <Check className="size-6 text-mc-green" /> : <OreSpinner cell={2} />}
                </span>
                <span className="truncate text-mc-50">Replication</span>
                <span className={hovered ? 'ml-auto text-mc-green' : 'ml-auto text-mc-yellow'}>{hovered ? 'Done' : 'Active'}</span>
              </motion.div>
            </div>
          </div>
        );
}
