import { motion } from 'framer-motion';
import { NotificationStack } from '../../../ui/NotificationStack';
import type { ComponentPreviewProps } from '../types';

// Short one-line toasts so the stacked Ore cards (slot · title · body) and
// their 4-unit peeks fit the catalog card at phone width without clipping.
const PREVIEW_ITEMS = [
  { id: '1', title: 'Deployed', description: 'v2.4.0 is live', type: 'success' as const },
  { id: '2', title: 'Synced', description: 'Registry updated', type: 'info' as const },
  { id: '3', title: 'Quota at 85%', description: 'Check API usage', type: 'warning' as const },
];

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-4">
            <motion.div animate={{ y: hovered ? -4 : 0 }} className="w-full max-w-[400px]">
              <NotificationStack maxVisible={2} initialNotifications={PREVIEW_ITEMS} />
            </motion.div>
          </div>
        );
}
