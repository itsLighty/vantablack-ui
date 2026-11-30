import React from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { InteractiveAreaChart } = DEMO_COMPONENTS;

export const InteractiveAreaChartDemo: React.FC = () => {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center justify-center gap-4 px-4 sm:gap-6 sm:p-4">
      {/* Ore popup card (12px body inset + 8px = 20px padding) */}
      <div className="mc-popup w-full p-2">
        <InteractiveAreaChart title="Portfolio Valuation" height={260} defaultRange="30D" />
      </div>
    </div>
  );
};

export default InteractiveAreaChartDemo;
