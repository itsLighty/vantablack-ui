import { DotField } from '../../../ui/DotField';
import type { ComponentPreviewProps } from '../types';

/* Ore UI: square pixel dots dithered between grey (green on hover) and a dark
   grey, inside a sunken Ore well. */
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="mc-slot relative h-52 overflow-hidden">
      <DotField dotRadius={4} dotSpacing={12} gradientFrom={hovered ? '#9ddf77' : '#b1b2b5'} gradientTo="#48494a" />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="bg-[#1e1e1f] px-[8px] py-[2px] text-base text-[#e3e3e5]">Static Canvas Matrix</span>
      </div>
    </div>
  );
}
