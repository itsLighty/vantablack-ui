import type { VantablackComponentMeta } from '../../types/component';

const meta: VantablackComponentMeta = {
  title: 'Video Player',
  description:
    'An Ore-styled HTML5 video player with pixel controls: a gold play button, an Ore slider seek bar with buffered range and time tooltip, volume, a playback speed popup, captions in the pixel font and fullscreen.',
  category: 'Feedback',
  tagline: 'HTML5 video with Minecraft Ore controls',
  badges: ['Ore UI', 'Media', 'Accessible', 'Tailwind'],
  createdAt: '2026-12-01',
  features: [
    'Gold Ore play button (plum while playing) and a big pixel play button over the pixelated poster',
    'Ore slider seek bar: gold fill, plum empty, lighter buffered segment and a hover time tooltip',
    'Volume with mute, a playback speed popup (0.5× to 2×) of Ore selectable buttons, and fullscreen',
    'WebVTT captions drawn in the pixel font on a solid strip, toggled with the CC button',
    'Controls auto-hide during playback and return on pointer movement or keyboard focus',
    'Shortcuts: Space/K play, Left/Right 5s, J/L 10s, Up/Down volume, M mute, F fullscreen, C captions',
  ],
  props: [
    { name: 'src', type: 'string', default: 'undefined', description: 'Video URL (or use sources)' },
    { name: 'sources', type: '{ src: string; type?: string }[]', default: 'undefined', description: 'Several encodings, best first' },
    { name: 'poster', type: 'string', default: 'undefined', description: 'Poster image, drawn pixelated until playback starts' },
    { name: 'title', type: 'string', default: 'undefined', description: "Video title, used in the player's accessible name" },
    { name: 'captions', type: '{ src: string; srcLang: string; label: string }[]', default: 'undefined', description: 'WebVTT caption tracks (the CC button toggles the first)' },
    { name: 'defaultCaptions', type: 'boolean', default: 'false', description: 'Show captions from the start' },
    { name: 'autoPlay', type: 'boolean', default: 'false', description: 'Play on mount (never with reduced motion or Pause animations on)' },
    { name: 'loop', type: 'boolean', default: 'false', description: 'Loop playback' },
    { name: 'muted', type: 'boolean', default: 'false', description: 'Start muted' },
    { name: 'defaultVolume', type: 'number', default: '0.8', description: 'Starting volume, 0–1' },
    { name: 'playbackRates', type: 'number[]', default: '[0.5, 1, 1.5, 2]', description: 'Speed choices' },
    { name: 'autoHideDelay', type: 'number', default: '2500', description: 'Ms of stillness before the controls hide while playing' },
    { name: 'aspectRatio', type: 'string', default: "'16 / 9'", description: 'CSS aspect ratio of the frame' },
    { name: 'paused', type: 'boolean', default: 'false', description: 'Hold control fades and the loading spinner still' },
    { name: 'onPlay / onPause / onEnded', type: '() => void', default: 'undefined', description: 'Playback callbacks' },
    { name: 'onTimeUpdate', type: '(currentTime: number, duration: number) => void', default: 'undefined', description: 'Fires as playback advances' },
  ],
  accessibility: [
    'The player is a named, focusable region; its keyboard shortcuts are described to screen readers',
    'Every control is a named button; seek and volume are role="slider" with spoken aria-valuetext ("12 seconds of 5 minutes", "80%")',
    'Shortcut results (seek, volume, mute, speed, captions) are announced in a polite live region',
    'The speed popup is a radio group with arrow keys; Escape returns focus to its trigger',
    'Ivory focus rings on every control; no autoplay under reduced motion or the Pause animations setting',
  ],
  usageCode: `import { VideoPlayer } from "@/components/ui/video-player";

export function Trailer() {
  return (
    <VideoPlayer
      title="Flower time-lapse"
      sources={[
        { src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm", type: "video/webm" },
        { src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", type: "video/mp4" },
      ]}
      poster="/media/flower-poster.webp"
      captions={[{ src: "/media/flower.en.vtt", srcLang: "en", label: "English" }]}
    />
  );
}`,
};

export default meta;
