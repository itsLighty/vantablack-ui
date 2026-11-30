import React, { useState } from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { TorqueDial } = DEMO_COMPONENTS;

export const TorqueDialShowcase: React.FC = () => {
  const [value, setValue] = useState(48);

  return (
    <div className="py-12 flex flex-col items-center justify-center gap-6">
      <div className="mc-popup mx-4 p-2 flex flex-col items-center gap-5">
        <TorqueDial
          value={value}
          onChange={setValue}
          min={0}
          max={100}
          unit="%"
          label="Master Output Gain"
        />
        <span className="max-w-xs text-center text-base text-mc-300">Drag or scroll to turn the dial. It keeps spinning with momentum.</span>
      </div>
    </div>
  );
};

export default TorqueDialShowcase;
