import { ShootingStars } from '../../../ui/ShootingStars';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false, isInViewport = true }: ComponentPreviewProps) {
  return (
    <div className="relative w-full h-full min-h-[260px] sm:min-h-[300px] overflow-hidden bg-transparent select-none flex items-center justify-center">
      <ShootingStars
        background="transparent"
        starCount={isHovered ? 80 : 50}
        interval={isHovered ? 1200 : 1800}
        starColors={['#fbf9de', '#f3eed5', '#ebe3cb', '#dcd1bc']}
        trailColor="#f3eed5"
        headColor="#fbf9de"
        nebula={false}
        parallax={true}
        clickToSpawn={true}
        paused={!isInViewport}
        className="w-full h-full flex items-center justify-center"
      >
        <div className="flex flex-col items-center justify-center text-center pointer-events-none px-4">
          <span className="text-base text-mc-50">
            Shooting Stars
          </span>
          <span className="text-base text-mc-300 mt-1">
            Click anywhere to summon meteor
          </span>
        </div>
      </ShootingStars>
    </div>
  );
}
