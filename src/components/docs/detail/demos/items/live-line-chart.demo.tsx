import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';
import { DASHBOARD_LIVE_INITIAL, DASHBOARD_LIVE_SOURCE } from '../chart-demo-data';

const { LiveLineChart } = DEMO_COMPONENTS;

export const meta = { id: 'live-line-chart', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([LiveLineChart.preload()]);
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;

  return (
    <div className="w-full max-w-3xl min-w-0">
      {/* Ore popup (#373a39) as the chart card, 20px padding */}
      <section key={demoKey} className="mc-popup min-w-0 p-2">
        <header className="mb-4 min-w-0">
          <h3 className="text-base font-normal text-mc-50">Requests per second</h3>
          <p className="mt-1 text-base text-mc-300">Live from the edge network. Hover to pause and inspect.</p>
        </header>
        <LiveLineChart
          source={DASHBOARD_LIVE_SOURCE}
          initial={DASHBOARD_LIVE_INITIAL}
          unit="req/s"
          height={240}
          ariaLabel="Live requests per second from the edge network"
        />
      </section>
    </div>
  );
}
