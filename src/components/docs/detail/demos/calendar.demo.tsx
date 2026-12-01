import React from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { Calendar } = DEMO_COMPONENTS;

// Ore popup: #120c10 frame, #4d3b45 header strip, #2a1d24 body.
export const CalendarDemo: React.FC = () => (
  <div className="w-fit max-w-full overflow-x-auto mc-popup-frame">
    <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] py-[6px] text-base">
      Select date
    </div>
    <div className="p-3 sm:p-5">
      <Calendar />
    </div>
  </div>
);

export default CalendarDemo;
