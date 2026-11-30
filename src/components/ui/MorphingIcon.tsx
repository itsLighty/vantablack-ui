'use client';

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from '../../lib/utils';

export interface MorphingIconProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  from: React.ReactNode;
  to: React.ReactNode;
  active?: boolean;
  duration?: number;
  size?: number;
}

// Minecraft edition: pixel icons are never rotated or scaled (that would knock
// their art pixels off the 2px grid). The morph is a vertical swap instead: the
// old icon slides out upwards while the new one slides in from below, in whole
// GUI pixels, crossfading on the way.
const SLIDE = 8; // px, 4 GUI px

export function MorphingIcon({
  from,
  to,
  active = false,
  duration = 0.3,
  size = 24,
  className,
  ...props
}: MorphingIconProps) {
  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center",
        className,
      )}
      style={{
        width: size,
        height: size,
      }}
      {...props}
    >
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        initial={false}
        transformTemplate={({ y }) => `translateY(${Math.round(parseFloat(String(y ?? 0)) / 2) * 2}px)`}
        animate={{
          opacity: active ? 0 : 1,
          y: active ? -SLIDE : 0,
        }}
        transition={{
          duration,
          ease: [0.4, 0, 0.2, 1],
        }}
        aria-hidden={active}
      >
        {from}
      </motion.div>

      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        initial={false}
        transformTemplate={({ y }) => `translateY(${Math.round(parseFloat(String(y ?? 0)) / 2) * 2}px)`}
        animate={{
          opacity: active ? 1 : 0,
          y: active ? 0 : SLIDE,
        }}
        transition={{
          duration,
          ease: [0.4, 0, 0.2, 1],
        }}
        aria-hidden={!active}
      >
        {to}
      </motion.div>
    </div>
  );
}

export default MorphingIcon;
