import React from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';

const { VideoPlayer } = DEMO_COMPONENTS;

// MDN's CC0 sample clip ("flower", public domain). Poster and captions ship in /public/media.
const SOURCES = [
  { src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm', type: 'video/webm' },
  { src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', type: 'video/mp4' },
];

export const VideoPlayerShowcase: React.FC = () => (
  <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4 px-4 py-8">
    <VideoPlayer
      title="Flower time-lapse"
      sources={SOURCES}
      poster="/media/flower-poster.webp"
      captions={[{ src: '/media/flower.en.vtt', srcLang: 'en', label: 'English' }]}
      loop
    />
    <p className="text-base leading-5 text-[#dcd1bc]">
      Focus the player and use Space or K to play, ←/→ and J/L to seek, ↑/↓ for volume, M to mute, F for full screen and C for captions.
    </p>
    <p className="text-base leading-5 text-[#aba092]">Sample clip: “flower” from MDN, CC0 public domain.</p>
  </div>
);

export default VideoPlayerShowcase;
