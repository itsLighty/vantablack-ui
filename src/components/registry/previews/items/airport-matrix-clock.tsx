import { AirportMatrixClock } from '../../../ui/AirportMatrixClock';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered: _isHovered, component: _component, motionPaused = false }: ComponentPreviewProps) {
  return (
    <div className="flex w-full items-center justify-center p-3 sm:p-4">
      <AirportMatrixClock
        cities={['seattle', 'london', 'tokyo']}
        showControls={false}
        paused={motionPaused}
        className="max-w-[380px] [&_li]:px-2 [&_li]:py-2"
      />
    </div>
  );
}
