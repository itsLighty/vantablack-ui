import { CircularOrbit } from '../../../ui/CircularOrbit';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ motionPaused = false }: ComponentPreviewProps) {
  // Native size (no fractional scaling): the orbit sizes its slots to the 208px box.
  return (
          <div className="h-52 w-full flex items-center justify-center pointer-events-none overflow-hidden">
            <CircularOrbit
              title="Orbit"
              speed={0.00045}
              radius={90}
              pauseOnHover={false}
              paused={motionPaused}
              className="!min-h-0 !h-52 !w-52"
              titleClassName="!text-2xl"
            />
          </div>
        );
}
