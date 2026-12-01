/**
 * Site-wide "Pause animations" setting (WCAG 2.2.2 Pause, Stop, Hide).
 *
 * One shared mechanism for the docs site:
 * - `MotionPauseProvider` (mounted once in main.tsx) owns the user's choice,
 *   persists it in localStorage and listens live to prefers-reduced-motion.
 * - `useMotionPaused()` is true while the user paused OR the OS asks for
 *   reduced motion. Demos, catalog thumbnails and canvas loops read it and
 *   freeze at a representative frame.
 * - While paused, <html data-motion-paused> pauses every CSS animation (rule
 *   in src/styles/minecraft.css), Framer Motion skips new animations and its
 *   frame clock stops, and running Web Animations are paused.
 * - `MotionPauseToggle` is the Ore button that flips the setting and
 *   announces the change in a polite status region.
 *
 * Outside a provider the hook still honours prefers-reduced-motion live.
 */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import { MotionConfig, MotionGlobalConfig, frameData } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { cn } from './utils';

const STORAGE_KEY = 'vantablack-ui:motion-paused';
const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';

/* ------------------------------------------------------------------------ */
/* prefers-reduced-motion, live                                             */
/* ------------------------------------------------------------------------ */

function getReduceMedia(): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
  try {
    return window.matchMedia(REDUCE_QUERY);
  } catch {
    return null;
  }
}

function subscribeReduced(onChange: () => void) {
  const mq = getReduceMedia();
  if (!mq) return () => {};
  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }
  // Safari < 14
  mq.addListener?.(onChange);
  return () => mq.removeListener?.(onChange);
}

const getReducedSnapshot = () => getReduceMedia()?.matches ?? false;
const getServerFalse = () => false;

/** Live `prefers-reduced-motion: reduce` (false during SSR and hydration). */
export function usePrefersReducedMotionLive(): boolean {
  return useSyncExternalStore(subscribeReduced, getReducedSnapshot, getServerFalse);
}

/* ------------------------------------------------------------------------ */
/* The user's choice: a tiny localStorage-backed store                      */
/* ------------------------------------------------------------------------ */

const listeners = new Set<() => void>();
let memoryValue: boolean | null = null;

function readStored(): boolean {
  if (memoryValue !== null) return memoryValue;
  try {
    memoryValue = typeof window !== 'undefined' && window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    memoryValue = false;
  }
  return memoryValue;
}

function writeStored(value: boolean) {
  memoryValue = value;
  try {
    if (value) window.localStorage.setItem(STORAGE_KEY, '1');
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage blocked: keep the in-memory value for this session */
  }
  listeners.forEach((fn) => fn());
}

function subscribeStored(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    memoryValue = event.newValue === '1';
    onChange();
  };
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(onChange);
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

/* ------------------------------------------------------------------------ */
/* Global freeze: Framer Motion + Web Animations                            */
/* ------------------------------------------------------------------------ */

const pausedByUs = new Set<Animation>();

function isCssDriven(anim: Animation) {
  return (
    (typeof CSSAnimation !== 'undefined' && anim instanceof CSSAnimation) ||
    (typeof CSSTransition !== 'undefined' && anim instanceof CSSTransition)
  );
}

/** Finish finite script animations; pause infinite ones (resumed on play). */
function sweepWebAnimations() {
  if (typeof document === 'undefined' || typeof document.getAnimations !== 'function') return;
  for (const anim of document.getAnimations()) {
    if (isCssDriven(anim)) {
      // Finite CSS animations (entrances) would otherwise freeze on their first
      // frame under the global pause rule; end them on their last frame.
      try {
        const it = anim.effect?.getComputedTiming().iterations;
        if (it !== undefined && it !== Infinity && anim.playState !== 'finished') anim.finish();
      } catch {
        /* ignore */
      }
      continue;
    }
    if (anim.playState !== 'running') continue;
    try {
      anim.finish();
    } catch {
      // Infinite iteration count: cannot finish, hold the current frame.
      anim.pause();
      pausedByUs.add(anim);
    }
  }
}

function freezeGlobalMotion() {
  // New Framer animations jump straight to their final keyframe (exits still
  // complete), and the Framer frame clock stops so running JS-driven springs,
  // repeats and useAnimationFrame callbacks hold their current frame.
  MotionGlobalConfig.skipAnimations = true;
  MotionGlobalConfig.useManualTiming = true;
  frameData.delta = 0;
  sweepWebAnimations();
}

function releaseGlobalMotion() {
  MotionGlobalConfig.skipAnimations = false;
  MotionGlobalConfig.useManualTiming = false;
  pausedByUs.forEach((anim) => {
    try {
      if (anim.playState === 'paused') anim.play();
    } catch {
      /* detached animation */
    }
  });
  pausedByUs.clear();
}

/* ------------------------------------------------------------------------ */
/* Context                                                                  */
/* ------------------------------------------------------------------------ */

export interface MotionPauseState {
  /** True while the user paused or the OS asks for reduced motion. */
  paused: boolean;
  /** The user's own choice (persisted). */
  userPaused: boolean;
  /** Live prefers-reduced-motion: reduce. */
  systemReduced: boolean;
  setUserPaused: (value: boolean) => void;
  /** False when no provider is mounted (the toggle then does nothing). */
  hasProvider: boolean;
}

const MotionPauseContext = createContext<MotionPauseState | null>(null);

export function MotionPauseProvider({ children }: { children: React.ReactNode }) {
  const userPaused = useSyncExternalStore(subscribeStored, readStored, getServerFalse);
  const systemReduced = usePrefersReducedMotionLive();
  const paused = userPaused || systemReduced;

  const setUserPaused = useCallback((value: boolean) => writeStored(value), []);

  useEffect(() => {
    const root = document.documentElement;
    if (!paused) {
      root.removeAttribute('data-motion-paused');
      releaseGlobalMotion();
      return;
    }
    root.setAttribute('data-motion-paused', '');
    freezeGlobalMotion();
    // Catch script animations started after the toggle (e.g. a demo that
    // calls element.animate()). CSS animations are paused by the CSS rule.
    const id = window.setInterval(sweepWebAnimations, 400);
    return () => window.clearInterval(id);
  }, [paused]);

  const value = useMemo<MotionPauseState>(
    () => ({ paused, userPaused, systemReduced, setUserPaused, hasProvider: true }),
    [paused, userPaused, systemReduced, setUserPaused],
  );

  return (
    <MotionPauseContext.Provider value={value}>
      <MotionConfig reducedMotion={paused ? 'always' : 'never'}>{children}</MotionConfig>
    </MotionPauseContext.Provider>
  );
}

/** Full pause state, with a reduced-motion-only fallback outside a provider. */
export function useMotionPause(): MotionPauseState {
  const ctx = useContext(MotionPauseContext);
  const systemReduced = usePrefersReducedMotionLive();
  if (ctx) return ctx;
  return {
    paused: systemReduced,
    userPaused: false,
    systemReduced,
    setUserPaused: () => {},
    hasProvider: false,
  };
}

/** True while animations must hold still (user pause or reduced motion). */
export function useMotionPaused(): boolean {
  return useMotionPause().paused;
}

/* ------------------------------------------------------------------------ */
/* Toggle                                                                   */
/* ------------------------------------------------------------------------ */

const toggleClass =
  'mc-button mc-button-general inline-flex h-auto min-h-[52px] max-w-full items-center justify-center gap-2 px-[10px] py-[6px] text-left text-base text-mc-50 select-none focus-visible:outline-none';

export interface MotionPauseToggleProps {
  className?: string;
  /** id for the button (useful for tests and focus management). */
  id?: string;
}

/**
 * Ore secondary button: "Pause animations" / "Play animations". The state is
 * carried by the visible label (no aria-pressed); each change is announced
 * in this toggle's own polite status region.
 */
export function MotionPauseToggle({ className, id }: MotionPauseToggleProps) {
  const { paused, userPaused, systemReduced, setUserPaused } = useMotionPause();
  const [message, setMessage] = useState('');

  const handleClick = () => {
    if (systemReduced) {
      // The OS preference wins; say so instead of silently doing nothing.
      // The stored choice is left alone, so motion follows the OS again
      // when reduced motion is switched off.
      setMessage('Animations stay paused because your system asks for reduced motion.');
      return;
    }
    const next = !userPaused;
    setUserPaused(next);
    setMessage(next ? 'Animations paused.' : 'Animations playing.');
  };

  const Icon = paused ? Play : Pause;

  return (
    <>
      <button
        type="button"
        id={id}
        data-motion-toggle=""
        onClick={handleClick}
        className={cn(toggleClass, className)}
      >
        <Icon className="size-6 shrink-0 text-mc-gold" aria-hidden="true" />
        <span>{paused ? 'Play animations' : 'Pause animations'}</span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {message}
      </span>
    </>
  );
}
