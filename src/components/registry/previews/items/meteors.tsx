import { Meteors } from '../../../ui/Meteors';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="relative w-full h-full min-h-[260px] sm:min-h-[300px] overflow-hidden bg-transparent p-6 flex flex-col items-center justify-center select-none">
      <Meteors
        number={isHovered ? 24 : 16}
        color="#f3eed5"
        trailColor="#6e5c66"
        tailLength={56}
        minDuration={2}
        maxDuration={6}
      />
      <div className="relative z-10 flex flex-col items-center justify-center text-center pointer-events-none">
        <span className="text-base text-mc-300">Meteors Stream</span>
        <h4 className="text-base font-normal text-mc-50 mt-2">Stream Engine</h4>
        <p className="text-base text-mc-300 max-w-full mt-1">Pixel trails on dark surface</p>
      </div>
    </div>
  );
}
