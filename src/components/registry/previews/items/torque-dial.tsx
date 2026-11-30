import { useState, useEffect } from 'react';
import { TorqueDial } from '../../../ui/TorqueDial';
import type { ComponentPreviewProps } from '../types';

// Uses the real pixel dial; hovering turns it up.
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const [value, setValue] = useState(25);
  useEffect(() => {
    setValue(isHovered ? 85 : 25);
  }, [isHovered]);
  return (
    <div className="h-52 flex items-center justify-center p-4 pointer-events-none">
      <TorqueDial value={value} onChange={setValue} size={96} showValue={false} label="Gain" />
    </div>
  );
}
