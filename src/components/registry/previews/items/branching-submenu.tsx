import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

const SPRING = { type: 'spring', stiffness: 420, damping: 34 } as const;
const BRANCHES = [
  { id: 'build', label: 'Build', children: ['Registry sync', 'Type check', 'SEO audit'] },
  { id: 'review', label: 'Review', children: ['Motion pass', 'Accessibility'] },
];
// Ore menu row hover face: #373a39 inside the #999999 frame (white = focus only)
const ACTIVE = 'bg-[#373a39] shadow-[inset_0_0_0_2px_#373a39,inset_0_0_0_4px_#999999]';

// A native-size miniature: two Ore titled popups of joined menu rows.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const active = isHovered ? 1 : 0;
  return (
    <div className="h-52 flex items-center justify-center p-2 pointer-events-none">
      <div className="grid w-[340px] grid-cols-[132px_1fr] items-start gap-2 text-base">
        <div className="mc-popup-frame flex flex-col">
          <div className="mc-popup-header flex h-9 min-h-0 items-center justify-center">Menu</div>
          {BRANCHES.map((b, i) => (
            <div key={b.id} className="mc-menu-row relative flex items-center justify-between px-[14px] py-[12px] leading-5">
              {i === active && (
                <motion.span layoutId="preview-branch-sel" transition={SPRING} className={`absolute inset-0 ${ACTIVE}`} />
              )}
              <span className="relative">{b.label}</span>
              <ChevronRight className="relative size-4" />
            </div>
          ))}
        </div>
        <div className="mc-popup-frame">
          <div className="mc-popup-header flex h-9 min-h-0 items-center justify-center">{BRANCHES[active].label}</div>
          <motion.div
            key={BRANCHES[active].id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING}
            className="flex flex-col"
          >
            {BRANCHES[active].children.map((c) => (
              <div key={c} className="mc-menu-row flex items-center px-[14px] py-[12px] leading-5">
                <span className="truncate">{c}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
