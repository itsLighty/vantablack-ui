import React, { useState, useEffect } from 'react';
import { AnimatedNumber } from '../../../ui/AnimatedNumber';
import type { ComponentPreviewProps } from '../types';

const AnimatedNumberPreview: React.FC<{ isHovered?: boolean }> = ({ isHovered = false }) => {
  const [val, setVal] = useState(12450);

  useEffect(() => {
    if (isHovered) {
      setVal(48920);
    } else {
      setVal(12450);
    }
  }, [isHovered]);

  return (
    <div className="h-52 flex flex-col items-center justify-center p-4">
      <div className="mc-popup px-4 py-3 flex flex-col items-center">
        <div className="text-2xl font-normal text-mc-50 mb-1">
          <AnimatedNumber value={val} prefix="$" useGrouping />
        </div>
        <div className="flex items-center gap-2 text-base text-mc-green">
          <span>{isHovered ? '+48.2%' : '+24.5%'}</span>
          <span className="text-mc-300">rolling digits</span>
        </div>
      </div>
    </div>
  );
};



export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return <AnimatedNumberPreview isHovered={hovered} />;
}
