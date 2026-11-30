import React from 'react';
import { SpeedWarp } from '../../../ui/SpeedWarp';
import type { ComponentPreviewProps } from '../types';

const SpeedWarpCardPreview: React.FC<{ isHovered?: boolean; isInViewport?: boolean }> = ({
  isHovered = false,
  isInViewport = true,
}) => {
  return (
    <div className="relative h-52 w-full overflow-hidden bg-mc-950">
      <SpeedWarp
        speed={isHovered ? 45 : 20}
        starCount={300}
        paused={!isInViewport}
        className="absolute inset-0 h-full w-full"
      />
      <div className="relative z-10 flex h-full flex-col items-center justify-center text-center p-2 pointer-events-none">
        <span className="text-base leading-5 text-mc-50 bg-mc-950 px-2 py-0.5">Speed Warp</span>
      </div>
    </div>
  );
};

export default function Preview({ isHovered = false, isInViewport = true }: ComponentPreviewProps) {
  const hovered = isHovered;
  return <SpeedWarpCardPreview isHovered={hovered} isInViewport={isInViewport} />;
}
