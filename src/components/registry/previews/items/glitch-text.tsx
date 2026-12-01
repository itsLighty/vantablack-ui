import { GlitchText } from '../../../ui/GlitchText';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false, motionPaused = false }: ComponentPreviewProps) {
  return (
    <div className="relative w-full h-full min-h-[260px] sm:min-h-[300px] flex flex-col items-center justify-center p-6 bg-transparent overflow-hidden select-none">
      <div className="flex flex-col items-center gap-3 relative z-10 text-center">
        <GlitchText
          text="VANTABLACK MOTION"
          variant={isHovered ? 'rgb-split' : 'slice'}
          intensity={isHovered ? 'high' : 'medium'}
          color1="#89ffe1"
          color2="#ad99e7"
          className="text-2xl font-normal text-mc-50"
          paused={motionPaused}
        />
        <span className="text-base leading-[18px] text-mc-300">
          {isHovered ? 'Chromatic split' : 'Kinetic glitch'}
        </span>
      </div>
    </div>
  );
}
