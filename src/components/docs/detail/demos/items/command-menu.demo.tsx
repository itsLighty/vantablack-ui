import { useState } from 'react';
import type { DemoProps } from '../../demo-types';
import { CommandMenu } from '../../../../ui/CommandMenu';


export const meta = { id: 'command-menu', aliases: [] } as const;

export async function preload(): Promise<void> {
  await Promise.all([]);
}

export default function ComponentDemo(props: DemoProps) {
  void props;
  const [open, setOpen] = useState(false);
  return (
        <div className="py-10 flex flex-col items-center gap-3 text-center">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mc-button h-[52px] w-[260px] px-[10px] text-base whitespace-nowrap"
          >
            Open Command Palette
          </button>
          <p className="text-base text-[#dcd1bc]">
            Arrow keys to move, Enter to select, Esc to close.
          </p>
          <CommandMenu isOpen={open} onClose={() => setOpen(false)} />
        </div>
      );
}
