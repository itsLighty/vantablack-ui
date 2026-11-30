'use client';

import React, { useRef, useState } from 'react';
import { motion, useSpring, useMotionValue, useMotionTemplate } from 'framer-motion';
import { cn } from '../../lib/utils';

export interface RevealCardProps {
  children: React.ReactNode;
  revealContent?: React.ReactNode;
  maxTilt?: number;
  className?: string;
}

export const RevealCard: React.FC<RevealCardProps> = ({
  children,
  revealContent,
  maxTilt = 12,
  className,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const rotateX = useSpring(0, { stiffness: 260, damping: 20 });
  const rotateY = useSpring(0, { stiffness: 260, damping: 20 });
  // Glare position in px, snapped to the 2px GUI-pixel grid.
  const glareX = useMotionValue(0);
  const glareY = useMotionValue(0);

  // No radial glow in Minecraft: the glare is a hard-edged 32x32 GUI-px
  // light block that follows the cursor (like a slot's hover highlight).
  const glareLeft = useMotionTemplate`${glareX}px`;
  const glareTop = useMotionTemplate`${glareY}px`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotX = ((y - centerY) / centerY) * -maxTilt;
    const rotY = ((x - centerX) / centerX) * maxTilt;

    rotateX.set(rotX);
    rotateY.set(rotY);

    // Snap to the 2px Ore grid; -32 centres the 64px block, -12 skips the popup inset.
    glareX.set(Math.round(x / 2) * 2 - 44);
    glareY.set(Math.round(y / 2) * 2 - 44);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div style={{ perspective: 1000 }} className="inline-block w-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className={cn(
          'mc-popup relative overflow-hidden p-2 text-base leading-5 text-mc-50',
          className
        )}
      >
        {/* Subtle dynamic glare overlay */}
        {isHovered && (
          <motion.div
            className="pointer-events-none absolute size-16 bg-mc-50 opacity-[0.06]"
            style={{
              left: glareLeft,
              top: glareTop,
            }}
          />
        )}

        {/* Primary Content */}
        <div className="relative z-10">{children}</div>

        {/* Revealed Content on hover/interaction */}
        {revealContent && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 mt-4"
          >
            <div className="mc-separator-top mb-4" aria-hidden="true" />
            {revealContent}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
