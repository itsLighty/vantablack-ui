import { motion } from 'framer-motion';
import { cn } from '../../../../lib/utils';
import { MorphingDialog } from '../../../ui/MorphingDialog';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ component, isHovered = false }: ComponentPreviewProps) {
  const comp = component;
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-4">
            <motion.div animate={{ y: hovered ? -2 : 0 }}>
              <MorphingDialog
                id={`card-dialog-${comp.id}`}
                title="Shared Surface Transition"
                subtitle="Smooth layoutId expansion"
                trigger={(open) => (
                  <button
                    type="button"
                    onClick={open}
                    className={cn('mc-button h-[52px] w-[240px] px-[10px] text-base leading-[20px] text-mc-50 whitespace-nowrap', hovered && 'mc-button-highlighted')}
                  >
                    Open Dialog...
                  </button>
                )}
              >
                <p>Morphing layout transition without harsh popping.</p>
              </MorphingDialog>
            </motion.div>
          </div>
        );
}
