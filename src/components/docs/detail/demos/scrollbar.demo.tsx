import React, { useRef, useState } from 'react';
import { cn } from '../../../../lib/utils';
import { DEMO_COMPONENTS } from '../demo-registry';
import type { ScrollAreaType } from '../../../ui/Scrollbar';

const { ScrollArea } = DEMO_COMPONENTS;

type Level = 'INFO' | 'WARN' | 'JOIN' | 'SAVE';
const LEVEL_STYLE: Record<Level, string> = {
  INFO: 'mc-tag-blue',
  WARN: 'mc-tag-yellow',
  JOIN: 'mc-tag-green',
  SAVE: 'mc-tag-gold',
};

const LOG: Array<[string, Level, string]> = [
  ['06:00:01', 'INFO', 'Starting Vantablack server on 0.0.0.0:25565'],
  ['06:00:02', 'INFO', 'Preparing level "plum_valley"'],
  ['06:00:04', 'INFO', 'Preparing spawn area: 100%'],
  ['06:00:04', 'INFO', 'Done (3.212s)! For help, type "help"'],
  ['06:02:17', 'JOIN', 'Alex joined the game'],
  ['06:02:40', 'JOIN', 'Steve joined the game'],
  ['06:03:05', 'INFO', 'Alex has made the advancement [Stone Age]'],
  ['06:05:12', 'WARN', "Can't keep up! Is the server overloaded? Running 2104ms behind"],
  ['06:06:00', 'SAVE', 'Saving the game (this may take a moment!)'],
  ['06:06:01', 'SAVE', 'Saved the game'],
  ['06:08:33', 'INFO', 'Steve was slain by Zombie'],
  ['06:09:10', 'INFO', 'Alex has made the advancement [Acquire Hardware]'],
  ['06:11:47', 'JOIN', 'Kai joined the game'],
  ['06:12:02', 'INFO', 'Kai: anyone seen my diamond pickaxe?'],
  ['06:12:30', 'INFO', 'Steve: check the chest by the portal'],
  ['06:14:55', 'WARN', 'Kai moved too quickly! 12.4,0.0,8.1'],
  ['06:16:00', 'SAVE', 'Saving the game (this may take a moment!)'],
  ['06:16:01', 'SAVE', 'Saved the game'],
  ['06:18:21', 'INFO', 'Alex has made the advancement [We Need to Go Deeper]'],
  ['06:20:09', 'INFO', 'Steve fell from a high place'],
  ['06:22:44', 'JOIN', 'Robin joined the game'],
  ['06:23:10', 'INFO', 'Set the time to 13000'],
  ['06:25:36', 'WARN', 'Robin moved wrongly!'],
  ['06:26:00', 'SAVE', 'Saving the game (this may take a moment!)'],
  ['06:26:02', 'SAVE', 'Saved the game'],
];

const HOTBAR = [
  'Diamond Sword',
  'Iron Pickaxe',
  'Torch ×64',
  'Bread ×12',
  'Oak Planks ×48',
  'Water Bucket',
  'Bow',
  'Arrow ×32',
  'Shield',
  'Ender Pearl ×4',
  'Golden Apple',
  'Compass',
];

const TYPES: Array<{ id: ScrollAreaType; label: string }> = [
  { id: 'always', label: 'Always' },
  { id: 'hover', label: 'Hover' },
  { id: 'scroll', label: 'Scroll' },
];

export const ScrollbarShowcase: React.FC = () => {
  const [type, setType] = useState<ScrollAreaType>('always');
  const [steppers, setSteppers] = useState(true);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const onTypeKey = (i: number) => (e: React.KeyboardEvent<HTMLButtonElement>) => {
    let n = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % TYPES.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i + TYPES.length - 1) % TYPES.length;
    if (n < 0) return;
    e.preventDefault();
    setType(TYPES[n].id);
    refs.current[n]?.focus();
  };

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-6 px-4 py-8">
      {/* controls */}
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-2">
          <span id="sb-demo-type" className="text-base leading-5 text-[#dcd1bc]">
            Show bars
          </span>
          <div role="radiogroup" aria-labelledby="sb-demo-type" className="flex p-[2px]">
            {TYPES.map((t, i) => (
              <button
                key={t.id}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={type === t.id}
                tabIndex={type === t.id ? 0 : -1}
                onClick={() => setType(t.id)}
                onKeyDown={onTypeKey(i)}
                className={cn(
                  'mc-button mc-selectable min-w-[64px] px-2 text-base leading-5',
                  i > 0 && '-ml-[2px]',
                  type === t.id ? 'mc-button-current' : 'mc-button-general'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <label className="flex cursor-pointer items-center gap-3 pb-3 text-base leading-5 text-[#fbf9de]">
          <button
            type="button"
            role="switch"
            aria-checked={steppers}
            aria-label="Step buttons"
            className="mc-switch"
            onClick={() => setSteppers((s) => !s)}
          >
            <span className="mc-switch-handle" />
          </button>
          <span aria-hidden="true">Step buttons</span>
        </label>
      </div>

      {/* server log */}
      <section className="mc-popup-frame" aria-labelledby="sb-demo-log">
        <div className="mc-popup-header flex items-center justify-between gap-2 px-4">
          <h3 id="sb-demo-log" className="text-base leading-5 text-[#fbf9de]">
            Server log
          </h3>
          <span className="mc-tag mc-tag-green">Online</span>
        </div>
        <div className="p-4">
          <ScrollArea aria-labelledby="sb-demo-log" type={type} steppers={steppers} maxHeight={264} className="bg-[#1a1216]">
            <ol className="flex flex-col gap-2 p-3">
              {LOG.map(([time, level, text], i) => (
                <li key={i} className="flex flex-wrap items-start gap-x-2 gap-y-1 text-base leading-5">
                  <span className="shrink-0 text-[#aba092]">{time}</span>
                  <span className={cn('mc-tag shrink-0 !px-[6px] !py-0 !leading-5', LEVEL_STYLE[level])}>{level}</span>
                  <span className="min-w-0 basis-full text-[#fbf9de] [overflow-wrap:anywhere] sm:flex-1 sm:basis-0">{text}</span>
                </li>
              ))}
            </ol>
          </ScrollArea>
        </div>
      </section>

      {/* horizontal row */}
      <section className="mc-popup-frame" aria-labelledby="sb-demo-hotbar">
        <div className="mc-popup-header flex items-center px-4">
          <h3 id="sb-demo-hotbar" className="text-base leading-5 text-[#fbf9de]">
            Inventory
          </h3>
        </div>
        <div className="p-4">
          <ScrollArea aria-labelledby="sb-demo-hotbar" orientation="horizontal" type={type} steppers={steppers}>
            <ul className="flex gap-2 pb-3">
              {HOTBAR.map((item, i) => (
                <li key={item} className="mc-slot flex h-[72px] w-[156px] shrink-0 flex-col justify-between p-2 text-base leading-5">
                  <span className="text-[#aba092]">Slot {i + 1}</span>
                  <span className="truncate text-[#fbf9de]">{item}</span>
                </li>
              ))}
            </ul>
          </ScrollArea>
        </div>
      </section>
    </div>
  );
};

export default ScrollbarShowcase;
