import { SparklesCore } from '../../../ui/SparklesCore';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false, isInViewport = true }: ComponentPreviewProps) {
  return (
    <div className="relative w-full h-full min-h-[260px] sm:min-h-[300px] overflow-hidden mc-list flex items-center justify-center select-none">
      <SparklesCore
        background="transparent"
        minSize={0.6}
        maxSize={2.0}
        particleDensity={isHovered ? 110 : 75}
        particleColor="#e3e3e5"
        particleColors={['#FFFFFF', '#e3e3e5', '#d0d1d5', '#b1b2b5', '#8c8d90']}
        particleShape="mixed"
        cursorMode="repulse"
        paused={!isInViewport}
        className="w-full h-full"
      >
        <div className="flex flex-col items-center justify-center h-full px-4 text-center pointer-events-none">
          <span className="text-base leading-5 text-mc-yellow">Sparkles Core</span>
          <span className="text-base leading-5 text-mc-300 mt-2">Zero-dependency canvas engine</span>
        </div>
      </SparklesCore>
    </div>
  );
}
