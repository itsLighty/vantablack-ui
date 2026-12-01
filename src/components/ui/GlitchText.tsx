"use client";

import React, { useState, useEffect, useId } from "react";
import { motion, type Transition } from "framer-motion";
import { cn } from "../../lib/utils";
import { useMotionHold } from "../../lib/motion-hold";

export type GlitchVariant = "rgb-split" | "slice" | "vhs" | "scramble" | "pulse";
export type GlitchIntensity = "low" | "medium" | "high";
export type GlitchTrigger = "continuous" | "hover" | "click";

export interface GlitchTextProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The text string to animate with glitch effects */
  text: string;
  /** Glitch visual style variant. Default: "rgb-split" */
  variant?: GlitchVariant;
  /** Glitch trigger mode. Default: "continuous" */
  trigger?: GlitchTrigger;
  /** Primary chromatic aberration color. Default: "#9ddf77" */
  color1?: string;
  /** Backward-compatible alias for color1 */
  greenColor?: string;
  /** Secondary chromatic aberration color. Default: "#89afff" */
  color2?: string;
  /** Backward-compatible alias for color2 */
  purpleColor?: string;
  /** Glitch intensity level. Default: "medium" */
  intensity?: GlitchIntensity;
  /** Glitch burst animation duration in seconds. Default: 0.5 */
  duration?: number;
  /** Delay between repeating glitch cycles in seconds (for continuous mode). Default: 2.5 */
  repeatDelay?: number;
  /** HTML element to render as (e.g. "span", "h1", "h2", "p", "div"). Default: "span" */
  as?: keyof React.JSX.IntrinsicElements;
  /** Extra class names */
  className?: string;
  /**
   * Hold the clean, readable text (no glitch repeats, no scramble timer).
   * Also automatic under prefers-reduced-motion or when the page sets
   * data-motion-paused on <html>.
   */
  paused?: boolean;
}

// Only glyphs the Minecraft font has (ASCII), so the scramble stays pixel-crisp.
const GLYPH_CHARS = "!<>-_\\/[]{}=+*^?#_0123456789ABCDEF";

/** Snap an offset to whole GUI pixels (2px) so glyphs never land between pixels. */
const gp = (v: number) => Math.round(v / 2) * 2;

const intensityMultipliers: Record<GlitchIntensity, number> = {
  low: 0.6,
  medium: 1.0,
  high: 1.8,
};

export const GlitchText = React.forwardRef<HTMLElement, GlitchTextProps>(
  (
    {
      text,
      variant = "rgb-split",
      trigger = "continuous",
      color1,
      greenColor = "#9ddf77",
      color2,
      purpleColor = "#89afff",
      intensity = "medium",
      duration = 0.5,
      repeatDelay = 2.5,
      as = "span",
      className,
      style,
      onClick,
      paused = false,
      ...props
    },
    ref
  ) => {
    const Component = as as React.ElementType;
    const resolvedColor1 = color1 || greenColor;
    const resolvedColor2 = color2 || purpleColor;
    const mult = intensityMultipliers[intensity] || 1;

    const [isHovered, setIsHovered] = useState(false);
    const [isClicked, setIsClicked] = useState(false);
    // Live reduced motion, the paused prop, or a host page pause.
    const reducedMotion = useMotionHold(paused);
    const [scrambledText, setScrambledText] = useState(text);

    const rawId = useId().replace(/[^a-zA-Z0-9-_]/g, "");
    const instanceId = `glitch-${rawId}`;

    // Scramble effect logic
    useEffect(() => {
      if (variant !== "scramble" || reducedMotion) {
        setScrambledText(text);
        return;
      }

      let intervalId: any;
      let frameCount = 0;
      const maxFrames = Math.max(8, Math.round(duration * 25));

      const runScrambleBurst = () => {
        frameCount = 0;
        clearInterval(intervalId);
        intervalId = setInterval(() => {
          frameCount++;
          const progress = frameCount / maxFrames;
          const revealedCount = Math.floor(progress * text.length);

          const next = text
            .split("")
            .map((char, i) => {
              if (char === " ") return " ";
              if (i < revealedCount) return text[i];
              return GLYPH_CHARS[Math.floor(Math.random() * GLYPH_CHARS.length)];
            })
            .join("");

          setScrambledText(next);

          if (frameCount >= maxFrames) {
            clearInterval(intervalId);
            setScrambledText(text);
          }
        }, 35);
      };

      if (trigger === "continuous") {
        runScrambleBurst();
        const loopTimer = setInterval(runScrambleBurst, (duration + repeatDelay) * 1000);
        return () => {
          clearInterval(intervalId);
          clearInterval(loopTimer);
        };
      } else if (trigger === "hover" && isHovered) {
        runScrambleBurst();
      } else if (trigger === "click" && isClicked) {
        runScrambleBurst();
      }

      return () => clearInterval(intervalId);
    }, [variant, trigger, isHovered, isClicked, text, duration, repeatDelay, reducedMotion]);

    const isGlitchActive =
      !reducedMotion &&
      (trigger === "continuous" ||
        (trigger === "hover" && isHovered) ||
        (trigger === "click" && isClicked));

    const handleClick = (e: React.MouseEvent<HTMLElement>) => {
      onClick?.(e);
      if (trigger === "click") {
        setIsClicked(true);
        setTimeout(() => setIsClicked(false), duration * 1000);
      }
    };

    // While held, every layer snaps to its still frame and stops repeating.
    const baseTransition: Transition = {
      duration: reducedMotion ? 0 : duration,
      repeat: !reducedMotion && trigger === "continuous" ? Infinity : 0,
      repeatType: "reverse",
      repeatDelay: trigger === "continuous" ? repeatDelay : 0,
      ease: "easeInOut",
    };

    // -------------------------------------------------------------------------
    // Variant 1: RGB-Split Chromatic Aberration
    // -------------------------------------------------------------------------
    const renderRgbSplit = () => (
      <>
        {/* Primary Crisp Center Text */}
        <motion.span
          className="relative z-20 inline-block"
          animate={
            isGlitchActive
              ? { x: [0, gp(-4 * mult), gp(4 * mult), gp(-2 * mult), 0] }
              : { x: 0 }
          }
          transition={baseTransition}
        >
          {text}
        </motion.span>

        {/* Color 1 Offset Layer (Green/Cyan) */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none mix-blend-screen dark:mix-blend-screen"
          style={{ color: resolvedColor1 }}
          animate={
            isGlitchActive
              ? {
                  x: [0, gp(-4 * mult), gp(4 * mult), gp(-2 * mult), gp(4 * mult), 0],
                  y: [0, gp(2 * mult), gp(-4 * mult), gp(2 * mult), gp(-2 * mult), 0],
                  opacity: [0, 1, 0, 1, 0, 0],
                }
              : { x: 0, y: 0, opacity: 0 }
          }
          transition={{
            ...baseTransition,
            duration: reducedMotion ? 0 : duration * 0.9,
          }}
        >
          {text}
        </motion.span>

        {/* Color 2 Offset Layer (Purple/Fuchsia) */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none mix-blend-screen dark:mix-blend-screen"
          style={{ color: resolvedColor2 }}
          animate={
            isGlitchActive
              ? {
                  x: [0, gp(4 * mult), gp(-4 * mult), gp(2 * mult), gp(-2 * mult), 0],
                  y: [0, gp(-2 * mult), gp(2 * mult), gp(-2 * mult), gp(2 * mult), 0],
                  opacity: [0, 1, 0, 1, 0, 0],
                }
              : { x: 0, y: 0, opacity: 0 }
          }
          transition={{
            ...baseTransition,
            duration: reducedMotion ? 0 : duration * 1.1,
          }}
        >
          {text}
        </motion.span>
      </>
    );

    // -------------------------------------------------------------------------
    // Variant 2: Cyberpunk Horizontal Band Slicing
    // -------------------------------------------------------------------------
    const renderSlice = () => (
      <>
        {/* Base Resting Text */}
        <span className="relative z-10 inline-block">{text}</span>

        {/* Top Sliced Segment */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none z-20"
          style={{
            clipPath: "polygon(0% 12%, 100% 12%, 100% 42%, 0% 42%)",
            color: isGlitchActive ? resolvedColor1 : "inherit",
          }}
          animate={
            isGlitchActive
              ? {
                  x: [0, gp(-12 * mult), gp(8 * mult), gp(-6 * mult), 0],
                  y: [0, gp(2 * mult), gp(-2 * mult), 0],
                  opacity: [1, 1, 1, 1, 1],
                }
              : { x: 0, y: 0 }
          }
          transition={baseTransition}
        >
          {text}
        </motion.span>

        {/* Bottom Sliced Segment */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none z-20"
          style={{
            clipPath: "polygon(0% 55%, 100% 55%, 100% 88%, 0% 88%)",
            color: isGlitchActive ? resolvedColor2 : "inherit",
          }}
          animate={
            isGlitchActive
              ? {
                  x: [0, gp(14 * mult), gp(-10 * mult), gp(6 * mult), 0],
                  y: [0, gp(-2 * mult), gp(2 * mult), 0],
                  opacity: [1, 1, 1, 1, 1],
                }
              : { x: 0, y: 0 }
          }
          transition={{
            ...baseTransition,
            duration: reducedMotion ? 0 : duration * 0.95,
          }}
        >
          {text}
        </motion.span>
      </>
    );

    // -------------------------------------------------------------------------
    // Variant 3: VHS / CRT Tracking Loss
    // -------------------------------------------------------------------------
    const renderVhs = () => (
      <>
        <motion.span
          className="relative z-10 inline-block"
          animate={
            isGlitchActive
              ? {
                  y: [0, gp(-4 * mult), gp(2 * mult), gp(-2 * mult), 0],
                  x: [0, gp(6 * mult), gp(-4 * mult), gp(2 * mult), 0],
                }
              : { y: 0, x: 0 }
          }
          transition={baseTransition}
        >
          {text}
        </motion.span>

        {/* VHS Scanline Jitter Ghost */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none mix-blend-difference"
          style={{ color: resolvedColor1 }}
          animate={
            isGlitchActive
              ? {
                  x: [0, gp(-4 * mult), gp(4 * mult), gp(-2 * mult), 0],
                  opacity: [0, 1, 0, 1, 0],
                }
              : { x: 0, opacity: 0 }
          }
          transition={baseTransition}
        >
          {text}
        </motion.span>
      </>
    );

    // -------------------------------------------------------------------------
    // Variant 4: Scramble (Matrix Rune Decode)
    // -------------------------------------------------------------------------
    const renderScramble = () => (
      <span className="relative inline-block">
        <span className="relative z-10">{scrambledText}</span>
        {isGlitchActive && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 select-none"
            style={{ color: resolvedColor1, clipPath: "polygon(0 50%, 100% 50%, 100% 100%, 0 100%)" }}
          >
            {scrambledText}
          </span>
        )}
      </span>
    );

    // -------------------------------------------------------------------------
    // Variant 5: Pulse (Voltage Surge / Electrical Spike)
    // -------------------------------------------------------------------------
    const renderPulse = () => (
      <motion.span
        className="relative z-10 inline-block"
        animate={
          isGlitchActive
            ? {
                y: [0, gp(-2 * mult), 0, gp(-2 * mult), 0],
                // Hard 2-unit colour echo only while surging; Ore text has no shadow at rest.
                textShadow: [
                  "0 0 0 rgba(0,0,0,0)",
                  `4px 4px 0 ${resolvedColor2}`,
                  "0 0 0 rgba(0,0,0,0)",
                  `4px 4px 0 ${resolvedColor1}`,
                  "0 0 0 rgba(0,0,0,0)",
                ],
                color: [
                  "inherit",
                  resolvedColor1,
                  "inherit",
                  resolvedColor2,
                  "inherit",
                ],
              }
            : { y: 0, textShadow: "0 0 0 rgba(0,0,0,0)" }
        }
        transition={baseTransition}
      >
        {text}
      </motion.span>
    );

    return (
      <Component
        ref={ref}
        id={instanceId}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleClick}
        className={cn(
          "relative inline-block font-normal select-none cursor-default",
          className
        )}
        style={style}
        {...props}
      >
        {variant === "rgb-split" && renderRgbSplit()}
        {variant === "slice" && renderSlice()}
        {variant === "vhs" && renderVhs()}
        {variant === "scramble" && renderScramble()}
        {variant === "pulse" && renderPulse()}
      </Component>
    );
  }
);

GlitchText.displayName = "GlitchText";

export default GlitchText;
