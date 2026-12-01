import * as React from 'react';
import type { DemoProps } from '../../demo-types';
import { DEMO_COMPONENTS } from '../../demo-components';

const { WaveTransition } = DEMO_COMPONENTS;

export const meta = { id: 'wave-transition', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([WaveTransition.preload()]);
}

function DetailRows({ rows }: { rows: [string, string][] }) {
  // Detail list in a sunken Ore well, 40px rows split by 1-unit outline lines.
  return (
    <div className="mc-slot mt-5 flex w-full flex-col px-3 pt-[4px]">
      {rows.map(([label, value], index) => (
        <div
          key={label}
          className={`flex h-10 items-center justify-between gap-3 text-base ${
            index < rows.length - 1 ? 'border-b-2 border-mc-900' : ''
          }`}
        >
          <span className="text-mc-300">{label}</span>
          <span className="truncate text-mc-50">{value}</span>
        </div>
      ))}
    </div>
  );
}

export default function ComponentDemo(props: DemoProps) {
  const { demoKey } = props;
  const [paid, setPaid] = React.useState(false);
  const confirmRef = React.useRef<HTMLButtonElement>(null);

  // Recipient avatar: a 44px Ore slot with a letter in it.
  const recipient = (
    <div className="mc-slot flex h-11 w-11 items-center justify-center pt-[4px] text-base text-mc-50">E</div>
  );

  return (
    <div className="flex w-full justify-center px-4 py-5">
      {/* Ore popup: header strip, body (the wave fills it), action strip. */}
      <div className="flex w-full max-w-[344px] flex-col bg-mc-750 shadow-[0_0_0_2px_#120c10]">
        <header className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] py-[6px] text-base">
          {paid ? 'Payment Complete' : 'Confirm Purchase'}
        </header>
        <WaveTransition
          key={demoKey}
          revealed={paid}
          revealedContent={(
            <div className="flex min-h-[352px] flex-col items-center bg-mc-750 p-5 text-mc-50">
              {recipient}
              <p className="mt-4 text-base text-mc-green">Payment complete</p>
              <p className="mt-1 text-base text-mc-300">Vantablack Pro plan</p>
              <span className="mt-2 text-2xl">$49.00</span>
              <DetailRows rows={[['Plan', 'Vantablack Pro'], ['Duration', '1 month']]} />
            </div>
          )}
          type="center"
          palette={["#be9a6e", "#e1be7b", "#ebcd92"]}
          source={confirmRef}
          duration={1.5}
          className="min-h-[352px] w-full bg-mc-750"
        >
          <div className="flex min-h-[352px] flex-col items-center bg-mc-750 p-5 text-mc-50">
            {recipient}
            <p className="mt-4 text-center text-base text-mc-300">
              Purchasing <span className="text-mc-50">Vantablack Pro</span>
            </p>
            <span className="mt-2 text-2xl">$49.00</span>
            <DetailRows
              rows={[
                ['From', 'Everyday ·· 4821'],
                ['Duration', '1 month'],
                ['Plan', 'Vantablack Pro'],
                ['Fee', 'Free'],
              ]}
            />
          </div>
        </WaveTransition>
        <div className="mc-popup-actions flex px-2 py-3">
          <button
            ref={confirmRef}
            type="button"
            onClick={() => setPaid((value) => !value)}
            className="mc-button mc-button-colored h-[52px] w-full whitespace-nowrap px-[10px] text-base"
          >
            {paid ? 'Done' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}
