import { motion } from 'framer-motion';
import { Upload } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="h-52 flex items-center justify-center p-3">
      <div
        className="mc-field w-full max-w-[300px] px-5 py-5 flex flex-col items-center justify-center text-center pointer-events-none"
        style={hovered ? { outline: '2px solid #fbf9de', outlineOffset: 0 } : undefined}
      >
        <motion.div
          animate={{ y: hovered ? -4 : 0 }}
          className={cn('mc-button size-[52px] flex items-center justify-center mb-3', hovered && 'mc-button-highlighted')}
        >
          <Upload className="size-6" />
        </motion.div>
        <span className="text-base text-mc-50">{hovered ? 'Drop to upload' : 'Drop files here'}</span>
        <span className="text-base text-mc-300">or browse device</span>
      </div>
    </div>
  );
}
