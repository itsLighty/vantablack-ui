import { motion } from 'framer-motion';
import { Alert, AlertTitle, AlertDescription } from '../../../ui/alert';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="h-52 flex flex-col items-center justify-center p-4 pointer-events-none select-none">
      <motion.div
        animate={{ y: isHovered ? -2 : 0 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-[340px]"
      >
        <Alert tone="success" dismissible>
          <AlertTitle>Operation successful</AlertTitle>
          <AlertDescription>Deployed cleanly to production.</AlertDescription>
        </Alert>
      </motion.div>
    </div>
  );
}
