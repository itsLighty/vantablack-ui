import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

/* Ore UI: a green CTA; on hover the Ore tooltip (#48494a bubble, notched
   1-unit outline, asymmetric 3-step pixel tail) springs in from below. */
const TAIL = ['OFFFFO', 'OOOFFO', '..OOOO', '....OO'];
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="pointer-events-none flex h-52 items-center justify-center p-3">
      <div className="relative mt-10">
        <span className="mc-button mc-button-colored inline-flex h-[52px] items-center px-[20px] text-base">Save</span>
        <motion.div
          animate={{
            opacity: hovered ? 1 : 0,
            y: hovered ? 0 : 8,
          }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          className="absolute bottom-full -inset-x-[100px] mb-[8px] flex flex-col items-center"
        >
          <div className="mc-tooltip text-base whitespace-nowrap text-[#ffffff]">Save changes</div>
          <svg
            width={12}
            height={8}
            viewBox="0 0 12 8"
            className="-mt-[2px]"
            shapeRendering="crispEdges"
            aria-hidden
          >
            {TAIL.flatMap((row, y) =>
              row
                .split('')
                .map((c, x) =>
                  c === '.' ? null : (
                    <rect key={`${x}-${y}`} x={x * 2} y={y * 2} width={2} height={2} fill={c === 'O' ? '#1e1e1f' : '#48494a'} />
                  ),
                ),
            )}
          </svg>
        </motion.div>
      </div>
    </div>
  );
}
