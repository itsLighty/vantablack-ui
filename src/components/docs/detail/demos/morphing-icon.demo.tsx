import React, { useState } from 'react';
import { Bookmark, BookmarkCheck, Volume2, VolumeX, Sun, Moon, Play, Pause, Lock, Unlock } from 'lucide-react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { MorphingIcon } = DEMO_COMPONENTS;

export const MorphingIconShowcase: React.FC = () => {
  const [activeBookmark, setActiveBookmark] = useState(false);
  const [activeAudio, setActiveAudio] = useState(false);
  const [activeTheme, setActiveTheme] = useState(false);
  const [activeMedia, setActiveMedia] = useState(false);
  const [activeLock, setActiveLock] = useState(false);
  const [isCtaActive, setIsCtaActive] = useState(false);

  return (
    <div className="py-12 px-4 flex flex-col items-center justify-center gap-6 w-full max-w-md mx-auto select-none">
      {/* Primary Interactive Action Button */}
      <button
        type="button"
        onClick={() => setIsCtaActive((prev) => !prev)}
        className="mc-button mc-button-colored flex h-[52px] w-[300px] max-w-full items-center justify-center gap-[8px] px-[10px] text-base leading-[20px] text-mc-50 whitespace-nowrap"
      >
        <MorphingIcon
          active={isCtaActive}
          from={<Bookmark className="size-6 text-mc-50" />}
          to={<BookmarkCheck className="size-6" />}
          size={24}
        />
        <span>{isCtaActive ? 'Saved to Collection' : 'Save to Collection'}</span>
      </button>

      {/* Minimal Floating Action Strip */}
      <div role="toolbar" aria-label="Quick actions" className="mc-popup-frame flex items-center gap-[8px] p-[8px]">
        {/* Bookmark */}
        <button
          type="button"
          onClick={() => setActiveBookmark((prev) => !prev)}
          aria-pressed={activeBookmark}
          className="mc-button flex size-[52px] items-center justify-center text-mc-50"
          title={activeBookmark ? 'Saved' : 'Bookmark'}
          aria-label="Toggle Bookmark"
        >
          <MorphingIcon
            active={activeBookmark}
            from={<Bookmark className="size-6" />}
            to={<BookmarkCheck className="size-6" />}
            size={24}
          />
        </button>

        {/* Audio */}
        <button
          type="button"
          onClick={() => setActiveAudio((prev) => !prev)}
          aria-pressed={activeAudio}
          className="mc-button flex size-[52px] items-center justify-center text-mc-50"
          title={activeAudio ? 'Muted' : 'Sound On'}
          aria-label="Toggle Audio"
        >
          <MorphingIcon
            active={activeAudio}
            from={<Volume2 className="size-6" />}
            to={<VolumeX className="size-6" />}
            size={24}
          />
        </button>

        {/* Theme */}
        <button
          type="button"
          onClick={() => setActiveTheme((prev) => !prev)}
          aria-pressed={activeTheme}
          className="mc-button flex size-[52px] items-center justify-center text-mc-50"
          title={activeTheme ? 'Dark Mode' : 'Light Mode'}
          aria-label="Toggle Theme"
        >
          <MorphingIcon
            active={activeTheme}
            from={<Sun className="size-6" />}
            to={<Moon className="size-6" />}
            size={24}
          />
        </button>

        {/* Media */}
        <button
          type="button"
          onClick={() => setActiveMedia((prev) => !prev)}
          aria-pressed={activeMedia}
          className="mc-button flex size-[52px] items-center justify-center text-mc-50"
          title={activeMedia ? 'Playing' : 'Paused'}
          aria-label="Toggle Playback"
        >
          <MorphingIcon
            active={activeMedia}
            from={<Play className="size-6" />}
            to={<Pause className="size-6" />}
            size={24}
          />
        </button>

        {/* Lock */}
        <button
          type="button"
          onClick={() => setActiveLock((prev) => !prev)}
          aria-pressed={activeLock}
          className="mc-button flex size-[52px] items-center justify-center text-mc-50"
          title={activeLock ? 'Unlocked' : 'Locked'}
          aria-label="Toggle Lock"
        >
          <MorphingIcon
            active={activeLock}
            from={<Lock className="size-6" />}
            to={<Unlock className="size-6" />}
            size={24}
          />
        </button>
      </div>

      {/* Minimal Status Hint */}
      <span className="px-4 text-center text-base text-mc-300">
        Click any action to morph its icon
      </span>
    </div>
  );
};

export default MorphingIconShowcase;
