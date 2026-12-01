import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

// A native-size pixel shelf (no fractional scaling, so the GUI pixels stay crisp).
const books = [
  { id: 'gatsby', title: 'Gatsby', color: '#4d3b45', ink: '#fbf9de', w: 28, h: 132 },
  { id: 'pride', title: 'Pride', color: '#f3eed5', ink: '#1e1418', w: 36, h: 124 },
  { id: 'moby', title: 'Moby', color: '#2e6be5', ink: '#fbf9de', w: 44, h: 140 },
  { id: 'franken', title: 'Shelley', color: '#c93636', ink: '#fbf9de', w: 30, h: 128 },
  { id: 'walden', title: 'Walden', color: '#aba092', ink: '#1e1418', w: 32, h: 134 },
];

const bevel = 'inset 0 0 0 2px #120c10, inset 4px 4px 0 0 rgba(255,255,255,0.2), inset 0 -6px 0 0 rgba(0,0,0,0.3)';

export default function BookshelfPreview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="h-52 w-full overflow-hidden flex items-center justify-center p-2 pointer-events-none">
      <div className="relative flex flex-col items-center">
        <div className="flex items-end gap-1 px-4">
          {books.map((b, i) => (
            <motion.div
              key={b.id}
              className="flex flex-col items-center justify-between py-2"
              style={{ width: b.w, height: b.h, background: b.color, boxShadow: bevel, color: b.ink }}
              animate={{ y: isHovered && i === 2 ? -12 : 0 }}
              transition={{ type: 'spring', duration: 0.5, bounce: 0.15 }}
            >
              <span className="block h-1" style={{ width: 12, background: b.ink, opacity: 0.5 }} />
              <span
                className="text-base leading-[18px] whitespace-nowrap overflow-hidden max-h-[70%]"
                style={{ writingMode: 'vertical-rl', textShadow: b.ink === '#fbf9de' ? undefined : 'none' }}
              >
                {b.title}
              </span>
              <span className="block size-2" style={{ background: b.ink, opacity: 0.5 }} />
            </motion.div>
          ))}
        </div>
        <div className="h-[16px] w-[240px] border-2 border-[#120c10] bg-[#6e5c66] shadow-[inset_0_2px_0_0_rgba(255,255,255,0.2),inset_0_-4px_0_0_#392a32]" />
      </div>
    </div>
  );
}
