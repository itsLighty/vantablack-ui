import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { ComponentPreviewProps } from '../types';

const CursorFollowerCardPreview: React.FC<{ isHovered?: boolean }> = ({ isHovered = false }) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setPos({
      x: Math.round((e.clientX - rect.left - rect.width / 2) / 2) * 2,
      y: Math.round((e.clientY - rect.top - rect.height / 2) / 2) * 2,
    });
    setActive(true);
  };

  const handlePointerLeave = () => {
    setActive(false);
    setPos({ x: 0, y: 0 });
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="h-52 w-full flex flex-col items-center justify-center p-4 relative overflow-hidden select-none cursor-crosshair"
    >
      {/* Target Tracker Point */}
      <motion.div
        animate={{
          x: active ? pos.x : 0,
          y: active ? pos.y : 0,
        }}
        transition={{
          type: 'spring',
          stiffness: 450,
          damping: 30,
          mass: 0.5,
        }}
        className="relative flex items-center justify-center pointer-events-none"
      >
        {/* Ore pixel crosshair (inverting blend), 15×15 units */}
        <svg aria-hidden viewBox="0 0 15 15" width={30} height={30} shapeRendering="crispEdges" fill="#fbf9de" className="mix-blend-difference">
          <rect x={7} y={0} width={1} height={15} />
          <rect x={0} y={7} width={7} height={1} />
          <rect x={8} y={7} width={7} height={1} />
        </svg>
      </motion.div>

      {/* Dynamic Telemetry Badge */}
      <div className="absolute bottom-4 inset-x-0 flex justify-center pointer-events-none">
        <span className="text-base text-[#dcd1bc]">
          {active
            ? `X: ${Math.round(pos.x)} / Y: ${Math.round(pos.y)}`
            : isHovered
            ? 'Spring tracking active'
            : 'Hover to track pointer'}
        </span>
      </div>
    </div>
  );
};



export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return <CursorFollowerCardPreview isHovered={hovered} />;
}
