// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "meteors",
  "name": "Meteors",
  "tagline": "Luminous diagonal meteor trails streaming across cards and hero containers",
  "description": "A lightweight, highly aesthetic animated meteor shower effect that streams diagonal glowing celestial light beams across cards, badges, hero containers, and call-to-action sections.",
  "category": "Motion",
  "badges": [
    "CSS Animation",
    "Meteors",
    "Card Effect",
    "New"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/meteors.json",
  "installPromptHash": "6c30676f4a677d12fc89d0e3b1fd0ddde8b663116f5dadd3af97702d5a1a9f30",
  "features": [
    "Super lightweight pure CSS keyframe hardware-accelerated animations",
    "Configurable trajectory angle (default 215° diagonal down-left)",
    "Customizable head color, tail gradient, tail length, and speed",
    "Randomized distribution and staggered delays preventing rhythmic clustering",
    "Drop-in compatible with cards, hero banners, and button containers",
    "Full prefers-reduced-motion support disabling animations automatically"
  ],
  "props": [
    {
      "name": "number",
      "type": "number",
      "default": "20",
      "description": "Total number of animated meteor streaks to generate"
    },
    {
      "name": "color",
      "type": "string",
      "default": "'#dcd1bc'",
      "description": "Luminous head color and halo glow tint"
    },
    {
      "name": "trailColor",
      "type": "string",
      "default": "'#aba092'",
      "description": "Base color of the gradient fading tail"
    },
    {
      "name": "tailLength",
      "type": "number",
      "default": "60",
      "description": "Length in pixels of each meteor streak tail"
    },
    {
      "name": "angle",
      "type": "number",
      "default": "215",
      "description": "Flight trajectory angle in degrees (215° is down-left)"
    },
    {
      "name": "minDelay",
      "type": "number",
      "default": "0.2",
      "description": "Minimum animation delay in seconds"
    },
    {
      "name": "maxDelay",
      "type": "number",
      "default": "1.2",
      "description": "Maximum animation delay in seconds"
    },
    {
      "name": "minDuration",
      "type": "number",
      "default": "2",
      "description": "Minimum animation duration in seconds"
    },
    {
      "name": "maxDuration",
      "type": "number",
      "default": "8",
      "description": "Maximum animation duration in seconds"
    },
    {
      "name": "paused",
      "type": "boolean",
      "default": "false",
      "description": "Freezes the shower on its current frame and stops its animation loop; set it from a visible Pause/Resume control (WCAG 2.2.2)"
    },
    {
      "name": "className",
      "type": "string",
      "description": "Additional CSS classes for container positioning"
    },
    {
      "name": "children",
      "type": "ReactNode",
      "description": "Optional content rendered above or inside the meteor container"
    }
  ],
  "accessibility": [
    "Meteor container is marked with aria-hidden=\"true\" and pointer-events-none",
    "prefers-reduced-motion automatically hides and freezes meteor animations (followed live while mounted)",
    "The paused prop stops the animation loop; pair it with a keyboard-reachable Pause/Resume button, as in the demo, so the motion can be stopped"
  ],
  "createdAt": "2026-09-20",
  "usageCode": "import { Meteors } from \"@/components/ui/meteors\";\n\nexport function MeteorCardDemo() {\n  return (\n    <div className=\"relative w-full max-w-sm rounded-none overflow-hidden bg-mc-750 border-2 border-mc-600 p-8\">\n      <Meteors number={25} color=\"#e1be7b\" trailColor=\"#e1be7b\" />\n      <div className=\"relative z-10\">\n        <span className=\"text-xs font-mono uppercase text-mc-gold\">Card Meteors</span>\n        <h3 className=\"text-xl font-bold text-mc-50 mt-2\">Space Exploration</h3>\n        <p className=\"text-sm text-mc-300 mt-2\">\n          Streams of glowing meteors darting across dark surfaces with gradient tails.\n        </p>\n      </div>\n    </div>\n  );\n}",
  "dependencies": [],
  "files": [
    {
      "path": "src/components/ui/Meteors.tsx",
      "type": "registry:ui",
      "target": "components/ui/meteors.tsx"
    },
    {
      "path": "src/lib/utils.ts",
      "type": "registry:lib",
      "target": "lib/utils.ts"
    },
    {
      "path": "src/lib/motion-hold.ts",
      "type": "registry:lib",
      "target": "lib/motion-hold.ts"
    }
  ]
};

export default component;
