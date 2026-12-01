import { Loader } from '../../../ui/Loader';
import type { ComponentPreviewProps } from '../types';

// Ore loading indicators: the 7×7 pixel spinner and the framed loading sweep.
export default function Preview({ isHovered = false, isInViewport = true, motionPaused = false }: ComponentPreviewProps) {
  const still = motionPaused || !(isHovered && isInViewport);
  return (
    <div className="h-52 flex flex-col items-center justify-center gap-6 p-4 pointer-events-none">
      <Loader variant="arc" size={56} reduceMotion={still} label="Loading" />
      <Loader variant="line" size={24} reduceMotion={still} label="Loading" />
    </div>
  );
}
