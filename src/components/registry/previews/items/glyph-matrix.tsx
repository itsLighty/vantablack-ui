import React from 'react';
import { GlyphMatrix } from '../../../ui/GlyphMatrix';
import type { ComponentPreviewProps } from '../types';

const GlyphMatrixCardPreview: React.FC<{ isHovered?: boolean; isInViewport?: boolean }> = ({
  isHovered = false,
  isInViewport = true,
}) => {
  return (
    <div className="relative h-52 w-full overflow-hidden bg-mc-950">
      <GlyphMatrix
        fontSize={16}
        color={isHovered ? '#9ddf77' : '#89ffe1'}
        speed={isHovered ? 1.4 : 0.85}
        interactive={false}
        paused={!isInViewport}
        className="absolute inset-0 h-full w-full"
      />
      <div className="relative z-10 flex h-full flex-col items-center justify-center text-center p-2 pointer-events-none">
        <span className="bg-mc-950 px-2 text-base leading-[18px] text-mc-green">Glyph Matrix</span>
      </div>
    </div>
  );
};

export default function Preview({ isHovered = false, isInViewport = true }: ComponentPreviewProps) {
  const hovered = isHovered;
  return <GlyphMatrixCardPreview isHovered={hovered} isInViewport={isInViewport} />;
}
