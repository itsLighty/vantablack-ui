// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "speed-warp",
  "name": "Speed Warp",
  "tagline": "High-velocity 3D perspective starfield tunnel with canvas streaks.",
  "description": "A 3D perspective canvas starfield simulation that projects relativistic light streaks toward the viewer, creating an intense hyperspace or warp drive velocity effect.",
  "category": "Motion",
  "badges": [
    "Canvas",
    "Background Effect",
    "3D Perspective"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/speed-warp.json",
  "installPromptHash": "3e61725dab31fb50a858892479c353765ddd7b309245c9c0c3ba16718ee00e9d",
  "features": [
    "Real-time 3D perspective projection with focal length scaling",
    "Dynamic depth-alpha fading and velocity-driven streak lines",
    "Completely transparent canvas background for seamless layering over any dark UI or hero section",
    "Automatic canvas resizing via ResizeObserver to match parent container dimensions"
  ],
  "props": [
    {
      "name": "speed",
      "type": "number",
      "default": "25",
      "description": "Velocity multiplier of stars moving toward the camera"
    },
    {
      "name": "starCount",
      "type": "number",
      "default": "600",
      "description": "Total number of 3D stars rendered in the volume"
    },
    {
      "name": "className",
      "type": "string",
      "default": "undefined",
      "description": "Optional custom CSS class name for styling"
    },
    {
      "name": "children",
      "type": "React.ReactNode",
      "description": "Optional overlay content rendered above the starfield"
    }
  ],
  "accessibility": [
    "Canvas is marked aria-hidden=\"true\" to prevent screen reader interference",
    "Responsive viewport tracking via ResizeObserver without blocking the main UI thread",
    "Transparent canvas overlay preserves keyboard access and focus management for interactive children"
  ],
  "createdAt": "2026-09-16",
  "usageCode": "<div className=\"relative h-[480px] w-full overflow-hidden rounded-none bg-mc-950 border-2 border-border\">\n  <SpeedWarp speed={30} starCount={700} />\n  <div className=\"relative z-10 flex h-full items-center justify-center\">\n    <h2 className=\"text-3xl font-bold tracking-tight text-mc-50\">Engage Warp Drive</h2>\n  </div>\n</div>",
  "dependencies": [],
  "files": [
    {
      "path": "src/components/ui/SpeedWarp.tsx",
      "type": "registry:ui",
      "target": "components/ui/speed-warp.tsx"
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
