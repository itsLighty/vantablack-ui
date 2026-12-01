'use client';

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';
import { useMotionHold } from '../../lib/motion-hold';
import { useAnnounce } from '../../lib/use-announce';
import { OreSpinner } from '../../lib/mc';

/* -----------------------------------------------------------------------------
   Ore video player: an HTML5 <video> with Ore controls. Gold Ore play button,
   Ore slider seek bar (gold fill, plum empty, buffered segment, time tooltip),
   volume, a speed popup of Ore selectable buttons, captions drawn in the pixel
   font, fullscreen and the usual keyboard shortcuts. No autoplay while
   reduced motion / Pause animations is on.
   --------------------------------------------------------------------------- */

export interface VideoPlayerSource {
  src: string;
  type?: string;
}

export interface VideoPlayerCaptionTrack {
  src: string;
  srcLang: string;
  label: string;
}

export interface VideoPlayerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onPlay' | 'onPause' | 'onEnded' | 'onTimeUpdate' | 'title'> {
  /** Video URL (or use `sources`). */
  src?: string;
  /** Several encodings, best first. */
  sources?: VideoPlayerSource[];
  /** Poster image, drawn pixelated until playback starts. */
  poster?: string;
  /** Video title, used in the player's accessible name. */
  title?: string;
  /** Caption tracks (WebVTT). The CC button toggles the first one. */
  captions?: VideoPlayerCaptionTrack[];
  /** Start playing on mount (never while reduced motion / Pause animations is on). */
  autoPlay?: boolean;
  loop?: boolean;
  /** Start muted. */
  muted?: boolean;
  /** Starting volume, 0–1. Default 0.8. */
  defaultVolume?: number;
  /** Speed choices. Default [0.5, 1, 1.5, 2]. */
  playbackRates?: number[];
  /** Ms of stillness before the controls hide during playback. Default 2500. */
  autoHideDelay?: number;
  /** CSS aspect ratio of the frame. Default '16 / 9'. */
  aspectRatio?: string;
  /** Show captions from the start (when a track is given). */
  defaultCaptions?: boolean;
  /** Hold the controls' fades and the loading spinner still. */
  paused?: boolean;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
}

/* ------------------------------------------------------------- pixel icons
   12×12 art grid, 2px per art pixel (24px box). */
const ICONS = {
  play: 'M4 1h1v10H4zM5 2h1v8H5zM6 3h1v6H6zM7 4h1v4H7zM8 5h1v2H8z',
  pause: 'M3 2h2v8H3zM7 2h2v8H7z',
  speaker: 'M1 4h2v4H1zM3 3h1v6H3zM4 2h1v8H4zM5 1h1v10H5z',
  wave1: 'M7 4h1v1H7zM8 5h1v2H8zM7 7h1v1H7z',
  wave2: 'M9 2h1v1H9zM10 3h1v6H10zM9 9h1v1H9z',
  mute: 'M7 4h1v1H7zM11 4h1v1H11zM8 5h1v1H8zM10 5h1v1H10zM9 6h1v1H9zM8 7h1v1H8zM10 7h1v1H10zM7 8h1v1H7zM11 8h1v1H11z',
  enterFs: 'M1 1h4v1H1zM1 2h1v3H1zM7 1h4v1H7zM10 2h1v3H10zM1 7h1v3H1zM1 10h4v1H1zM10 7h1v3H10zM7 10h4v1H7z',
  exitFs: 'M4 1h1v4H4zM1 4h3v1H1zM7 1h1v4H7zM8 4h3v1H8zM1 7h3v1H1zM4 7h1v4H4zM8 7h3v1H8zM7 7h1v4H7z',
  cc: 'M1 2h10v1H1zM1 9h10v1H1zM1 3h1v6H1zM10 3h1v6H10zM3 4h2v1H3zM3 5h1v2H3zM3 7h2v1H3zM7 4h2v1H7zM7 5h1v2H7zM7 7h2v1H7z',
} as const;

function PixelIcon({ d, size = 24 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true" className="block shrink-0">
      <path d={d} />
    </svg>
  );
}

/* ----------------------------------------------------------------- helpers */
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  const s = Math.floor(seconds % 60);
  const m = Math.floor((seconds / 60) % 60);
  const h = Math.floor(seconds / 3600);
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

function spokenTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  const t = Math.floor(seconds);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const parts: string[] = [];
  if (h) parts.push(`${h} hour${h === 1 ? '' : 's'}`);
  if (m) parts.push(`${m} minute${m === 1 ? '' : 's'}`);
  if (s || parts.length === 0) parts.push(`${s} second${s === 1 ? '' : 's'}`);
  return parts.join(' ');
}

const rateLabel = (r: number) => `${r}×`;

/** Below this width (px) the controls sit under the picture instead of over it. */
const COMPACT_BELOW = 480;

/** Seamless Ore icon button (14u painted face, hover tint, ivory ring). */
const seamless =
  'relative inline-flex h-7 min-w-7 shrink-0 cursor-pointer items-center justify-center px-[2px] text-[#fbf9de] outline-none hover:bg-[rgb(255_255_255/0.1)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[#fbf9de] before:absolute before:-inset-2 before:content-[""]';

/* ------------------------------------------------------------- Ore slider */
interface OreRangeProps {
  label: string;
  value: number;
  min: number;
  max: number;
  valueText: string;
  /** 0–1 position of the buffered end (seek bar only). */
  buffered?: number;
  onChange: (value: number) => void;
  onKey: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  onScrub?: (scrubbing: boolean) => void;
  /** Hover / focus tooltip text for a 0–1 position (seek bar). */
  tooltip?: (ratio: number) => string;
  className?: string;
  disabled?: boolean;
}

function OreRange({ label, value, min, max, valueText, buffered, onChange, onKey, onScrub, tooltip, className, disabled }: OreRangeProps) {
  const track = useRef<HTMLDivElement | null>(null);
  const row = useRef<HTMLDivElement | null>(null);
  const tip = useRef<HTMLDivElement | null>(null);
  const [hoverRatio, setHoverRatio] = useState<number | null>(null);
  const [focused, setFocused] = useState(false);
  const [scrubbing, setScrubbing] = useState(false);
  const [tipLeft, setTipLeft] = useState(0);
  const span = max - min || 1;
  const ratio = clamp((value - min) / span, 0, 1);
  const fill = `${(ratio * 100).toFixed(3)}%`;

  const ratioAt = (clientX: number) => {
    const r = track.current?.getBoundingClientRect();
    if (!r || r.width <= 0) return 0;
    return clamp((clientX - r.left) / r.width, 0, 1);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setScrubbing(true);
    onScrub?.(true);
    onChange(min + ratioAt(e.clientX) * span);
    (e.currentTarget.querySelector('[role="slider"]') as HTMLElement | null)?.focus({ preventScroll: true });
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = ratioAt(e.clientX);
    if (e.pointerType === 'mouse' || scrubbing) setHoverRatio(r);
    if (scrubbing) onChange(min + r * span);
  };
  const endScrub = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!scrubbing) return;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    setScrubbing(false);
    onScrub?.(false);
    if (e.pointerType !== 'mouse') setHoverRatio(null);
  };

  const tipRatio = hoverRatio ?? (focused ? ratio : null);
  const tipText = tooltip && tipRatio !== null ? tooltip(tipRatio) : null;

  // Keep the tooltip on whole pixels and inside the row.
  useLayoutEffect(() => {
    if (tipRatio === null || !tip.current || !track.current || !row.current) return;
    const rowRect = row.current.getBoundingClientRect();
    const trackRect = track.current.getBoundingClientRect();
    const w = tip.current.offsetWidth;
    const x = trackRect.left - rowRect.left + tipRatio * trackRect.width;
    setTipLeft(Math.round(clamp(x - w / 2, 0, Math.max(0, rowRect.width - w))));
  }, [tipRatio, tipText]);

  return (
    <div
      ref={row}
      className={cn('relative touch-none select-none px-4 py-[10px]', disabled ? 'cursor-not-allowed' : 'cursor-pointer', className)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endScrub}
      onPointerCancel={endScrub}
      onPointerLeave={() => {
        if (!scrubbing) setHoverRatio(null);
      }}
    >
      {tipText !== null && (
        <div
          ref={tip}
          aria-hidden="true"
          data-vb-video-tooltip=""
          className="mc-tooltip pointer-events-none absolute bottom-full z-20 mb-1 whitespace-nowrap text-base leading-5"
          style={{ left: tipLeft }}
        >
          {tipText}
        </div>
      )}
      <div ref={track} className="mc-ore-slider" style={{ '--fill': fill } as React.CSSProperties} aria-disabled={disabled || undefined}>
        {buffered !== undefined && buffered > ratio && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0"
            style={{
              left: fill,
              width: `${((buffered - ratio) * 100).toFixed(3)}%`,
              bottom: 2,
              background: '#6e5c66',
              boxShadow: 'inset 0 2px 0 rgb(255 255 255 / 0.12)',
            }}
          />
        )}
        <div
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={Math.round(value * 100) / 100}
          aria-valuetext={valueText}
          aria-disabled={disabled || undefined}
          className="mc-ore-slider-handle"
          data-pressed={scrubbing || undefined}
          onKeyDown={onKey}
          onFocus={(e) => {
            let fv = true;
            try {
              fv = e.currentTarget.matches(':focus-visible');
            } catch {
              /* older engines */
            }
            setFocused(fv);
          }}
          onBlur={() => setFocused(false)}
        />
      </div>
    </div>
  );
}

/* ================================================================= player */
export function VideoPlayer({
  src,
  sources,
  poster,
  title,
  captions,
  autoPlay = false,
  loop = false,
  muted: initialMuted = false,
  defaultVolume = 0.8,
  playbackRates = [0.5, 1, 1.5, 2],
  autoHideDelay = 2500,
  aspectRatio = '16 / 9',
  defaultCaptions = false,
  paused: pausedProp = false,
  onPlay,
  onPause,
  onEnded,
  onTimeUpdate,
  className,
  style,
  ...rest
}: VideoPlayerProps) {
  const hold = useMotionHold(pausedProp);
  const { announce, region } = useAnnounce();
  const uid = useId();
  const speedId = `${uid}-speed`;
  const helpId = `${uid}-help`;

  const root = useRef<HTMLDivElement | null>(null);
  const video = useRef<HTMLVideoElement | null>(null);
  const trackEl = useRef<HTMLTrackElement | null>(null);
  const speedBtn = useRef<HTMLButtonElement | null>(null);
  const speedPop = useRef<HTMLDivElement | null>(null);
  const rateRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastPointer = useRef<string>('mouse');

  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(clamp(defaultVolume, 0, 1));
  const [muted, setMuted] = useState(initialMuted);
  const [rate, setRate] = useState(1);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(defaultCaptions && Boolean(captions?.length));
  const [cue, setCue] = useState('');
  const [speedOpen, setSpeedOpen] = useState(false);
  const [active, setActive] = useState(true);
  const [kbFocus, setKbFocus] = useState(false);
  const [overControls, setOverControls] = useState(false);
  const [scrubbing, setScrubbing] = useState(false);
  const [narrow, setNarrow] = useState(false);

  const hasCaptions = Boolean(captions && captions.length > 0);
  const name = title ? `${title} video player` : 'Video player';

  /* ------------------------------------------------------- media actions */
  const play = useCallback(() => {
    const v = video.current;
    if (!v) return;
    try {
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch(() => setPlaying(false));
    } catch {
      /* not supported (e.g. test DOM) */
    }
  }, []);

  const togglePlay = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused || v.ended) play();
    else v.pause();
  }, [play]);

  const seekTo = useCallback((t: number) => {
    const v = video.current;
    if (!v) return;
    const d = Number.isFinite(v.duration) ? v.duration : duration;
    const next = clamp(t, 0, d || 0);
    v.currentTime = next;
    setCurrent(next);
  }, [duration]);

  const setVol = useCallback((vol: number) => {
    const v = video.current;
    const next = clamp(Math.round(vol * 100) / 100, 0, 1);
    setVolume(next);
    if (v) {
      v.volume = next;
      if (next > 0 && v.muted) v.muted = false;
    }
    if (next > 0) setMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    const v = video.current;
    const next = !(v ? v.muted : muted);
    if (v) v.muted = next;
    setMuted(next);
    if (!next && volume === 0) setVol(0.5);
    return next;
  }, [muted, volume, setVol]);

  const toggleFullscreen = useCallback(() => {
    const el = root.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!el) return;
    const doc = document as Document & { webkitExitFullscreen?: () => void; webkitFullscreenElement?: Element | null };
    if (document.fullscreenElement || doc.webkitFullscreenElement) {
      (document.exitFullscreen?.() ?? doc.webkitExitFullscreen?.())?.catch?.(() => {});
      return;
    }
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else v?.webkitEnterFullscreen?.(); // iOS Safari: native player
  }, []);

  const changeRate = useCallback((r: number) => {
    const v = video.current;
    if (v) v.playbackRate = r;
    setRate(r);
  }, []);

  const toggleCaptions = useCallback(() => {
    setCaptionsOn((on) => !on);
  }, []);

  /* ------------------------------------------------------- auto-hide */
  const poke = useCallback(() => {
    setActive(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setActive(false), autoHideDelay);
  }, [autoHideDelay]);

  useEffect(() => () => clearTimeout(hideTimer.current), []);

  // Narrow players put the controls under the picture (always shown) instead of over it.
  const compact = narrow && !fullscreen;
  const controlsVisible = compact || !playing || active || kbFocus || speedOpen || scrubbing || overControls || failed;

  useEffect(() => {
    const el = root.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setNarrow(el.clientWidth > 0 && el.clientWidth < COMPACT_BELOW));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ------------------------------------------------------- media setup */
  // Mount-time settings, read once (later prop changes don't re-run them).
  const initial = useRef({ volume: clamp(defaultVolume, 0, 1), muted: initialMuted, autoPlay: autoPlay && !hold });
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.volume = initial.current.volume;
    v.muted = initial.current.muted;
    if (initial.current.autoPlay) play();
  }, [play]);

  // Duration can be known before React's media handlers run (cached metadata): read it natively too.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const sync = () => {
      if (Number.isFinite(v.duration) && v.duration > 0) setDuration(v.duration);
    };
    sync();
    const events = ['loadedmetadata', 'durationchange', 'loadeddata', 'canplay'];
    events.forEach((ev) => v.addEventListener(ev, sync));
    return () => events.forEach((ev) => v.removeEventListener(ev, sync));
  }, []);

  useEffect(() => {
    const onFs = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      setFullscreen((document.fullscreenElement ?? doc.webkitFullscreenElement) === root.current && root.current !== null);
    };
    document.addEventListener('fullscreenchange', onFs);
    document.addEventListener('webkitfullscreenchange', onFs);
    return () => {
      document.removeEventListener('fullscreenchange', onFs);
      document.removeEventListener('webkitfullscreenchange', onFs);
    };
  }, []);

  // Captions: keep the track 'hidden' (cues still fire) and draw them ourselves in the pixel font.
  useEffect(() => {
    const t = trackEl.current?.track;
    if (!t) return;
    t.mode = 'hidden';
    const read = () => {
      const cues = t.activeCues;
      const text: string[] = [];
      if (cues) {
        for (let i = 0; i < cues.length; i++) {
          const c = cues[i] as TextTrackCue & { text?: string };
          if (c.text) text.push(c.text.replace(/<[^>]+>/g, ''));
        }
      }
      setCue(text.join('\n'));
    };
    t.addEventListener('cuechange', read);
    return () => t.removeEventListener('cuechange', read);
  }, [hasCaptions]);

  /* ------------------------------------------------------- keyboard */
  const shortcut = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target as HTMLElement;
    if (speedPop.current?.contains(t)) return;
    const onButton = t.tagName === 'BUTTON';
    const v = video.current;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    let handled = true;
    switch (key) {
      case ' ':
        if (onButton) return;
        togglePlay();
        if (t === root.current) announce(v && !v.paused ? 'Paused' : 'Playing');
        break;
      case 'k':
        togglePlay();
        announce(v && !v.paused ? 'Paused' : 'Playing');
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
      case 'j':
      case 'l': {
        const back = key === 'ArrowLeft' || key === 'j';
        const by = key === 'j' || key === 'l' ? 10 : 5;
        const next = clamp((v?.currentTime ?? current) + (back ? -by : by), 0, duration || 0);
        seekTo(next);
        announce(`${back ? 'Back' : 'Forward'} ${by} seconds, ${spokenTime(next)}`);
        break;
      }
      case 'ArrowUp':
      case 'ArrowDown': {
        const next = clamp((muted ? 0 : volume) + (key === 'ArrowUp' ? 0.05 : -0.05), 0, 1);
        setVol(next);
        if (next === 0 && v) {
          v.muted = true;
          setMuted(true);
        }
        announce(next === 0 ? 'Muted' : `Volume ${Math.round(next * 100)}%`);
        break;
      }
      case 'm': {
        const nowMuted = toggleMute();
        announce(nowMuted ? 'Muted' : 'Unmuted');
        break;
      }
      case 'f':
        toggleFullscreen();
        break;
      case 'c':
        if (!hasCaptions) return;
        announce(captionsOn ? 'Captions off' : 'Captions on');
        toggleCaptions();
        break;
      case 'Home':
        if (t !== root.current) return;
        seekTo(0);
        break;
      case 'End':
        if (t !== root.current) return;
        seekTo(duration);
        break;
      default:
        handled = false;
    }
    if (handled) {
      e.preventDefault();
      poke();
    }
  };

  const seekKeys = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const by = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -10, PageUp: 10 }[e.key as string];
    if (by !== undefined) seekTo((video.current?.currentTime ?? current) + by);
    else if (e.key === 'Home') seekTo(0);
    else if (e.key === 'End') seekTo(duration);
    else return;
    e.preventDefault();
    poke();
  };

  const volumeKeys = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const by = { ArrowLeft: -0.05, ArrowDown: -0.05, ArrowRight: 0.05, ArrowUp: 0.05, PageDown: -0.2, PageUp: 0.2 }[e.key as string];
    const base = muted ? 0 : volume;
    if (by !== undefined) setVol(base + by);
    else if (e.key === 'Home') setVol(0);
    else if (e.key === 'End') setVol(1);
    else return;
    e.preventDefault();
    poke();
  };

  /* ------------------------------------------------------- speed popup */
  const closeSpeed = useCallback((refocus: boolean) => {
    setSpeedOpen(false);
    if (refocus) speedBtn.current?.focus();
  }, []);

  // Focus the current choice when the popup opens (not on every rate change).
  const rateIndex = useRef(0);
  rateIndex.current = Math.max(0, playbackRates.indexOf(rate));
  useEffect(() => {
    if (!speedOpen) return;
    rateRefs.current[rateIndex.current]?.focus();
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (speedPop.current?.contains(t) || speedBtn.current?.contains(t)) return;
      setSpeedOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [speedOpen]);

  const rateKeys = (i: number) => (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const n = playbackRates.length;
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % n;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeSpeed(true);
      return;
    } else if (e.key === 'Tab') {
      setSpeedOpen(false);
      return;
    }
    if (next < 0) return;
    e.preventDefault();
    changeRate(playbackRates[next]);
    announce(`Speed ${rateLabel(playbackRates[next])}`);
    rateRefs.current[next]?.focus();
  };

  /* ------------------------------------------------------- render */
  const shownVolume = muted ? 0 : volume;
  const volumePath = shownVolume === 0 ? ICONS.mute : shownVolume < 0.5 ? ICONS.wave1 : `${ICONS.wave1}${ICONS.wave2}`;
  const fade: React.CSSProperties = {
    opacity: controlsVisible ? 1 : 0,
    transition: hold ? 'none' : 'opacity 160ms steps(4, end)',
    pointerEvents: controlsVisible ? undefined : 'none',
  };

  return (
    <div
      ref={root}
      role="region"
      aria-label={name}
      aria-describedby={helpId}
      tabIndex={0}
      data-vb-video-player=""
      data-state={playing ? 'playing' : 'paused'}
      data-controls={controlsVisible ? 'visible' : 'hidden'}
      className={cn(
        '@container relative w-full select-none overflow-visible border-2 border-[#120c10] bg-[#0a0709] text-base leading-5 text-[#fbf9de] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[#fbf9de]',
        playing && !controlsVisible && 'cursor-none',
        fullscreen && 'border-0',
        className
      )}
      style={style}
      onKeyDown={shortcut}
      onPointerMove={(e) => {
        lastPointer.current = e.pointerType;
        if (e.pointerType === 'mouse') poke();
      }}
      onPointerDown={(e) => {
        lastPointer.current = e.pointerType;
      }}
      onPointerLeave={() => {
        if (playing) {
          clearTimeout(hideTimer.current);
          setActive(false);
        }
      }}
      onFocus={(e) => {
        let fv = false;
        try {
          fv = (e.target as HTMLElement).matches(':focus-visible');
        } catch {
          fv = true;
        }
        if (fv) setKbFocus(true);
      }}
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node | null)) setKbFocus(false);
      }}
      {...rest}
    >
      <p id={helpId} className="sr-only">
        Keyboard: Space or K plays and pauses, Left and Right seek 5 seconds, J and L seek 10 seconds, Up and Down change the volume, M mutes, F
        toggles full screen{hasCaptions ? ', C toggles captions' : ''}.
      </p>
      {region}

      <div
        className={cn('relative overflow-hidden', fullscreen && 'absolute inset-0')}
        style={fullscreen ? undefined : { aspectRatio }}
      >
        <video
          ref={video}
          className="block size-full object-contain [image-rendering:auto]"
          src={sources?.length ? undefined : src}
          loop={loop}
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            setCurrent(v.currentTime);
            onTimeUpdate?.(v.currentTime, v.duration || 0);
          }}
          onProgress={(e) => {
            const v = e.currentTarget;
            const d = v.duration;
            if (!d || !Number.isFinite(d)) return;
            let end = 0;
            for (let i = 0; i < v.buffered.length; i++) {
              if (v.buffered.start(i) <= v.currentTime + 0.5) end = Math.max(end, v.buffered.end(i));
            }
            setBuffered(clamp(end / d, 0, 1));
          }}
          onPlay={() => {
            setPlaying(true);
            setStarted(true);
            setFailed(false);
            poke();
            onPlay?.();
          }}
          onPause={() => {
            setPlaying(false);
            onPause?.();
          }}
          onEnded={() => {
            setPlaying(false);
            onEnded?.();
          }}
          onVolumeChange={(e) => {
            setMuted(e.currentTarget.muted);
            setVolume(e.currentTarget.volume);
          }}
          onRateChange={(e) => setRate(e.currentTarget.playbackRate)}
          onWaiting={() => setWaiting(true)}
          onPlaying={() => setWaiting(false)}
          onCanPlay={() => setWaiting(false)}
          onError={() => {
            setFailed(true);
            setWaiting(false);
          }}
        >
          {sources?.map((s) => <source key={s.src} src={s.src} type={s.type} />)}
          {captions?.slice(0, 1).map((c) => (
            <track key={c.src} ref={trackEl} kind="captions" src={c.src} srcLang={c.srcLang} label={c.label} />
          ))}
        </video>

        {poster && !started && (
          <img
            src={poster}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute inset-0 size-full object-cover"
            style={{ imageRendering: 'pixelated' }}
          />
        )}

        {/* click surface: play / pause; a tap on hidden controls only shows them */}
        <div
          aria-hidden="true"
          data-vb-video-surface=""
          className="absolute inset-0"
          onClick={() => {
            if (lastPointer.current !== 'mouse' && playing && !controlsVisible) {
              poke();
              return;
            }
            togglePlay();
          }}
          onDoubleClick={toggleFullscreen}
        />

        {waiting && playing && !failed && (
          <div
            aria-hidden="true"
            className={cn('pointer-events-none absolute inset-0 flex items-center justify-center text-[#fbf9de]', !compact && 'pb-[84px]')}
          >
            <span className="bg-[#120c10] p-2">
              <OreSpinner cell={4} paused={hold} />
            </span>
          </div>
        )}

        {failed && (
          <div className="absolute inset-x-0 top-0 flex justify-center p-3">
            <p role="alert" className="max-w-[90%] border-2 border-[#120c10] bg-[#2a1d24] px-3 py-2 text-center text-[#fbf9de]">
              This video couldn’t load.
            </p>
          </div>
        )}

        {/* big pixel play button over the poster / paused frame */}
        {!playing && !failed && (
          <div className={cn('pointer-events-none absolute inset-0 flex items-center justify-center', !compact && 'pb-[84px]')}>
            <div
              aria-hidden="true"
              data-vb-video-bigplay=""
              className="mc-button mc-button-colored pointer-events-auto flex h-[60px] w-[76px] items-center justify-center"
              onClick={togglePlay}
            >
              <PixelIcon d={ICONS.play} size={48} />
            </div>
          </div>
        )}

        {/* captions, in the pixel font on a solid strip */}
        {captionsOn && cue && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 z-10 flex justify-center px-3"
            style={{ bottom: compact ? 8 : controlsVisible ? 92 : 12 }}
          >
            <span data-vb-video-cue="" className="max-w-full whitespace-pre-line bg-[#120c10] px-2 py-[2px] text-center text-[#fbf9de]">
              {cue}
            </span>
          </div>
        )}
      </div>

      {/* control strip */}
      <div
        data-vb-video-controls=""
        className={cn('z-20 border-t-2 border-[#120c10] bg-[#2a1d24]', compact ? 'relative' : 'absolute inset-x-0 bottom-0')}
        style={fade}
        onPointerEnter={() => setOverControls(true)}
        onPointerLeave={() => setOverControls(false)}
      >
      {speedOpen && (
        <div
          ref={speedPop}
          id={speedId}
          data-vb-video-speed-menu=""
          className="mc-popup-frame absolute bottom-full right-2 z-30 mb-2 max-w-[calc(100%-16px)]"
          onBlur={(e) => {
            const next = e.relatedTarget as Node | null;
            if (next && !speedPop.current?.contains(next) && next !== speedBtn.current) setSpeedOpen(false);
          }}
        >
          <p className="px-3 pt-2 text-[#dcd1bc]" id={`${speedId}-label`}>
            Playback speed
          </p>
          <div role="radiogroup" aria-labelledby={`${speedId}-label`} className="flex p-2">
            {playbackRates.map((r, i) => (
              <button
                key={r}
                ref={(el) => {
                  rateRefs.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={r === rate}
                tabIndex={r === rate ? 0 : -1}
                className={cn(
                  'mc-button mc-selectable min-w-[52px] px-2 text-base leading-5',
                  i > 0 && '-ml-[2px]',
                  r === rate ? 'mc-button-current' : 'mc-button-general'
                )}
                onClick={() => {
                  changeRate(r);
                  closeSpeed(true);
                }}
                onKeyDown={rateKeys(i)}
              >
                {rateLabel(r)}
              </button>
            ))}
          </div>
        </div>
      )}
        <OreRange
          label="Seek"
          value={current}
          min={0}
          max={duration || 0}
          valueText={`${spokenTime(current)} of ${spokenTime(duration)}`}
          buffered={buffered}
          onChange={(t) => seekTo(t)}
          onKey={seekKeys}
          onScrub={setScrubbing}
          tooltip={(r) => formatTime(r * duration)}
          disabled={!duration}
          className="bg-[#2a1d24]"
        />
        <div className="flex items-center gap-1 px-2 pb-2 @min-[260px]:gap-2">
          <button
            type="button"
            aria-label={playing ? 'Pause' : 'Play'}
            data-vb-video-play=""
            className={cn('mc-button flex h-11 w-11 shrink-0 items-center justify-center', playing ? 'mc-button-general' : 'mc-button-colored')}
            onClick={togglePlay}
          >
            <PixelIcon d={playing ? ICONS.pause : ICONS.play} />
          </button>

          <div className="flex min-w-0 items-center gap-1">
            <button
              type="button"
              aria-label={muted || volume === 0 ? 'Unmute' : 'Mute'}
              className={seamless}
              onClick={() => {
                toggleMute();
                poke();
              }}
            >
              <svg width={24} height={24} viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true" className="block">
                <path d={ICONS.speaker} />
                <path d={volumePath} />
              </svg>
            </button>
            <OreRange
              label="Volume"
              value={shownVolume * 100}
              min={0}
              max={100}
              valueText={shownVolume === 0 ? 'Muted' : `${Math.round(shownVolume * 100)}%`}
              onChange={(v) => setVol(v / 100)}
              onKey={volumeKeys}
              className="hidden w-[104px] shrink-0 px-[14px] @min-[440px]:block"
            />
          </div>

          <span data-vb-video-time="" className="hidden min-w-0 whitespace-nowrap px-1 text-[#fbf9de] @min-[260px]:inline">
            {formatTime(current)}
            <span className="hidden text-[#dcd1bc] @min-[360px]:inline"> / {formatTime(duration)}</span>
          </span>

          <div className="ml-auto flex shrink-0 items-center gap-1">
            {hasCaptions && (
              <button
                type="button"
                aria-label="Captions"
                aria-pressed={captionsOn}
                className={cn(seamless, captionsOn && 'text-[#e1be7b] shadow-[inset_0_-2px_0_#e1be7b]')}
                onClick={() => {
                  toggleCaptions();
                  poke();
                }}
              >
                <PixelIcon d={ICONS.cc} />
              </button>
            )}
            <div className="relative">
              <button
                ref={speedBtn}
                type="button"
                aria-label={`Playback speed ${rateLabel(rate)}`}
                aria-expanded={speedOpen}
                aria-controls={speedOpen ? speedId : undefined}
                data-vb-video-speed=""
                className={cn(seamless, 'min-w-9 px-1', speedOpen && 'bg-[rgb(255_255_255/0.1)]')}
                onClick={() => setSpeedOpen((o) => !o)}
              >
                {rateLabel(rate)}
              </button>
            </div>
            <button type="button" aria-label={fullscreen ? 'Exit full screen' : 'Full screen'} className={seamless} onClick={toggleFullscreen}>
              <PixelIcon d={fullscreen ? ICONS.exitFs : ICONS.enterFs} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VideoPlayer;
