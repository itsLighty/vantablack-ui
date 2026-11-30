import type { DemoProps } from '../../demo-types';
import { AnimatedTabs } from '../../../../ui/AnimatedTabs';

export const meta = { id: 'animated-tabs', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
return (
        <div className="py-8 px-4 w-full max-w-lg mx-auto flex flex-col">
          <AnimatedTabs
            key={demoKey}
            tabs={[
              {
                id: 'tab1',
                label: 'Overview',
                content: (
                  <div className="mc-popup p-2 text-base text-mc-50">
                    Overview metrics & telemetry
                  </div>
                ),
              },
              {
                id: 'tab2',
                label: 'Integration',
                content: (
                  <div className="mc-popup p-2 text-base text-mc-50">
                    Next.js App Router setup
                  </div>
                ),
              },
              {
                id: 'tab3',
                label: 'Security',
                content: (
                  <div className="mc-popup p-2 text-base text-mc-50">
                    Zero external runtime network dependencies
                  </div>
                ),
              },
            ]}
            defaultTab="tab1"
          />
        </div>
      );
}
