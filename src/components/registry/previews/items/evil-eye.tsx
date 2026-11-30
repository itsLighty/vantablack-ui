import { EvilEye } from '../../../ui/EvilEye';
import type { ComponentPreviewProps } from '../types';

/* The charm re-rasterises at any width on the 2px grid, so the preview gets a
   narrow box instead of a fractional CSS scale (which would smear the pixels). */
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
    <div className="pointer-events-auto relative flex h-52 items-start justify-center overflow-hidden">
      <div className="w-[168px]">
        <EvilEye maxRotation={hovered ? 18 : 6} className="!min-h-[208px]" />
      </div>
    </div>
  );
}
