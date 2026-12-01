'use client';

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { motion, animate, useMotionValue } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useTheme } from '../../lib/theme/useTheme';

/**
 * Cinematic Drift & Transition Constants
 */
const DEFAULT_CAR_DURATION = 1350; // ms (relaxed, smooth, allowing full drift visibility)
const DEFAULT_CAR_DELAY = 0; // ms
const DEFAULT_SMOKE_LIFETIME = 1400; // ms
const DEFAULT_PAGE_TRANSITION_DELAY = 900; // ms (smoothly fades as car exits drift)
const DEFAULT_PAGE_TRANSITION_DURATION = 400; // ms
const DEFAULT_RESET_DELAY = 350; // ms
const DEFAULT_SMOKE_DENSITY = 'medium'; // 'off' | 'low' | 'medium' | 'high'
const DEFAULT_CAR_SIZE = 'md'; // 'sm' | 'md' | 'lg'
const MAX_SMOKE_PARTICLES = 160;

// Dynamic Drift ease curve: smooth entry, controlled mid-track drift slide, turbo explosive launch
const DRIFT_TRANSIT_EASE = [0.22, 1, 0.36, 1] as const;

// Smoke particle interface
interface SmokeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  maxSize: number;
  opacity: number;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  isDriftTireSmoke?: boolean;
}

// Asphalt tire skid mark
interface SkidMark {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  opacity: number;
  width: number;
}

// Speed line interface
interface SpeedLine {
  x: number;
  y: number;
  length: number;
  vx: number;
  opacity: number;
  width: number;
}

export interface CarSmokePageTransitionProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Direction of car travel */
  direction?: 'left-to-right' | 'right-to-left';
  /** Duration of car crossing animation (ms) */
  carDuration?: number;
  /** Delay before car starts moving (ms) */
  carDelay?: number;
  /** Size of the car (affects scale) */
  carSize?: 'sm' | 'md' | 'lg';
  /** Density of smoke particles */
  smokeDensity?: 'off' | 'low' | 'medium' | 'high';
  /** Lifetime of smoke particles (ms) */
  smokeLifetime?: number;
  /** Whether to show speed lines effect */
  showSpeedLines?: boolean;
  /** Delay before page transition overlay starts (ms) */
  pageTransitionDelay?: number;
  /** Duration of page transition overlay fade (ms) */
  pageTransitionDuration?: number;
  /** Delay before resetting to idle after transition (ms) */
  resetDelay?: number;
  /** Callback fired when transition completes (navigation should happen here) */
  onTransitionComplete?: () => void;
  /** Custom vertical position */
  verticalPosition?: 'center' | 'bottom' | 'top' | number;
  /** The trigger element (typically a button or link) */
  children?: React.ReactNode;
  /** Additional class names */
  className?: string;
}

/** CSS px per art pixel: the overlay is drawn at GUI-pixel resolution (GUI scale 2). */
const ART = 2;

/** The car's palette (Minecraft colours only); every rasterised pixel snaps to one of these. */
const CAR_INKS = ['#120c10', '#120c10', '#2a1d24', '#4d3b45', '#dcd1bc', '#f3eed5', '#fbf9de', '#c93636', '#ff8a8a', '#d9a441', '#ebcd92'];
const CAR_RGB = CAR_INKS.map((c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);

const CAR_BODY =
  'M 20 80 C 16 75, 16 67, 20 60 L 31 51 C 43 48, 60 47, 82 45 C 100 41, 121 29, 145 23 C 166 18, 206 17, 228 23 C 248 28, 264 37, 281 45 L 314 51 C 330 54, 340 62, 338 70 L 330 81 L 298 81 C 294 70, 283 63, 269 63 C 254 63, 241 70, 237 81 L 111 81 C 107 69, 95 63, 81 63 C 66 63, 54 70, 49 81 L 22 81 Z';
const CAR_LOWER =
  'M 22 68 C 65 58, 92 57, 125 51 C 163 44, 212 40, 280 48 C 301 51, 319 59, 337 67 L 330 79 L 299 79 C 293 69, 283 64, 269 64 C 253 64, 243 70, 238 80 L 111 80 C 105 69, 95 64, 81 64 C 66 64, 56 70, 50 80 L 22 80 Z';
const CAR_HIGHLIGHT = 'M 36 50 C 84 46, 118 39, 145 31 C 185 20, 226 25, 256 38 C 278 47, 301 50, 322 56';
const CAR_ROOF = 'M 91 45 C 108 37, 128 28, 146 24 C 170 19, 205 19, 227 25 C 244 30, 259 38, 271 46 L 253 50 L 105 50 Z';
const CAR_GLASS_SHINE = 'M 95 45 C 122 35, 142 27, 159 24 L 151 48 Z';
const CAR_MIRROR = 'M 206 42 C 215 39, 224 40, 230 44 L 224 48 L 208 47 Z';
const CAR_INTAKE = 'M 130 52 C 117 56, 108 64, 102 75 L 111 75 C 116 65, 124 59, 137 55 Z';
const CAR_HEADLIGHT = 'M 292 49 C 310 51, 323 56, 329 62 C 323 64, 309 63, 298 59 Z';
const CAR_DRL = 'M 296 52 C 307 53, 317 56, 324 60';
const CAR_TAIL = 'M 25 56 C 34 54, 42 57, 47 63';
const CAR_SPLITTER = 'M 18 81 L 51 81 M 111 81 L 238 81 M 298 81 L 333 81';

const pathCache = new Map<string, Path2D>();
const P = (d: string) => {
  let p = pathCache.get(d);
  if (!p) pathCache.set(d, (p = new Path2D(d)));
  return p;
};

/**
 * Draws the supercar (viewBox 360×120) through matrix `m` (viewBox → art px). Strokes are at
 * least one art pixel (`minLw`, in viewBox units). Wheels spin by `wheelDeg`; the front wheel
 * also turns by `steerDeg`.
 */
function drawPixelCar(ctx: CanvasRenderingContext2D, m: DOMMatrix, minLw: number, wheelDeg: number, steerDeg: number) {
  const set = (mm: DOMMatrix) => ctx.setTransform(mm.a, mm.b, mm.c, mm.d, mm.e, mm.f);
  const fill = (d: string, c: string) => {
    ctx.fillStyle = c;
    ctx.fill(P(d));
  };
  const stroke = (d: string, c: string, w: number) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = Math.max(minLw, w);
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';
    ctx.stroke(P(d));
  };
  const circle = (cx: number, cy: number, r: number, c: string) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  };

  set(m);
  // body: bright upper paint, dark lower paint, hard black outline
  fill(CAR_BODY, '#ff8a8a');
  fill(CAR_LOWER, '#c93636');
  stroke(CAR_HIGHLIGHT, '#fbf9de', 1);
  stroke(CAR_BODY, '#120c10', 1.4);
  // canopy
  fill(CAR_ROOF, '#120c10');
  fill(CAR_GLASS_SHINE, '#4d3b45');
  stroke(CAR_ROOF, '#120c10', 1);
  stroke('M 170 23 L 164 49', '#120c10', 2.2);
  fill(CAR_MIRROR, '#c93636');
  stroke(CAR_MIRROR, '#120c10', 0.8);
  // intake, door cut
  fill(CAR_INTAKE, '#120c10');
  stroke('M 167 48 L 160 75', '#120c10', 1);
  // lights
  fill(CAR_HEADLIGHT, '#120c10');
  stroke(CAR_DRL, '#fbf9de', 2.3);
  stroke(CAR_TAIL, '#ff8a8a', 3);
  circle(31, 60, 2.6, '#fbf9de');
  // splitter / diffuser
  stroke(CAR_SPLITTER, '#120c10', 5);
  // exhaust flare
  circle(16, 79, 2, '#d9a441');
  circle(13, 79, 1.2, '#ebcd92');

  // wheels: tyre, rim, disc, caliper, spokes, hub — the spin happens inside the pixel grid
  const wheel = (cx: number, steer: number) => {
    set(m.translate(cx, 82).rotate(steer).rotate(wheelDeg).translate(-cx, -82));
    circle(cx, 82, 19, '#120c10');
    circle(cx, 82, 17, '#120c10');
    circle(cx, 82, 11.3, '#dcd1bc');
    circle(cx, 82, 8.7, '#2a1d24');
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(cx - 7, 76);
    ctx.arc(cx, 82, 8, -2.4, -1.65);
    ctx.lineTo(cx, 78);
    ctx.arc(cx, 82, 4, -1.65, -2.4, true);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f3eed5';
    ctx.lineWidth = Math.max(minLw, 1.15);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(cx - Math.sin(a) * 9, 82 - Math.cos(a) * 9);
      ctx.lineTo(cx + Math.sin(a) * 9, 82 + Math.cos(a) * 9);
      ctx.stroke();
    }
    circle(cx, 82, 2.8, '#d9a441');
  };
  wheel(81, 0);
  wheel(269, steerDeg);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

export const CarSmokePageTransition: React.FC<CarSmokePageTransitionProps> = ({
  direction = 'left-to-right',
  carDuration = DEFAULT_CAR_DURATION,
  carDelay = DEFAULT_CAR_DELAY,
  carSize = DEFAULT_CAR_SIZE,
  smokeDensity = DEFAULT_SMOKE_DENSITY,
  smokeLifetime = DEFAULT_SMOKE_LIFETIME,
  showSpeedLines = true,
  pageTransitionDelay = DEFAULT_PAGE_TRANSITION_DELAY,
  pageTransitionDuration = DEFAULT_PAGE_TRANSITION_DURATION,
  resetDelay = DEFAULT_RESET_DELAY,
  onTransitionComplete,
  verticalPosition = 'center',
  children,
  className,
}) => {
  const { theme } = useTheme();

  // Motion values for physical multi-axis drift choreography
  const carX = useMotionValue(-1200);
  const carYOffset = useMotionValue(0);
  const carDriftAngle = useMotionValue(0);
  const frontSteerAngle = useMotionValue(0);
  const wheelRotation = useMotionValue(0);
  const transitionOpacity = useMotionValue(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const smokeRef = useRef<SmokeParticle[]>([]);
  const skidMarksRef = useRef<SkidMark[]>([]);
  const linesRef = useRef<SpeedLine[]>([]);
  const lastWheelPosRef = useRef<{ x: number; y: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const isRunningRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  type TransitionState = 'idle' | 'carRunning' | 'transitioning' | 'complete';
  const [state, setState] = useState<TransitionState>('idle');

  // Check for reduced motion preference
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      reducedMotionRef.current = query.matches;
    };
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // Responsive Ferrari dimensions
  const getCarDimensions = useCallback(() => {
    if (typeof window === 'undefined') return { width: 300, height: 100, scale: 1 };
    const vw = window.innerWidth;
    let baseWidth = 310;
    if (carSize === 'sm') baseWidth = 180;
    else if (carSize === 'lg') baseWidth = 420;

    let scale = 1;
    if (vw < 640) scale = 0.55;
    else if (vw < 1024) scale = 0.8;

    return { width: baseWidth * scale, height: (baseWidth * scale) * (100 / 300), scale };
  }, [carSize]);

  const clearAllTimeouts = useCallback(() => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  }, []);

  const stopAnimationLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    smokeRef.current = [];
    skidMarksRef.current = [];
    linesRef.current = [];
    lastWheelPosRef.current = null;
  }, []);

  const densityMultiplier = useMemo(() => {
    switch (smokeDensity) {
      case 'off':
        return 0;
      case 'low':
        return 2;
      case 'high':
        return 6;
      case 'medium':
      default:
        return 4;
    }
  }, [smokeDensity]);

  // Canvas render loop for physics-based drift smoke, skid marks, speed lines and the car itself.
  // Minecraft rendering: the whole overlay is drawn on a canvas at GUI-pixel resolution (one art
  // pixel = 2 CSS px) and scaled up with nearest-neighbour. The car is re-rasterised every frame
  // with its drift/steer/wheel angles applied inside the pixel grid (pixel art is never rotated
  // as an image), thresholded to hard pixels and snapped to the palette. Smoke is square
  // particles, like the game's.
  const carLayerRef = useRef<HTMLCanvasElement | null>(null);
  const renderCanvasFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // keep the backing store at GUI-pixel resolution
    const wantW = Math.ceil(window.innerWidth / ART);
    const wantH = Math.ceil(window.innerHeight / ART);
    if (canvas.width !== wantW || canvas.height !== wantH) {
      canvas.width = wantW;
      canvas.height = wantH;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;

    const isDark = theme === 'dark';
    const isLtr = direction === 'left-to-right';
    const dirFactor = isLtr ? 1 : -1;
    const { scale, width: cw } = getCarDimensions();

    let carY = height / 2;
    if (verticalPosition === 'top') carY = height * 0.3;
    else if (verticalPosition === 'bottom') carY = height * 0.72;
    else if (typeof verticalPosition === 'number') carY = (height * verticalPosition) / 100;

    const currentCarX = carX.get();
    const currentYOffset = carYOffset.get();
    const currentCarAngle = carDriftAngle.get();
    const effectiveCarY = carY + currentYOffset;

    // Car frame (CSS px): centre of its box, drift rotation, viewBox units (360×120).
    const u = cw / 360;
    const carMatrix = new DOMMatrix()
      .translateSelf(currentCarX + cw / 2, effectiveCarY)
      .rotateSelf(currentCarAngle)
      .scaleSelf(u, u)
      .translateSelf(-180, -60);
    if (!isLtr) carMatrix.translateSelf(360, 0).scaleSelf(-1, 1);

    // 1. Rear tire contact point, in the car's own (rotated) frame
    const rear = carMatrix.transformPoint(new DOMPoint(81, 82));
    const rearWheelWorldX = rear.x;
    const rearWheelWorldY = rear.y;

    const px = (v: number) => Math.round(v / ART); // CSS px → art px
    const stepAlpha = (a: number) => Math.ceil(Math.max(0, Math.min(1, a)) * 4) / 4; // 4 hard steps

    // 2. Asphalt Rubber Skid Marks while drifting (when drift angle is prominent)
    const isDrifting = Math.abs(currentCarAngle) > 1.2;
    if (isRunningRef.current && isDrifting) {
      if (lastWheelPosRef.current) {
        skidMarksRef.current.push({
          x1: lastWheelPosRef.current.x,
          y1: lastWheelPosRef.current.y,
          x2: rearWheelWorldX,
          y2: rearWheelWorldY,
          opacity: 0.55,
          width: 5 * scale,
        });
      }
      lastWheelPosRef.current = { x: rearWheelWorldX, y: rearWheelWorldY };
    } else {
      lastWheelPosRef.current = null;
    }

    // 3. Draw Rubber Skid Marks — runs of square pixels
    for (let i = skidMarksRef.current.length - 1; i >= 0; i--) {
      const s = skidMarksRef.current[i];
      s.opacity -= 0.006;
      if (s.opacity <= 0) {
        skidMarksRef.current.splice(i, 1);
        continue;
      }
      const w = Math.max(2, px(s.width));
      ctx.fillStyle = '#120c10';
      ctx.globalAlpha = stepAlpha(s.opacity * (isDark ? 0.9 : 0.7));
      const steps = Math.max(1, Math.ceil(Math.hypot(s.x2 - s.x1, s.y2 - s.y1) / ART));
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        ctx.fillRect(px(s.x1 + (s.x2 - s.x1) * t) - (w >> 1), px(s.y1 + (s.y2 - s.y1) * t) - (w >> 1), w, w);
      }
    }
    ctx.globalAlpha = 1;

    // 4. Spawn Heavy Drift Smoke Plumes & Exhaust Sparks
    if (isRunningRef.current && densityMultiplier > 0) {
      const driftMultiplier = isDrifting ? 1.8 : 1;
      const countToSpawn = Math.min(
        Math.round(densityMultiplier * driftMultiplier),
        MAX_SMOKE_PARTICLES - smokeRef.current.length
      );

      for (let i = 0; i < countToSpawn; i++) {
        const pSize = (10 + Math.random() * 18) * scale;
        const pLife = smokeLifetime * (0.8 + Math.random() * 0.5);
        const smokeVelX = -dirFactor * (3.5 + Math.random() * 5.5) * scale;
        const smokeVelY = (-1.2 + (Math.random() * 2.4 - 1.2)) * scale;

        smokeRef.current.push({
          x: rearWheelWorldX + (Math.random() * 14 - 7) * scale,
          y: rearWheelWorldY + (Math.random() * 10 - 5) * scale,
          vx: smokeVelX,
          vy: smokeVelY,
          size: pSize,
          maxSize: pSize * (3.2 + Math.random() * 2.0),
          opacity: 0.75 + Math.random() * 0.25,
          rotation: Math.random() * Math.PI * 2,
          vRot: Math.random() * 0.05 - 0.025,
          life: pLife,
          maxLife: pLife,
          isDriftTireSmoke: isDrifting,
        });
      }
    }

    // 5. Spawn High-Velocity Speed Streaks
    if (isRunningRef.current && showSpeedLines && densityMultiplier > 0 && linesRef.current.length < 14) {
      const lineSpawnX = currentCarX - (isLtr ? 50 : -50) * scale;
      for (let i = 0; i < 2; i++) {
        const offsetMultiplier = Math.random() * 70 - 35;
        linesRef.current.push({
          x: lineSpawnX,
          y: effectiveCarY + offsetMultiplier * scale,
          length: (40 + Math.random() * 80) * scale,
          vx: -dirFactor * (14 + Math.random() * 10) * scale,
          opacity: 0.65 + Math.random() * 0.35,
          width: (1.2 + Math.random() * 1.8) * scale,
        });
      }
    }

    // 6. Draw Speed Lines — flat bars whose tail fades in three hard steps
    for (let i = linesRef.current.length - 1; i >= 0; i--) {
      const l = linesRef.current[i];
      l.x += l.vx;
      l.opacity -= 0.022;

      if (l.opacity <= 0) {
        linesRef.current.splice(i, 1);
        continue;
      }

      ctx.fillStyle = isDark ? '#fbf9de' : '#ff8a8a';
      const h = Math.max(1, px(l.width));
      const seg = l.length / 3;
      for (let k = 0; k < 3; k++) {
        ctx.globalAlpha = stepAlpha(l.opacity * (isDark ? 1 : 0.7) * (1 - k / 3));
        const a = l.x + (isLtr ? -seg * k : seg * k);
        const b = a + (isLtr ? -seg : seg);
        const x0 = px(Math.min(a, b));
        ctx.fillRect(x0, px(l.y), Math.max(1, px(Math.max(a, b)) - x0), h);
      }
    }
    ctx.globalAlpha = 1;

    // 7. Draw Smoke — square particles that grow and grey out in steps
    const smokeInks = isDark ? ['#fbf9de', '#ebe3cb', '#aba092'] : ['#4d3b45', '#aba092', '#dcd1bc'];
    for (let i = smokeRef.current.length - 1; i >= 0; i--) {
      const p = smokeRef.current[i];
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vRot;
      p.life -= 16.67;

      const progress = 1 - Math.max(0, p.life / p.maxLife);
      const currentSize = p.size + (p.maxSize - p.size) * progress;
      const currentOpacity = p.opacity * (1 - Math.pow(progress, 1.8));

      if (p.life <= 0 || currentOpacity <= 0.01) {
        smokeRef.current.splice(i, 1);
        continue;
      }

      const side = Math.max(2, Math.round((currentSize * 0.6) / ART / 2) * 2);
      ctx.fillStyle = smokeInks[progress < 0.3 ? 0 : progress < 0.6 ? 1 : 2];
      ctx.globalAlpha = stepAlpha(currentOpacity * 0.55);
      ctx.fillRect(px(p.x) - side / 2, px(p.y) - side / 2, side, side);
    }
    ctx.globalAlpha = 1;

    // 8. The car, rasterised at GUI-pixel resolution
    if (carX.get() > -width * 2 && carX.get() < width * 2) {
      const layer = (carLayerRef.current ??= document.createElement('canvas'));
      const span = Math.ceil((cw * 1.2) / ART) + 8;
      if (layer.width !== span || layer.height !== span) {
        layer.width = span;
        layer.height = span;
      }
      const lctx = layer.getContext('2d', { willReadFrequently: true });
      if (lctx) {
        lctx.setTransform(1, 0, 0, 1, 0, 0);
        lctx.clearRect(0, 0, span, span);
        const cxA = Math.round((currentCarX + cw / 2) / ART);
        const cyA = Math.round(effectiveCarY / ART);
        const local = new DOMMatrix()
          .translateSelf(span / 2, span / 2)
          .scaleSelf(1 / ART, 1 / ART)
          .rotateSelf(currentCarAngle)
          .scaleSelf(u, u)
          .translateSelf(-180, -60);
        if (!isLtr) local.translateSelf(360, 0).scaleSelf(-1, 1);
        drawPixelCar(lctx, local, Math.max(1, (1.1 * ART) / u), wheelRotation.get(), frontSteerAngle.get());
        const img = lctx.getImageData(0, 0, span, span);
        const d = img.data;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 128) {
            d[i + 3] = 0;
            continue;
          }
          d[i + 3] = 255;
          let best = CAR_RGB[0], bd = Infinity;
          for (const c of CAR_RGB) {
            const dd = (d[i] - c[0]) ** 2 + (d[i + 1] - c[1]) ** 2 + (d[i + 2] - c[2]) ** 2;
            if (dd < bd) (bd = dd), (best = c);
          }
          d[i] = best[0];
          d[i + 1] = best[1];
          d[i + 2] = best[2];
        }
        lctx.putImageData(img, 0, 0);
        ctx.drawImage(layer, cxA - span / 2, cyA - span / 2);
      }
    }
  }, [
    theme,
    direction,
    getCarDimensions,
    verticalPosition,
    carX,
    carYOffset,
    carDriftAngle,
    frontSteerAngle,
    wheelRotation,
    densityMultiplier,
    smokeLifetime,
    showSpeedLines,
  ]);

  const startAnimationLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    const loop = () => {
      renderCanvasFrame();
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  }, [renderCanvasFrame]);

  // Execute Ferrari Power Drift & Transition Sequence
  const startTransition = useCallback(() => {
    if (isRunningRef.current) return;
    isRunningRef.current = true;
    clearAllTimeouts();

    if (reducedMotionRef.current) {
      setState('transitioning');
      transitionOpacity.set(1);
      const t1 = setTimeout(() => {
        onTransitionComplete?.();
        setState('complete');
        const t2 = setTimeout(() => {
          transitionOpacity.set(0);
          setState('idle');
          isRunningRef.current = false;
        }, resetDelay);
        timeoutsRef.current.push(t2);
      }, pageTransitionDuration);
      timeoutsRef.current.push(t1);
      return;
    }

    const { width: carWidth, scale } = getCarDimensions();
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const isLtr = direction === 'left-to-right';

    // Trajectory bounds
    const startX = isLtr ? -carWidth - 100 : vw + 100;
    const endX = isLtr ? vw + 160 : -carWidth - 160;
    const travel = Math.abs(endX - startX);

    // Compute continuous wheel rotation
    const wheelCircumference = 2 * Math.PI * (14 * scale);
    const totalWheelRotation = (travel / wheelCircumference) * 360 * (isLtr ? 1 : -1) * 1.35;

    // Reset initial values
    carX.set(startX);
    carYOffset.set(0);
    carDriftAngle.set(0);
    frontSteerAngle.set(0);
    wheelRotation.set(0);
    transitionOpacity.set(0);
    smokeRef.current = [];
    skidMarksRef.current = [];
    linesRef.current = [];

    setState('carRunning');
    startAnimationLoop();

    const durationSec = carDuration / 1000;
    const delaySec = carDelay / 1000;

    // 1. Car Horizontal Displacement across viewport
    const carAnim = animate(carX, endX, {
      duration: durationSec,
      ease: DRIFT_TRANSIT_EASE,
      delay: delaySec,
    });

    // 2. Realistic Ferrari Body Drift Angle (Rear kicks out, slides, then locks straight and launches)
    // For LTR: tilt nose slightly down/up, rear rotates out (-6.5deg), counter-steers, then straightens
    const maxDriftAngle = isLtr ? -6.5 : 6.5;
    const driftAnim = animate(
      carDriftAngle,
      [0, 0, maxDriftAngle, maxDriftAngle * 0.7, 1.5 * (isLtr ? 1 : -1), 0],
      {
        duration: durationSec,
        times: [0, 0.22, 0.48, 0.70, 0.88, 1],
        ease: 'easeInOut',
        delay: delaySec,
      }
    );

    // 3. Front Wheel Counter-Steer Angle (Visibly turns wheels opposite to drift slide)
    const steerAnim = animate(
      frontSteerAngle,
      [0, isLtr ? 14 : -14, isLtr ? 18 : -18, isLtr ? 6 : -6, 0],
      {
        duration: durationSec,
        times: [0, 0.26, 0.52, 0.74, 1],
        ease: 'easeInOut',
        delay: delaySec,
      }
    );

    // 4. Suspension Physics (Weight transfer compression during braking into drift & squat during launch)
    const suspensionAnim = animate(
      carYOffset,
      [0, -4 * scale, 3 * scale, 5 * scale, -2 * scale, 0],
      {
        duration: durationSec,
        times: [0, 0.2, 0.45, 0.68, 0.85, 1],
        ease: 'easeInOut',
        delay: delaySec,
      }
    );

    // 5. High-RPM Wheel Spin
    const wheelAnim = animate(wheelRotation, totalWheelRotation, {
      duration: durationSec,
      ease: DRIFT_TRANSIT_EASE,
      delay: delaySec,
    });

    // 6. Smooth Cinematic Page Transition Overlay Wipe
    const overlayFadeStartTime = carDelay + carDuration * 0.65;
    const tOverlay = setTimeout(() => {
      setState('transitioning');
      animate(transitionOpacity, 1, {
        duration: pageTransitionDuration / 1000,
        ease: [0.16, 1, 0.3, 1],
      });
    }, overlayFadeStartTime);
    timeoutsRef.current.push(tOverlay);

    // 7. Transition Complete Callback (Navigate to next screen)
    const completeTime = carDelay + pageTransitionDelay + 100;
    const tComplete = setTimeout(() => {
      onTransitionComplete?.();
      setState('complete');
    }, completeTime);
    timeoutsRef.current.push(tComplete);

    // 8. Settle and Reset to Idle
    const resetTime = completeTime + resetDelay + pageTransitionDuration;
    const tReset = setTimeout(() => {
      animate(transitionOpacity, 0, {
        duration: 0.35,
        ease: 'easeIn',
      });
      const tFinal = setTimeout(() => {
        setState('idle');
        isRunningRef.current = false;
        stopAnimationLoop();
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }, 350);
      timeoutsRef.current.push(tFinal);
    }, resetTime);
    timeoutsRef.current.push(tReset);

    return () => {
      carAnim.stop();
      driftAnim.stop();
      steerAnim.stop();
      suspensionAnim.stop();
      wheelAnim.stop();
      stopAnimationLoop();
      clearAllTimeouts();
      isRunningRef.current = false;
    };
  }, [
    direction,
    carDuration,
    carDelay,
    pageTransitionDelay,
    pageTransitionDuration,
    resetDelay,
    getCarDimensions,
    onTransitionComplete,
    startAnimationLoop,
    stopAnimationLoop,
    clearAllTimeouts,
    carX,
    carYOffset,
    carDriftAngle,
    frontSteerAngle,
    wheelRotation,
    transitionOpacity,
  ]);

  const handleTrigger = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      startTransition();
    },
    [startTransition]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && !isRunningRef.current) {
        e.preventDefault();
        startTransition();
      }
    },
    [startTransition]
  );

  useEffect(() => {
    return () => {
      stopAnimationLoop();
      clearAllTimeouts();
    };
  }, [stopAnimationLoop, clearAllTimeouts]);

  const isDark = theme === 'dark';

  return (
    <div className={cn('relative inline-flex', className)} dir="ltr">
      {/* Trigger element */}
      <span
        className="inline-flex cursor-pointer select-none"
        onClick={handleTrigger}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="button"
        aria-label="Trigger Ferrari drift page transition"
      >
        {children || (
          <button
            type="button"
            tabIndex={-1}
            className="mc-button mc-button-colored h-[52px] w-[260px] px-[10px] text-base whitespace-nowrap flex items-center justify-center gap-2"
          >
            <span>Launch Transition</span>
            <ArrowRight className="size-4 shrink-0" />
          </button>
        )}
      </span>

      {/* Global Fixed Cinematic Animation Overlay */}
      {typeof document !== 'undefined' && state !== 'idle' && (
        <div
          className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          {/* 1. Smoke Plumes, Skid Marks & Speed Lines Canvas */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full [image-rendering:pixelated]"
            style={{ pointerEvents: 'none' }}
          />

          {/* 2. The drifting car is rasterised into the canvas above (pixel grid, never rotated as an image) */}

          {/* 3. Smooth Page Transition Screen Wipe / Backdrop Fade */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundColor: isDark ? '#120c10' : '#fbf9de',
              opacity: transitionOpacity,
            }}
          />
        </div>
      )}
    </div>
  );
};

CarSmokePageTransition.displayName = 'CarSmokePageTransition';