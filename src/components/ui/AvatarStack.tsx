'use client';

import * as React from "react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from '../../lib/utils';

export interface AvatarStackItem {
  id: string | number;
  src?: string;
  alt?: string;
  name?: string;
  fallback?: string;
}

export interface AvatarStackProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Array of avatar objects to render */
  avatars: AvatarStackItem[];
  /** Maximum number of avatars shown before truncation (+N badge) */
  max?: number;
  /** Size of each avatar circle */
  size?: "sm" | "md" | "lg" | "xl";
  /** Spacing / overlap amount between adjacent avatars */
  overlap?: "sm" | "md" | "lg";
  /** Whether to show the count badge when total avatars exceed max */
  showCount?: boolean;
  /** Whether to display a floating name/alt tooltip on hover */
  showTooltip?: boolean;
}

// Inventory-slot sizes in whole GUI pixels: 16 / 18 (native slot) / 24 / 32.
const sizeClasses = {
  sm: "size-8 text-base",
  md: "size-9 text-base",
  lg: "size-12 text-base",
  xl: "size-16 text-base",
};

const overlapClasses = {
  sm: "-ml-2",
  md: "-ml-3",
  lg: "-ml-4",
};

function getInitials(name?: string) {
  if (!name) return "?";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function AvatarStack({
  avatars,
  max = 5,
  size = "lg",
  overlap = "md",
  showCount = true,
  showTooltip = true,
  className,
  ...props
}: AvatarStackProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const visibleAvatars = avatars.slice(0, max);
  const remainingCount = Math.max(avatars.length - max, 0);

  return (
    <div
      className={cn("flex items-center justify-center", className)}
      role="group"
      {...props}
    >
      {visibleAvatars.map((avatar, index) => {
        const isHovered = hoveredIndex === index;
        const displayName = avatar.name ?? avatar.alt;

        return (
          <div
            key={avatar.id}
            className={cn(
              "relative shrink-0 select-none",
              index > 0 && overlapClasses[overlap]
            )}
            style={{
              zIndex: isHovered ? 50 : visibleAvatars.length - index,
            }}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {/* Tooltip on hover */}
            <AnimatePresence>
              {showTooltip && isHovered && displayName && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ type: "spring", stiffness: 450, damping: 25 }}
                  className="absolute bottom-full left-1/2 mb-4 -translate-x-1/2 z-60 pointer-events-none"
                >
                  {/* item-tooltip look: the game's tooltip sprites, no arrow */}
                  <div className="mc-tooltip whitespace-nowrap text-base text-mc-50">{displayName}</div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Avatar Circle */}
            <motion.div
              animate={{
                // lift by whole GUI pixels; sprites are never scaled fractionally
                y: isHovered ? -8 : 0,
              }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 25,
              }}
              className={cn(
                "mc-slot relative overflow-hidden cursor-pointer",
                sizeClasses[size]
              )}
            >
              {avatar.src ? (
                <img
                  src={avatar.src}
                  alt={avatar.alt ?? ""}
                  className="block h-full w-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div
                  className={cn(
                    "flex h-full w-full items-center justify-center",
                    "font-normal text-mc-50"
                  )}
                >
                  {avatar.fallback ?? getInitials(avatar.alt)}
                </div>
              )}
            </motion.div>
          </div>
        );
      })}

      {showCount && remainingCount > 0 && (
        <div
          className={cn(
            "relative z-10 flex shrink-0 items-center justify-center",
            "mc-slot",
            "font-normal text-mc-50",
            overlapClasses[overlap],
            sizeClasses[size]
          )}
          aria-label={`${remainingCount} more users`}
        >
          +{remainingCount}
        </div>
      )}
    </div>
  );
}

export default AvatarStack;