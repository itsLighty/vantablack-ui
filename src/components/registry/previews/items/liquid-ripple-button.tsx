import { LiquidRippleButton } from '../../../ui/LiquidRippleButton';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ motionPaused = false }: ComponentPreviewProps) {
  return (
          <div className="h-52 flex items-center justify-center p-4">
            <div className="pointer-events-none">
              <LiquidRippleButton variant="secondary" paused={motionPaused}>Generate</LiquidRippleButton>
            </div>
          </div>
        );
}
