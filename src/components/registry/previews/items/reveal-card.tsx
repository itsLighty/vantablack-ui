import { motion } from 'framer-motion';
import { RevealCard } from '../../../ui/RevealCard';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-4">
      <motion.div animate={{ rotateX: hovered ? 8 : 0, rotateY: hovered ? -8 : 0 }} className="w-full">
        <RevealCard
          revealContent={<span className="text-base text-mc-green">Revealed on hover tilt</span>}
        >
          <span className="text-base text-mc-50 block truncate">3D Tilt & Glare</span>
          <span className="text-base text-mc-300 block truncate">Hover across surface</span>
        </RevealCard>
      </motion.div>
    </div>
  );
}
