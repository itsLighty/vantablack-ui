import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

const SEARCH_GLYPH = ['.XXXX...', 'X....X..', 'X....X..', 'X....X..', 'X....X..', '.XXXX...', '.....XX.', '......XX'];

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              animate={{ y: hovered ? -2 : 0 }}
              className="mc-field h-[46px] w-[280px] max-w-full px-3 flex items-center gap-3 text-base"
            >
              <svg aria-hidden viewBox="0 0 8 8" width={16} height={16} fill="currentColor" shapeRendering="crispEdges" className="shrink-0 text-[#dcd1bc]">
                {SEARCH_GLYPH.flatMap((r, y) => Array.from(r).map((c, x) => (c === 'X' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} /> : null)))}
              </svg>
              {/* hover types a query (white is reserved for keyboard focus) */}
              {hovered ? (
                <span className="flex flex-1 items-center truncate text-mc-50">
                  button
                  <span aria-hidden className="ml-[2px] inline-block h-4 w-[2px] bg-mc-50" />
                </span>
              ) : (
                <span className="flex-1 truncate text-[#dcd1bc]">Command palette</span>
              )}
              <kbd className="mc-tag shrink-0">Ctrl K</kbd>
            </motion.div>
          </div>
        );
}
