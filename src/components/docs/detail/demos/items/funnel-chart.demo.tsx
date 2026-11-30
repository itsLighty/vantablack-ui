import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';
import { fullFmt } from '../../../../../lib/chart-primitives';
import { DASHBOARD_FUNNEL } from '../chart-demo-data';

const { FunnelChart } = DEMO_COMPONENTS;

export const meta = { id: 'funnel-chart', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([FunnelChart.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;

  return (
    <div className="w-full max-w-xl min-w-0 px-4 sm:px-0">
      {/* Ore popup card: header strip + 20px body */}
      <section key={demoKey} className="mc-popup-frame min-w-0 text-mc-50">
        <header className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] text-center">
          <h3 className="text-base font-normal leading-5 text-mc-50">Signup funnel</h3>
        </header>
        <div className="mc-popup-body">
          <p className="mb-4 text-base leading-5 text-mc-300">Visit to paid, last 30 days</p>
          <FunnelChart
            stages={DASHBOARD_FUNNEL}
            formatValue={(n: number) => fullFmt.format(n)}
            ariaLabel="Signup funnel from visited site to started paid plan"
          />
        </div>
      </section>
    </div>
  );
}
