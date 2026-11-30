import { GooeyMenu } from '../../../ui/GooeyMenu';
import type { ComponentPreviewProps } from '../types';

// Rendered at 1:1 (no down-scaling) so the Ore pixel construction stays exact.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 w-full flex items-start justify-center px-2 pointer-events-none">
            <div className="w-[220px] shrink-0">
              <GooeyMenu open={hovered} defaultValue="Home" width={220} options={['Home', 'Projects']} />
            </div>
          </div>
        );
}
