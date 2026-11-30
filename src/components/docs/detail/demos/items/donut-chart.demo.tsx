import { useState } from 'react';
import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';
import { fullFmt } from '../../../../../lib/chart-primitives';
import { CHART_DONUT } from '../chart-demo-data';

const { DonutChart } = DEMO_COMPONENTS;

export const meta = { id: 'donut-chart', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([DonutChart.preload()]);
}

const STYLES = [
  { id: 'donut', label: 'Donut' },
  { id: 'semi', label: 'Gauge' },
] as const;

/* Ore UI: the card is an Ore popup (#585959 header strip, #373a39 body); the
   chart style is a joined segmented selector (current = green, sunk). */
export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  const [variant, setVariant] = useState<'donut' | 'semi'>('donut');

  return (
    <div className="w-full max-w-md">
      <section key={demoKey} className="min-w-0 mc-popup-frame">
        <h3 className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] text-base">
          Spend by service
        </h3>
        <div className="mc-popup-body">
          <div className="mb-[20px] flex flex-wrap items-center justify-between gap-3">
            <p className="text-base text-[#b1b2b5]">This billing period</p>
            <div role="radiogroup" aria-label="Chart style" className="flex shrink-0">
              {STYLES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={variant === s.id}
                  onClick={() => setVariant(s.id)}
                  className={`mc-button mc-selectable px-[14px] text-base ${i > 0 ? '-ml-[2px]' : ''} ${
                    variant === s.id ? 'mc-button-current' : 'mc-button-general'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        <DonutChart
          data={CHART_DONUT}
          variant={variant}
          centerLabel="Total spend"
          formatValue={(n: number) => `$${fullFmt.format(n)}`}
        />
        </div>
      </section>
    </div>
  );
}
