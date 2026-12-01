import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <div className="mc-popup-frame w-full max-w-[280px] overflow-hidden pointer-events-none">
        <div className="mc-popup-header flex h-10 min-h-0 items-center justify-center text-base text-mc-50">Create account</div>
        <div className="space-y-2 p-2">
          <div className="mc-field flex h-11 items-center px-3 text-base text-mc-field-text">••••••••</div>
          <div className="mc-progress flex gap-[2px]">
            {[0, 1, 2, 3].map((i) => (
              <motion.div
                key={i}
                initial={false}
                animate={{ backgroundColor: i < (hovered ? 4 : 2) ? (hovered ? '#9ddf77' : '#d9a441') : 'rgba(217,164,65,0)' }}
                className="h-full flex-1"
              />
            ))}
          </div>
          <div className="flex justify-between text-base text-mc-300">
            <span>Strength</span>
            <span className={hovered ? 'text-mc-green' : 'text-mc-yellow'}>{hovered ? 'Strong' : 'Fair'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
