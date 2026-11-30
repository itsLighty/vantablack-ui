import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';


const { LiquidToggle } = DEMO_COMPONENTS;

export const meta = { id: 'liquid-toggle', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([LiquidToggle.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
return (
        <div className="py-12 flex flex-wrap items-center justify-center gap-8">
          {/* Off and on side by side, both drawn as the 25×14-unit Ore switch
              at the same unit (--op 4px, 100×56px) */}
          <LiquidToggle key={demoKey} height={56} />
          <LiquidToggle key={`${demoKey}-on`} defaultValue height={56} />
        </div>
      );
}
