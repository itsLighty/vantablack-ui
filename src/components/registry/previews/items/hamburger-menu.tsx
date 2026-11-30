import { HamburgerMenu } from '../../../ui/HamburgerMenu';
import type { ComponentPreviewProps } from '../types';

// The real component (stone icon button, pixel bars → pixel ✕) at 1:1.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  return (
          <div className="h-52 flex items-center justify-center p-4 pointer-events-none">
            <HamburgerMenu isOpen={isHovered} onChange={() => {}} tabIndex={-1} />
          </div>
        );
}
