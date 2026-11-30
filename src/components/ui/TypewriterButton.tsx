'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

export interface TypewriterButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Full text label revealed character-by-character. */
  children: string;
  /** Click callback. */
  onClick?: () => void;
  /** Callback fired when typing animation completes. */
  onComplete?: () => void;
  /** Milliseconds per character reveal. Default is 75. */
  charDuration?: number;
  /** Enable mechanical typewriter keystroke audio feedback using Web Audio API. Default is false. */
  soundEnabled?: boolean;
  /** Volume of synthesized audio feedback (0 to 1). Default is 0.25. */
  soundVolume?: number;
  /** Visual button style. Default is 'primary'. */
  variant?: 'primary' | 'secondary' | 'outline';
  /** Start typing immediately on mount. Default is false. */
  autoStart?: boolean;
}

// Synthesize a soft mechanical typewriter click with Web Audio API (Zero external assets)
function playTypewriterClick(volume: number = 0.25) {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    
    // Quick burst of shaped noise + soft bandpass filter
    const bufferSize = ctx.sampleRate * 0.03; // 30ms click
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 3.0;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume * 0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start();
    setTimeout(() => ctx.close(), 60);
  } catch {
    // Graceful fallback if Web Audio is blocked or not supported
  }
}

export const TypewriterButton: React.FC<TypewriterButtonProps> = ({
  children,
  onClick,
  onComplete,
  charDuration = 75,
  soundEnabled = false,
  soundVolume = 0.25,
  variant = 'primary',
  autoStart = false,
  disabled = false,
  className,
  ...props
}) => {
  const [displayedText, setDisplayedText] = useState(autoStart ? '' : children);
  const [isTyping, setIsTyping] = useState(false);
  const isTypingRef = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fullText = typeof children === 'string' ? children : String(children);

  const startTyping = useCallback(() => {
    if (isTypingRef.current || disabled) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    isTypingRef.current = true;
    setIsTyping(true);
    setDisplayedText('');

    let index = 1;
    const typeNextChar = () => {
      if (index <= fullText.length) {
        setDisplayedText(fullText.slice(0, index));
        if (soundEnabled) {
          playTypewriterClick(soundVolume);
        }
        index++;
        timeoutRef.current = setTimeout(typeNextChar, charDuration);
      } else {
        isTypingRef.current = false;
        setIsTyping(false);
        if (onComplete) onComplete();
      }
    };

    timeoutRef.current = setTimeout(typeNextChar, 30);
  }, [fullText, disabled, soundEnabled, soundVolume, charDuration, onComplete]);

  useEffect(() => {
    if (autoStart) {
      startTyping();
    }
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [autoStart, startTyping]);

  const handleClick = () => {
    if (isTypingRef.current) return;
    startTyping();
    if (onClick) onClick();
  };

  // Ore button hierarchy: primary = green CTA, secondary = light stone
  // (general), outline = default dark face.
  const variantClasses = {
    primary: 'mc-button mc-button-colored',
    secondary: 'mc-button mc-button-general',
    outline: 'mc-button',
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-label={fullText}
      className={cn(
        'relative inline-flex h-[52px] items-center justify-center px-[10px] text-base font-normal leading-5 whitespace-nowrap select-none min-w-[120px]',
        variantClasses[variant],
        className
      )}
      {...(props as any)}
    >
      <span className="flex items-center">
        <span>{displayedText}</span>
        {isTyping && (
          // The game's EditBox cursor: a blinking "_" after the last character.
          <motion.span
            aria-hidden="true"
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.5, repeat: Infinity }}
            className="inline-block"
          >
            _
          </motion.span>
        )}
      </span>
    </motion.button>
  );
};
