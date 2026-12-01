import type { ComponentPreviewProps } from '../types';

const DETAILS = [
  ['Plan', 'Sponsor'],
  ['Total', '$49.00'],
] as const;

// Static mini checkout in the demo's Ore popup styling (drawn 1:1, no scaling).
export default function Preview(_props: ComponentPreviewProps) {
  return (
    <div aria-hidden="true" className="relative flex h-52 w-full items-center justify-center overflow-hidden p-2">
      <div className="flex w-[232px] flex-col bg-mc-750 text-mc-50 shadow-[0_0_0_2px_#120c10]">
        <div className="mc-popup-header flex h-9 min-h-0 items-center justify-center text-base">Confirm Purchase</div>
        <div className="flex flex-col items-center px-3 py-2">
          <div className="mc-slot flex w-full flex-col px-2 pt-[4px]">
            {DETAILS.map(([label, value], index) => (
              <div
                key={label}
                className={`flex h-7 items-center justify-between text-base ${
                  index < DETAILS.length - 1 ? 'border-b-2 border-mc-900' : ''
                }`}
              >
                <span className="text-mc-300">{label}</span>
                <span>{value}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="mc-popup-actions flex px-2 py-2">
          <div className="mc-button mc-button-colored flex h-11 w-full items-center justify-center text-base">Confirm</div>
        </div>
      </div>
    </div>
  );
}
