import React from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { Calendar } = DEMO_COMPONENTS;

// Ore popup: #1e1e1f frame, #585959 header strip, #373a39 body.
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
