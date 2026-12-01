import React, { useState } from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { Sidebar, SidebarTrigger } = DEMO_COMPONENTS;
import { SIDEBAR_DEMO_SECTIONS } from '../demo-shared';

export const SidebarDemo: React.FC = () => {
  const [active, setActive] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-[424px] w-full max-w-2xl mx-auto overflow-hidden border-2 border-mc-900 bg-mc-750">
      <Sidebar
        sections={SIDEBAR_DEMO_SECTIONS}
        activeId={active}
        onActiveChange={setActive}
        header={
          <div className="flex items-center gap-2">
            <div className="grid size-7 shrink-0 place-items-center border-2 border-mc-900 bg-[#e1be7b] text-base leading-none text-[#1e1418]">
              e
            </div>
            <span className="text-base text-mc-50">vantablack</span>
          </div>
        }
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
      />
      <main className="flex flex-1 flex-col items-start gap-3 p-5">
        <SidebarTrigger onClick={() => setMobileOpen(true)} />
        <p className="text-base leading-5 text-mc-300">
          Press <kbd className="font-[inherit] text-mc-50">Ctrl+B</kbd> to collapse — or shrink the window for the
          mobile drawer.
        </p>
      </main>
    </div>
  );
};

export default SidebarDemo;
