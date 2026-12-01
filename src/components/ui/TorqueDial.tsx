'use client';

import React, { useState, useRef, useCallback, useEffect, useLayoutEffect, useMemo } from 'react';
import { motion, animate, useMotionValue, useTransform } from 'framer-motion';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface TorqueDialProps {
  /** Current numerical value. */
  value: number;
  /** Minimum selectable value. Default is 0. */
  min?: number;
  /** Maximum selectable value. Default is 100. */
  max?: number;
  /** Step increment. Default is 1. */
  step?: number;
  /** Change callback. */
  onChange: (value: number) => void;
  /** End of interaction / release callback. */
  onChangeEnd?: () => void;
  /** Accessible label. Default is 'Dial control'. */
  label?: string;
  /** Render numeric value at center or below. Default is true. */
  showValue?: boolean;
  /** Sizing diameter in pixels. Default is 120. */
  size?: number;
  /** Disables interaction. */
  disabled?: boolean;
  /** Apply realistic angular release momentum. Default is true. */
  momentum?: boolean;
  /** Custom unit or suffix (e.g., '°', '%', 'dB'). */
  unit?: string;
  /** Custom CSS class names. */
  className?: string;
}

/* ---------------------------------------------------------------------------
   Pixel geometry. Everything is laid out in Ore units (1 unit = 2 CSS px) and
   drawn as whole-unit rects, so the round dial is a stepped pixel circle,
   never anti-aliased.
--------------------------------------------------------------------------- */

interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
}

/** Snap pixel art to the page's even-pixel grid: if the (untransformed)
 *  anchor lands on an odd CSS pixel, the art is nudged back by 1px, so its
 *  2px cells line up with the 2px grid of the frames and text around it. */
function useEvenGridOffset(anchor: React.RefObject<HTMLElement | null>) {
  const [off, setOff] = useState({ x: 0, y: 0 });
  useLayoutEffect(() => {
    const el = anchor.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const x = Math.round(r.left + window.scrollX);
      const y = Math.round(r.top + window.scrollY);
      const next = { x: -(((x % 2) + 2) % 2), y: -(((y % 2) + 2) % 2) };
      setOff((o) => (o.x === next.x && o.y === next.y ? o : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.parentElement) ro.observe(el.parentElement);
    ro.observe(document.body);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [anchor]);
  return off;
}

/** Push one unit cell, merging horizontal runs of the same colour. */
function pushCell(rects: PixelRect[], x: number, y: number, fill: string) {
  const last = rects[rects.length - 1];
  if (last && last.y === y && last.fill === fill && last.x + last.w === x) last.w += 1;
  else rects.push({ x, y, w: 1, h: 1, fill });
}

/** Bevelled pixel disc in Ore "general" stone: #ebe3cb body, #f3eed5 light
 *  top-left, #4d3b45 ledge bottom-right, and a clean 1-unit outline (the
 *  cells 4-adjacent to the body, so the silhouette steps one unit at a time
 *  with no doubled or broken corners). */
function buildKnob(grid: number, radius: number, outline: string): PixelRect[] {
  const c = grid / 2;
  const r2 = (radius - 1) * (radius - 1);
  const body = (x: number, y: number) => {
    const dx = x + 0.5 - c;
    const dy = y + 0.5 - c;
    return dx * dx + dy * dy <= r2;
  };
  const rects: PixelRect[] = [];
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      let fill: string;
      if (body(x, y)) {
        if (!body(x - 1, y) || !body(x, y - 1)) fill = '#f3eed5';
        else if (!body(x + 1, y) || !body(x, y + 1)) fill = '#4d3b45';
        else fill = '#ebe3cb';
      } else if (body(x - 1, y) || body(x + 1, y) || body(x, y - 1) || body(x, y + 1)) {
        fill = outline;
      } else continue;
      pushCell(rects, x, y, fill);
    }
  }
  return rects;
}

/** Stepped 270 deg gauge ring: cells whose centre lies in the band
 *  (outer - width, outer], lit up to `progress`. One cell = one Ore unit. */
function buildGauge(grid: number, width: number, progress: number, lit: string, unlit: string): PixelRect[] {
  const c = grid / 2;
  const outer = c - 0.5;
  const inner = outer - width;
  const rects: PixelRect[] = [];
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      const dx = x + 0.5 - c;
      const dy = y + 0.5 - c;
      const d = Math.hypot(dx, dy);
      if (d > outer || d <= inner) continue;
      // 0 at 12 o'clock, clockwise; the sweep runs from -135 to +135 deg
      const t = ((Math.atan2(dx, -dy) * 180) / Math.PI + 135) / 270;
      if (t < 0 || t > 1) continue;
      pushCell(rects, x, y, progress > 0 && t <= progress + 1e-6 ? lit : unlit);
    }
  }
  return rects;
}

export const TorqueDial: React.FC<TorqueDialProps> = ({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  onChangeEnd,
  label = 'Dial control',
  showValue = true,
  size = 120,
  disabled = false,
  momentum = true,
  unit = '',
  className,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const dialRef = useRef<HTMLDivElement>(null);
  const lastAngleRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const valueRef = useRef<number>(value);

  // Keep latest value in ref to avoid stale closures during gesture/RAF
  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  // Map value to angle (-135deg to +135deg, total 270deg sweep)
  const angleRange = 270;
  const startAngle = -135;
  const normalizedProgress = Math.min(1, Math.max(0, (value - min) / (max - min || 1)));
  const currentAngle = startAngle + normalizedProgress * angleRange;

  const clampValue = useCallback(
    (val: number) => {
      const stepped = Math.round((val - min) / step) * step + min;
      return Math.min(max, Math.max(min, Number(stepped.toFixed(2))));
    },
    [min, max, step]
  );

  const calculateAngleFromEvent = useCallback(
    (clientX: number, clientY: number) => {
      if (!dialRef.current) return 0;
      const rect = dialRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const rad = Math.atan2(clientY - centerY, clientX - centerX);
      let deg = (rad * 180) / Math.PI + 90; // Align 0deg to 12 o'clock
      if (deg > 180) deg -= 360;
      return deg;
    },
    []
  );

  // Attach non-passive wheel listener directly to DOM to prevent console errors & enable smooth scroll
  useEffect(() => {
    const el = dialRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (disabled) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? step : -step;
      const updated = clampValue(valueRef.current + delta);
      if (updated !== valueRef.current) {
        valueRef.current = updated;
        onChange(updated);
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [disabled, step, clampValue, onChange]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setIsDragging(true);

    const deg = calculateAngleFromEvent(e.clientX, e.clientY);
    lastAngleRef.current = deg;
    velocityRef.current = 0;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const newAngle = calculateAngleFromEvent(moveEvent.clientX, moveEvent.clientY);
      let deltaAngle = newAngle - lastAngleRef.current;

      // Prevent 360-degree boundary wrap spikes
      if (deltaAngle > 180) deltaAngle -= 360;
      if (deltaAngle < -180) deltaAngle += 360;

      lastAngleRef.current = newAngle;
      velocityRef.current = deltaAngle;

      // Value delta proportional to angular movement
      const valueDelta = (deltaAngle / angleRange) * (max - min);
      const updated = clampValue(valueRef.current + valueDelta);
      if (updated !== valueRef.current) {
        valueRef.current = updated;
        onChange(updated);
      }
    };

    const handlePointerUp = () => {
      setIsDragging(false);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);

      if (momentum && Math.abs(velocityRef.current) > 0.4) {
        let currentVel = velocityRef.current;

        const applyDecay = () => {
          currentVel *= 0.92; // Friction damping factor
          if (Math.abs(currentVel) > 0.05) {
            const delta = (currentVel / angleRange) * (max - min);
            const updated = clampValue(valueRef.current + delta);
            if (updated !== valueRef.current) {
              valueRef.current = updated;
              onChange(updated);
            }
            animFrameRef.current = requestAnimationFrame(applyDecay);
          } else {
            animFrameRef.current = null;
            onChangeEnd?.();
          }
        };

        animFrameRef.current = requestAnimationFrame(applyDecay);
      } else {
        onChangeEnd?.();
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(clampValue(valueRef.current + step));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(clampValue(valueRef.current - step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onChange(min);
    } else if (e.key === 'End') {
      e.preventDefault();
      onChange(max);
    }
  };

  const handleDoubleClick = () => {
    if (disabled) return;
    onChange(clampValue((max + min) / 2));
  };

  // Pixel-grid geometry (GUI px)
  // even unit grid so the centre falls on a cell corner
  const grid = Math.max(16, Math.round(size / 4) * 2);
  const half = grid / 2;
  const ringWidth = grid >= 40 ? 3 : 2;
  const knobRadius = Math.round(grid * 0.325);
  const pipRadius = knobRadius - 5;

  const gauge = useMemo(
    () => buildGauge(grid, ringWidth, normalizedProgress, '#e1be7b', '#120c10'),
    [grid, ringWidth, normalizedProgress]
  );

  const knob = useMemo(
    () => buildKnob(grid, knobRadius, isDragging ? '#fbf9de' : '#120c10'),
    [grid, knobRadius, isDragging]
  );

  // The indicator pip springs around the knob (snapped to whole GUI px).
  const angle = useMotionValue(currentAngle);
  useEffect(() => {
    if (isDragging) {
      angle.set(currentAngle);
      return;
    }
    const controls = animate(angle, currentAngle, motionTransitions.springSnappy);
    return () => controls.stop();
  }, [angle, currentAngle, isDragging]);
  const pipX = useTransform(angle, (deg) =>
    Math.round(half + Math.sin((deg * Math.PI) / 180) * pipRadius - 1)
  );
  const pipY = useTransform(angle, (deg) =>
    Math.round(half - Math.cos((deg * Math.PI) / 180) * pipRadius - 1)
  );
  const snap = useEvenGridOffset(dialRef);
  const pipXo = useTransform(pipX, (v) => v - 1);
  const pipYo = useTransform(pipY, (v) => v - 1);

  return (
    <div className={cn('inline-flex flex-col items-center select-none', className)}>
      <div
        ref={dialRef}
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        tabIndex={disabled ? -1 : 0}
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        onDoubleClick={handleDoubleClick}
        style={{ width: grid * 2, height: grid * 2, touchAction: 'none' }}
        className={cn(
          'relative flex items-center justify-center cursor-grab active:cursor-grabbing outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-mc-50',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        <svg
          width={grid * 2}
          height={grid * 2}
          viewBox={`0 0 ${grid} ${grid}`}
          shapeRendering="crispEdges"
          className="absolute inset-0 pointer-events-none"
          style={{ transform: `translate(${snap.x}px, ${snap.y}px)` }}
          aria-hidden="true"
        >
          {/* Stepped 270 deg gauge ring: lit in brand gold, unlit #120c10 */}
          {gauge.map((r, i) => (
            <rect key={`g${i}`} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.fill} />
          ))}

          {/* Stepped stone knob */}
          {knob.map((r, i) => (
            <rect key={`k${i}`} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.fill} />
          ))}

          {/* Centre rivet */}
          <rect x={Math.round(half) - 2} y={Math.round(half) - 2} width={4} height={4} fill="#120c10" />
          <rect x={Math.round(half) - 1} y={Math.round(half) - 1} width={2} height={2} fill="#aba092" />

          {/* Indicator pip */}
          <motion.rect x={pipXo} y={pipYo} width={4} height={4} fill="#120c10" />
          <motion.rect x={pipX} y={pipY} width={2} height={2} fill="#e1be7b" />
        </svg>
      </div>

      {/* Numeric Value Display */}
      {showValue && (
        <div className="mt-4 flex flex-col items-center gap-1 text-center">
          <div className="text-2xl text-mc-50">
            {value}
            {unit}
          </div>
          <span className="text-base text-mc-300">{label}</span>
        </div>
      )}
    </div>
  );
};
