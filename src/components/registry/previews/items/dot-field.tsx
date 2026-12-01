import { DotField } from '../../../ui/DotField';
import type { ComponentPreviewProps } from '../types';

/* Ore UI: square pixel dots dithered between grey (gold on hover) and a dark
   grey, inside a sunken Ore well. */
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="mc-slot relative h-52 overflow-hidden">
      <DotField dotRadius={4} dotSpacing={12} gradientFrom={hovered ? '#e1be7b' : '#dcd1bc'} gradientTo="#392a32" />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="bg-[#120c10] px-[8px] py-[2px] text-base text-[#f3eed5]">Static Canvas Matrix</span>
      </div>
    </div>
  );
}
