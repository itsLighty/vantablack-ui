import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { DrawCheckbox } = DEMO_COMPONENTS;

export const meta = { id: 'draw-checkbox', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([DrawCheckbox.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  void props;
return (
        <div className="py-12 px-4 sm:px-0 flex flex-col items-center justify-center gap-4 w-full max-w-2xl mx-auto">
          {/* Stack vertically on mobile so the three checkbox + label
              groups fit within the viewport; go horizontal on sm+ when
              there is room. */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-[12px] sm:gap-[24px]">
            <DrawCheckbox defaultChecked label="Product updates" />
            <DrawCheckbox label="Newsletter" />
            <DrawCheckbox indeterminate label="Beta features" />
          </div>
          <DrawCheckbox
            className="mt-[8px] w-full max-w-sm"
            label="Weekly digest"
            description="A summary of activity, sent every Monday."
          />
          {/* Ore disabled states */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-[12px] sm:gap-[24px]">
            <DrawCheckbox disabled defaultChecked label="Locked on" />
            <DrawCheckbox disabled label="Locked off" />
            <DrawCheckbox disabled indeterminate label="Locked mixed" />
          </div>
        </div>
      );
}
