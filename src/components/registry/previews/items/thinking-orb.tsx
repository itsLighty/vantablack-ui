import { ThinkingOrb } from '../../../ui/ThinkingOrb';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false, isInViewport = true }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex flex-col items-center justify-center p-4 gap-3 pointer-events-none">
            <ThinkingOrb
              state={hovered ? 'solving' : 'working'}
              size={hovered ? 76 : 68}
              speed={hovered ? 1.3 : 1}
              paused={!isInViewport}
            />
            <span className="flex min-h-7 items-center px-2 text-base border-2 border-mc-900 bg-mc-700 text-mc-300">
              state:&nbsp;<span className="text-mc-50">{hovered ? 'solving' : 'working'}</span>
            </span>
          </div>
        );
}
