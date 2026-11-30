'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { RotateCw, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface GreetingItem {
  text: string;
  lang?: string;
}

export interface IntroLoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Multilingual greetings to cycle through (strings or { text, lang } objects) */
  greetings?: (string | GreetingItem)[];
  /** Callback fired when welcome sequence completes */
  onComplete?: () => void;
  /** Whether to render as fixed full-screen overlay or inline container */
  fullScreen?: boolean;
  /** Milliseconds per greeting cycle */
  intervalMs?: number;
  /** Show Apple-style hairline progress indicator */
  showProgress?: boolean;
  /** Show language badge beside the greeting */
  showLangBadge?: boolean;
  /** Allow pressing ESC or clicking Skip button to bypass */
  allowSkip?: boolean;
  /** Speed multiplier (e.g. 1 = normal, 1.5 = fast) */
  speedMultiplier?: number;
}

const DEFAULT_GREETINGS: GreetingItem[] = [
  { text: 'Hello', lang: 'EN' },
  { text: 'Hola', lang: 'ES' },
  { text: 'Bonjour', lang: 'FR' },
  { text: 'Ciao', lang: 'IT' },
  { text: 'Hallo', lang: 'DE' },
  { text: 'Hej', lang: 'SV' },
];
// Latin-script greetings only: the Minecraft fonts carry no CJK/Devanagari.

export const IntroLoader: React.FC<IntroLoaderProps> = ({
  greetings = DEFAULT_GREETINGS,
  onComplete,
  fullScreen = true,
  intervalMs = 240,
  showProgress = true,
  showLangBadge = true,
  allowSkip = true,
  speedMultiplier = 1,
  className,
  ...props
}) => {
  const normalizedGreetings: GreetingItem[] = greetings.map((g) =>
    typeof g === 'string' ? { text: g } : g
  );

  const [greetingIndex, setGreetingIndex] = useState(0);
  const [stage, setStage] = useState<'greeting' | 'done'>('greeting');
  const [cycleKey, setCycleKey] = useState(0);
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const adjustedInterval = Math.max(100, Math.round(intervalMs / speedMultiplier));

  const handleFinish = useCallback(() => {
    setStage('done');
    onComplete?.();
  }, [onComplete]);

  // Greeting cycling effect (triggers on mount and every replay)
  useEffect(() => {
    if (stage !== 'greeting') return;

    if (reducedMotion) {
      handleFinish();
      return;
    }

    setGreetingIndex(0);

    let finishTimeout: ReturnType<typeof setTimeout> | null = null;
    const interval = setInterval(() => {
      setGreetingIndex((prev) => {
        if (prev < normalizedGreetings.length - 1) {
          return prev + 1;
        } else {
          clearInterval(interval);
          finishTimeout = setTimeout(() => {
            handleFinish();
          }, Math.round(450 / speedMultiplier));
          return prev;
        }
      });
    }, adjustedInterval);

    return () => {
      clearInterval(interval);
      if (finishTimeout) clearTimeout(finishTimeout);
    };
  }, [cycleKey, stage, normalizedGreetings.length, adjustedInterval, reducedMotion, handleFinish, speedMultiplier]);

  // Keyboard shortcut listener (ESC to skip)
  useEffect(() => {
    if (!allowSkip || stage === 'done') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleFinish();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [allowSkip, stage, handleFinish]);

  const replay = () => {
    setGreetingIndex(0);
    setStage('greeting');
    setCycleKey((prev) => prev + 1);
  };

  const currentGreeting = normalizedGreetings[greetingIndex] || normalizedGreetings[0];

  const progressPercent =
    stage === 'greeting'
      ? ((greetingIndex + 1) / normalizedGreetings.length) * 100
      : 100;

  const done = stage === 'done';

  // Fullscreen: the overlay itself leaves once the sequence is done.
  // Inline: the stage stays on screen; only its content swaps, ending on a
  // visible final card with Replay.
  return (
    <AnimatePresence>
      {!(fullScreen && done) && (
      <motion.div
        ref={containerRef}
        key="intro-stage"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        role={done ? 'region' : 'dialog'}
        aria-modal={!done && fullScreen ? true : undefined}
        aria-label={done ? 'Welcome intro' : 'Welcome intro screen'}
        className={cn(
          'flex flex-col items-center justify-center select-none overflow-hidden',
          // The game's loading screen: plain dark stage, centred white title,
          // Ore loading bar.
          fullScreen
            ? 'fixed inset-0 z-[100] bg-mc-900'
            : 'relative w-full h-80 sm:h-96 bg-mc-900 shadow-[0_0_0_2px_#6d6d6e]',
          className
        )}
        {...(props as any)}
      >
        {/* Screen Reader Live Announcements (WCAG AA) */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {done ? 'Welcome' : currentGreeting.text}
        </div>

        {/* Skip Action Control (Top Right) */}
        <AnimatePresence>
          {allowSkip && !done && (
            <motion.button
              key="skip"
              type="button"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              onClick={handleFinish}
              className="mc-button absolute top-4 right-4 z-20 flex h-11 items-center gap-2 px-[10px] text-base leading-5 text-mc-50 whitespace-nowrap"
              aria-label="Skip welcome sequence"
            >
              <span>Skip</span>
              <kbd className="hidden sm:inline-block font-sans text-base leading-5 text-mc-300">
                (Esc)
              </kbd>
              <X className="size-6 sm:hidden" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Center stage: greetings, then the final card */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-4 max-w-lg mx-auto">
          <AnimatePresence mode="wait" initial={false}>
            {!done ? (
              <motion.div
                key={`greeting-${cycleKey}-${greetingIndex}`}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-center text-center"
              >
                {/* Drawn like an in-game /title: 64px Minecraft Ten, 32px on phones. */}
                <span className="flex flex-col items-center gap-2">
                  <span className="text-2xl sm:text-6xl font-normal text-mc-50 whitespace-nowrap">
                    {currentGreeting.text}
                  </span>
                  {showLangBadge && currentGreeting.lang && (
                    <span className="text-base text-mc-300">{currentGreeting.lang}</span>
                  )}
                </span>
              </motion.div>
            ) : (
              /* Final card: stays on the stage with Replay (inline only) */
              <motion.div
                key="final-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={motionTransitions.springGentle}
                className="flex flex-col items-center gap-5"
              >
                <span className="flex flex-col items-center gap-2">
                  <span className="text-2xl sm:text-6xl font-normal text-mc-50 whitespace-nowrap">Welcome</span>
                  <span className="text-base text-mc-300">Intro complete</span>
                </span>
                <button
                  type="button"
                  onClick={replay}
                  className="mc-button mc-button-colored inline-flex h-[52px] min-w-52 items-center justify-center gap-2 px-[10px] text-base leading-5 text-mc-50"
                  aria-label="Replay intro animation"
                >
                  <RotateCw className="size-6 text-mc-50" />
                  <span>Replay Intro</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* OreProgressBar: #48494a track in a 1-unit #6d6d6e frame, green fill
            laid over it (no white frame: white is keyboard focus only). */}
        {showProgress && !done && (
          <div className="absolute bottom-8 inset-x-8 sm:inset-x-1/4 pointer-events-none">
            <div
              role="progressbar"
              aria-label="Intro progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progressPercent)}
              className="mc-progress"
            >
              <motion.div
                className="mc-progress-fill"
                animate={{ width: `${progressPercent}%` }}
                transition={{ ease: 'easeOut', duration: 0.22 }}
              />
            </div>
          </div>
        )}
      </motion.div>
      )}
    </AnimatePresence>
  );
};

export default IntroLoader;
