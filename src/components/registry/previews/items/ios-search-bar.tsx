import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';
import { OreSearchGlyph } from '../../../ui/IOSSearchBar';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-4">
            <motion.div
              animate={{ width: hovered ? '260px' : '200px' }}
              className={`mc-field h-[46px] px-3 py-[6px] gap-4 flex items-center justify-between text-base leading-5 pointer-events-none`}
              style={hovered ? { outline: '2px solid #fbf9de', outlineOffset: 0 } : undefined}
            >
              <OreSearchGlyph className={hovered ? 'text-mc-50' : 'text-mc-300'} />
              <span className={`min-w-0 flex-1 truncate ${hovered ? 'text-mc-50' : 'text-mc-300'}`}>{hovered ? 'components' : 'Search...'}</span>
              {hovered && (
                <span className="size-7 shrink-0 mc-cross-button" />
              )}
            </motion.div>
          </div>
        );
}
