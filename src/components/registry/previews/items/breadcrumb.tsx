import { motion } from 'framer-motion';
import { ChevronRight, Home, FolderGit2, Layers } from 'lucide-react';
import type { ComponentPreviewProps } from '../types';

const spring = { type: 'spring', stiffness: 450, damping: 35 } as const;

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  // Gliding selection outline shifts between breadcrumbs on hover
  const activeIndex = isHovered ? 2 : 1;

  const items = [
    { label: 'Home', icon: <Home className="size-4" /> },
    { label: 'Docs', icon: <Layers className="size-4" /> },
    { label: 'Crumb', icon: <FolderGit2 className="size-4" /> },
  ];

  return (
    <div className="h-52 flex flex-col items-center justify-center p-4 pointer-events-none select-none">
      <div className="flex items-center mc-popup-frame p-1">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const isActive = idx === activeIndex;

          return (
            <div key={item.label} className="flex items-center">
              {idx > 0 && <ChevronRight className="size-4 mx-1 text-[#aba092]" />}
              <div
                className={`relative flex h-11 items-center gap-2 px-2 text-base ${
                  isLast ? 'text-mc-50' : 'text-[#dcd1bc]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="preview-breadcrumb-pill"
                    transition={spring}
                    className="absolute inset-0 bg-[#392a32]"
                  />
                )}
                <span className="relative z-10 flex size-4 items-center justify-center">{item.icon}</span>
                <span className="relative z-10">{item.label}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
