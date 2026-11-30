import React, { useState } from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { SpotlightSearch } = DEMO_COMPONENTS;

export const SpotlightSearchShowcase: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="py-8 w-full max-w-md mx-auto flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="mc-button flex h-[52px] w-[300px] max-w-full items-center justify-center gap-2 px-[10px] text-base leading-5 whitespace-nowrap"
      >
        <span className="truncate">Open Spotlight Search...</span>
      </button>
      <p className="text-center text-base leading-5 text-mc-300">Keyboard-driven overlay with instant filter and spring highlight</p>
      <SpotlightSearch
        open={isOpen}
        onOpenChange={setIsOpen}
      />
    </div>
  );
};

export default SpotlightSearchShowcase;
