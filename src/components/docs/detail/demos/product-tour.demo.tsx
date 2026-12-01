import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { ProductTour } = DEMO_COMPONENTS;

// 2px-grid pixel magnifier (Ore glyph style, single colour).
const PixelSearch = () => (
  <svg width="24" height="24" viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges" aria-hidden className="shrink-0">
    <path d="M3 1h4v1H3zM2 2h1v1H2zM7 2h1v1H7zM1 3h1v4H1zM8 3h1v4H8zM2 7h1v1H2zM7 7h1v1H7zM3 8h4v1H3zM8 8h1v1H8zM9 9h1v1H9zM10 10h1v1h-1z" />
  </svg>
);

export const ProductTourDemoShowcase: React.FC = () => {
  const [open, setOpen] = useState(false);

  const steps = [
    { title: "Welcome aboard", body: "A quick tour of the essentials. Tap Next to move around (← → and Esc work too)." },
    { target: '[data-tour="stage-search"]', title: "Search anything", body: "Jump to any project, person or setting from one place.", placement: "bottom" as const },
    { target: '[data-tour="stage-new"]', title: "Start something new", body: "Projects live here. Create your first one in a click.", placement: "left" as const },
    { target: '[data-tour="stage-stats"]', title: "Numbers at a glance", body: "Revenue, active users and churn update in real time.", placement: "bottom" as const },
    { target: '[data-tour="stage-activity"]', title: "Stay in the loop", body: "Everything your team does lands in this live feed.", placement: "top" as const },
  ];

  const cardStyle = "mc-popup p-[2px] sm:p-[8px]";

  return (
    <div className="w-full max-w-2xl flex flex-col gap-[16px] p-2 sm:p-4 text-base leading-[20px]">
      <header className="flex flex-wrap items-center gap-[8px]">
        <div
          data-tour="stage-search"
          className="mc-field flex h-[52px] flex-1 basis-full sm:basis-0 min-w-0 items-center gap-[8px] px-[12px] pt-[4px] text-[#dcd1bc]"
        >
          <PixelSearch />
          <span className="truncate">Search projects…</span>
        </div>
        <div className="flex items-center gap-[8px] shrink-0 max-sm:w-full max-sm:[&>*]:flex-1">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mc-button mc-button-colored h-[52px] px-[10px] whitespace-nowrap"
          >
            Start tour
          </button>
          <button
            type="button"
            data-tour="stage-new"
            className="mc-button inline-flex h-[52px] items-center justify-center gap-[8px] px-[10px] whitespace-nowrap"
          >
            <Plus className="size-6 shrink-0" />
            New project
          </button>
        </div>
      </header>

      <div data-tour="stage-stats" className="grid grid-cols-3 gap-[8px] sm:gap-[12px]">
        {[
          { label: "Revenue", val: "$48.2k" },
          { label: "Active users", val: "2,841" },
          { label: "Growth", val: "+24.8%" },
        ].map((item) => (
          <div key={item.label} className={cardStyle}>
            <p className="truncate text-[#dcd1bc]">{item.label}</p>
            <p className="mt-[4px] text-base leading-[20px] sm:text-2xl sm:leading-[36px] tabular-nums text-mc-50">
              {item.val}
            </p>
          </div>
        ))}
      </div>

      <div data-tour="stage-activity" className={`${cardStyle} min-h-24`}>
        <div className="flex items-center justify-between pb-[8px]">
          <p className="text-mc-50">Recent Activity</p>
          <span className="flex items-center gap-[8px] text-mc-green">
            <span className="size-2 bg-mc-green" aria-hidden />
            Live
          </span>
        </div>
        <div className="mc-separator-top" aria-hidden />
        <p className="mt-[8px] text-[#dcd1bc]">
          Deployed release v2.4.0 to production · 2 minutes ago
        </p>
      </div>

      <p className="text-[#dcd1bc] text-center px-2">
        Click &quot;Start tour&quot; to launch the spotlight walkthrough with spring physics and responsive card docking.
      </p>

      <ProductTour open={open} steps={steps} onClose={() => setOpen(false)} />
    </div>
  );
};

export default ProductTourDemoShowcase;
