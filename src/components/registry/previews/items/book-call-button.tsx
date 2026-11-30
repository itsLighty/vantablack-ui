import { BookCallButton } from '../../../ui/BookCallButton';
import type { ComponentPreviewProps } from '../types';

export default function Preview(_props: ComponentPreviewProps) {
  // Rendered at native size (no fractional scaling) so the GUI pixels stay crisp.
  return (
          <div className="h-52 w-full flex items-center justify-center p-2 pointer-events-none overflow-hidden">
            <BookCallButton />
          </div>
        );
}
