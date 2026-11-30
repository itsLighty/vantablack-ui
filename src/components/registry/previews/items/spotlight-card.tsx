import { Sun } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { SpotlightCard } from '../../../ui/SpotlightCard';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-4">
            <SpotlightCard className="w-full p-2">
              <div className="flex items-center gap-2 mb-2">
                <Sun className={cn('size-6 shrink-0', hovered ? 'text-mc-yellow' : 'text-mc-50')} />
                <span className="text-base leading-5 text-mc-50">Spotlight Sensor</span>
              </div>
              <p className="text-base leading-5 text-mc-300">Hover to light the card.</p>
            </SpotlightCard>
          </div>
        );
}
