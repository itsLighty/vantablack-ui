import type { VantablackComponentMeta } from '../../types/component';

const meta: VantablackComponentMeta = {
  title: 'Intro Loader',
  description: 'An Apple-inspired multilingual welcome splash and intro loader that rapidly cycles Latin-script greetings (Minecraft fonts) with stepped slide transitions, an Ore loading bar, and accessible skip controls.',
  category: 'Overlays',
  tagline: 'Apple-style multilingual greeting welcome splash',
  badges: ['Apple Welcome', 'Multilingual', 'Splash Screen', 'Ore Loading Bar', 'Accessible'],
  createdAt: '2026-08-28',
  features: [
    'Rapid multilingual greeting cycling inspired by Apple OS welcome splash',
    'Short slide + fade entry transitions on the inner content; the stage never blanks',
    'Ore loading bar (2-unit white frame and fill) tracking sequence completion',
    'Keyboard and tactile skip mechanism (ESC key or dedicated discrete button)',
    'Full accessibility support with aria-live announcements and reduced-motion fallbacks',
    'Full-screen overlay that leaves when done, or an inline stage that ends on a visible Welcome card with Replay',
  ],
  props: [
    { name: 'greetings', type: '(string | GreetingItem)[]', default: "['Hello', 'Hola', 'Bonjour', ...]", description: 'Greeting strings or { text, lang } objects to cycle through (Latin script: the Minecraft fonts have no CJK/Devanagari glyphs)' },
    { name: 'fullScreen', type: 'boolean', default: 'true', description: 'Whether to render as a fixed full-screen overlay or inline container' },
    { name: 'intervalMs', type: 'number', default: '240', description: 'Milliseconds per greeting cycle' },
    { name: 'showProgress', type: 'boolean', default: 'true', description: 'Whether to display the Ore loading bar' },
    { name: 'showLangBadge', type: 'boolean', default: 'true', description: 'Whether to display country language badges' },
    { name: 'allowSkip', type: 'boolean', default: 'true', description: 'Whether to enable ESC key and Skip button dismissals' },
    { name: 'speedMultiplier', type: 'number', default: '1', description: 'Speed multiplier for the animation sequence' },
    { name: 'onComplete', type: '() => void', default: 'undefined', description: 'Callback fired when welcome sequence completes' },
  ],
  accessibility: [
    'Screen reader live region (aria-live="polite" and aria-atomic="true") for real-time announcements',
    'Full keyboard dismissibility with Escape key listener',
    'Complete prefers-reduced-motion fallback jumping directly to finish',
    'Dialog role with aria-label="Welcome intro screen" and clean tree unmounting upon finish',
  ],
  usageCode: `import { IntroLoader } from "@/components/ui/intro-loader";
import { useState } from "react";

export function Demo() {
  const [loading, setLoading] = useState(true);

  if (loading) {
    return (
      <IntroLoader
        allowSkip={true}
        showProgress={true}
        onComplete={() => setLoading(false)}
      />
    );
  }

  return (
    <main className="min-h-screen bg-mc-950 text-mc-50 p-8">
      <h1>Welcome to the Application</h1>
    </main>
  );
}`,
};

export default meta;
