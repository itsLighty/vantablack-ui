import { InteractiveAreaChart } from '../../../ui/InteractiveAreaChart';
import type { ComponentPreviewProps } from '../types';

// Rendered 1:1 (no hover scale) so the pixel line stays on the 2px grid.
// min-h (not a fixed h-52) so the stacked header on narrow tiles never clips
// the value above or the x-axis labels below.
export default function InteractiveAreaChartPreview(_props: ComponentPreviewProps) {
  return (
    <div className="min-h-52 w-full flex flex-col justify-center px-4 py-2 select-none">
      <div className="w-full">
        <InteractiveAreaChart title="" height={140} defaultRange="30D" />
      </div>
    </div>
  );
}
