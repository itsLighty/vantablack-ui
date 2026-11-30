import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { MagneticButton } from '../../../ui/MagneticButton';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-4">
            <motion.div
              animate={{ y: hovered ? -2 : 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <MagneticButton variant="primary" size="sm">
                <span>Magnetic</span>
                <Sparkles className="size-6 shrink-0 text-mc-50" />
              </MagneticButton>
            </motion.div>
          </div>
        );
}
