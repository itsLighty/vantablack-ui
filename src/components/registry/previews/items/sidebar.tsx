import { motion } from 'framer-motion';
import { Folder, Home, Inbox, Settings } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

const items = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'inbox', label: 'Inbox', Icon: Inbox, badge: '4' },
  { id: 'projects', label: 'Projects', Icon: Folder },
  { id: 'settings', label: 'Settings', Icon: Settings },
];

const SPRING = { type: 'spring', stiffness: 420, damping: 34 } as const;
const ROW = 40;

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const activeIndex = isHovered ? 2 : 1;
  return (
    <div className="h-52 flex items-center justify-center p-4 pointer-events-none">
      <div className="w-52 border-2 border-mc-900 bg-mc-800 p-1">
        {/* items with gliding list selection */}
        <div className="relative">
          <motion.span
            aria-hidden
            initial={false}
            animate={{ y: activeIndex * ROW }}
            transition={SPRING}
            className="mc-selected-nav absolute inset-x-0 top-0 h-10"
          />
          {items.map(({ id, label, Icon, badge }, i) => (
            <div
              key={id}
              className={`relative flex h-10 items-center gap-2 px-2 text-base ${
                i === activeIndex ? 'text-[#e1be7b]' : 'text-mc-200'
              }`}
            >
              <Icon className="size-4 shrink-0" />
              <span className="flex-1 truncate">{label}</span>
              {badge && (
                <span className="shrink-0 mc-popup-badge text-base">{badge}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
