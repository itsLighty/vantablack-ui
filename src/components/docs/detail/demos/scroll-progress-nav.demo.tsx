import React from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { ScrollProgressNav } = DEMO_COMPONENTS;

export const ScrollProgressNavShowcase: React.FC = () => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const sections = [
    { id: 'sec-overview', index: '01', label: 'Overview' },
    { id: 'sec-architecture', index: '02', label: 'Architecture' },
    { id: 'sec-components', index: '03', label: 'Components' },
    { id: 'sec-telemetry', index: '04', label: 'Telemetry' },
    { id: 'sec-pricing', index: '05', label: 'Pricing' },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 px-1 text-base text-mc-300">
        <span>Simulated Scroll Viewport</span>
        <span>Scroll or pick a section to test navigation</span>
      </div>

      {/* Simulated Scrollable Container */}
      <div className="relative mc-popup overflow-hidden">
        {/* Floating / Sticky Nav inside container */}
        <div className="sticky top-0 z-30 flex justify-center px-2 pb-4 pt-2">
          <ScrollProgressNav
            mode="inline"
            sections={sections}
            containerRef={containerRef}
          />
        </div>

        {/* Scrollable Content Body */}
        <div
          ref={containerRef}
          className="mc-list h-[300px] overflow-y-auto p-4 space-y-2 scroll-smooth"
        >
          <div id="sec-overview" className="space-y-1 border-2 border-mc-900 bg-mc-800 px-4 py-3">
            <span className="text-base leading-5 text-mc-400">01 Overview</span>
            <h4 className="text-base font-normal leading-5 text-mc-50">Edge First Motion Architecture</h4>
            <p className="text-base leading-5 text-mc-300">
              EasyUI is engineered from the ground up for minimal latency, zero-jank spring physics, and Apple-grade micro interactions.
            </p>
          </div>

          <div id="sec-architecture" className="space-y-1 border-2 border-mc-900 bg-mc-800 px-4 py-3">
            <span className="text-base leading-5 text-mc-400">02 Architecture</span>
            <h4 className="text-base font-normal leading-5 text-mc-50">Neutral Dark Design Tokens</h4>
            <p className="text-base leading-5 text-mc-300">
              Strict grayscale elevation hierarchy using #050505 canvas, #1e1e1f surface, and calibrated 2px #58585a borders.
            </p>
          </div>

          <div id="sec-components" className="space-y-1 border-2 border-mc-900 bg-mc-800 px-4 py-3">
            <span className="text-base leading-5 text-mc-400">03 Components</span>
            <h4 className="text-base font-normal leading-5 text-mc-50">44 Production UI Elements</h4>
            <p className="text-base leading-5 text-mc-300">
              Every component supports keyboard shortcuts, touch gestures, screen-reader semantics, and prefers-reduced-motion.
            </p>
          </div>

          <div id="sec-telemetry" className="space-y-1 border-2 border-mc-900 bg-mc-800 px-4 py-3">
            <span className="text-base leading-5 text-mc-400">04 Telemetry</span>
            <h4 className="text-base font-normal leading-5 text-mc-50">Real-Time Event Streams</h4>
            <p className="text-base leading-5 text-mc-300">
              Sub-millisecond latency tracking and automated canary deployments across 32 regional edge nodes worldwide.
            </p>
          </div>

          <div id="sec-pricing" className="space-y-1 border-2 border-mc-900 bg-mc-800 px-4 py-3">
            <span className="text-base leading-5 text-mc-400">05 Pricing</span>
            <h4 className="text-base font-normal leading-5 text-mc-50">Open Source & Free Forever</h4>
            <p className="text-base leading-5 text-mc-300">
              Install any component with the CLI. No subscriptions, no lock-in, 100% copy-pasteable TypeScript code.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScrollProgressNavShowcase;
