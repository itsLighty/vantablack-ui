import { PhotoBox } from '../../../ui/PhotoBox';
import type { ComponentPreviewProps } from '../types';

export default function PhotoBoxPreview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div
      className="h-52 w-full flex items-center justify-center p-2 overflow-hidden select-none font-sans"
    >
      <div className="w-[490px] origin-center scale-50 shrink-0">
        <PhotoBox open={isHovered} />
      </div>
    </div>
  );
}
