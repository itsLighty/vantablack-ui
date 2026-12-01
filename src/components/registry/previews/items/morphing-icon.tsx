import React, { useState } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { MorphingIcon } from '../../../ui/MorphingIcon';
import type { ComponentPreviewProps } from '../types';

const MorphingIconPreview: React.FC<{ isHovered?: boolean }> = ({ isHovered = false }) => {
  const [active, setActive] = useState(false);
  const isEffectiveActive = isHovered || active;

  return (
    <div className="h-52 flex flex-col items-center justify-center p-4 gap-3 select-none">
      <div
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setActive((prev) => !prev);
        }}
        className={cn(
          "mc-button mc-button-colored h-[52px] w-[240px] px-[10px] flex items-center justify-center gap-[8px] text-base leading-[20px] text-mc-on-brand whitespace-nowrap"
        )}
      >
        <MorphingIcon
          active={isEffectiveActive}
          from={<Bookmark className="size-6" />}
          to={<BookmarkCheck className="size-6" />}
          size={24}
        />
        <span>{isEffectiveActive ? "Saved" : "Save"}</span>
      </div>
      <span className="text-base text-mc-300">Hover or tap to morph</span>
    </div>
  );
};



export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return <MorphingIconPreview isHovered={hovered} />;
}
