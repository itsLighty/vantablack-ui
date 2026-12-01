import type { ComponentPreviewProps } from '../types';

// Static Ore scroll area: a server log with the raised plum thumb. Hover
// scrolls it and lights the thumb gold, like dragging it.
const LINES = [
  ['06:00', 'Starting server'],
  ['06:02', 'Alex joined'],
  ['06:03', '[Stone Age]'],
  ['06:05', "Can't keep up!"],
  ['06:06', 'Saved the game'],
  ['06:08', 'Steve was slain'],
  ['06:11', 'Kai joined'],
  ['06:14', 'Kai moved fast'],
  ['06:16', 'Saved the game'],
];

const RAIL = 112; // px inside the track frame
const THUMB = 48;

export default function ScrollbarPreview({ isHovered = false, motionPaused = false }: ComponentPreviewProps) {
  const t = isHovered ? RAIL - THUMB : 0;
  const shift = isHovered ? -88 : 0;
  const move = motionPaused ? 'none' : 'transform 360ms steps(6, end)';
  const face = isHovered ? '#e1be7b' : '#45343d';
  const stroke = isHovered ? '#c9a463' : '#58464f';
  const ledge = isHovered ? '#8a6a36' : '#261a21';
  const light = isHovered ? 'rgb(255 255 255 / 0.35)' : 'rgb(255 255 255 / 0.3)';

  return (
    <div className="pointer-events-none flex h-52 w-full items-center justify-center p-4" aria-hidden="true">
      <div className="mc-popup-frame w-[232px]">
        <div className="flex h-[34px] items-center bg-[#392a32] px-3 text-base leading-5 text-[#fbf9de] shadow-[inset_0_-2px_0_#45343d,inset_2px_2px_0_rgb(255_255_255/0.12)]">
          Server log
        </div>
        <div className="flex gap-0 p-2">
          <div className="h-[116px] min-w-0 flex-1 overflow-hidden bg-[#1a1216] px-2 py-1">
            <div className="flex flex-col" style={{ transform: `translateY(${shift}px)`, transition: move }}>
              {LINES.map(([time, text], i) => (
                <div key={i} className="flex gap-2 whitespace-nowrap text-base leading-6">
                  <span className="text-[#aba092]">{time}</span>
                  <span className="text-[#fbf9de]">{text}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative w-5 shrink-0 border-2 border-[#120c10] bg-[#1a1216] shadow-[inset_0_2px_0_#171014]">
            <div
              className="absolute left-0 top-0 w-full"
              style={{
                height: THUMB,
                transform: `translateY(${t}px)`,
                transition: move,
                backgroundColor: face,
                borderTop: '2px solid #120c10',
                borderBottom: '2px solid #120c10',
                boxShadow: `inset 0 -4px 0 ${ledge}, inset 0 -6px 0 ${stroke}, inset -2px 0 0 ${stroke}, inset 2px 2px 0 ${light}`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
