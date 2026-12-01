// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "loader",
  "name": "Loader",
  "tagline": "Calm, continuous feedback states with zero visual stress",
  "description": "A minimal, purpose-driven loading indicator with 4 calm, non-anxious motion variants.",
  "category": "Feedback",
  "badges": [
    "CSS & SVG",
    "Calm Motion",
    "Zero Deps",
    "Accessible"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/loader.json",
  "installPromptHash": "8ad0b1140324a18a0817dbc96b8bc356baa39edede40e4d5501264bb03aff18d",
  "features": [
    "4 Ore pixel variants: the 7×7 Ore spinner (4-cell arc, 16 frames), stepped dots, the framed Ore loading bar sweep, and stepping square rings",
    "Configurable dimensions and stroke colors with seamless dark mode support",
    "Accessible role=\"status\" and aria-busy telemetry without screen reader interruption",
    "Automatic reduced-motion adaptation for sensitive viewers"
  ],
  "props": [
    {
      "name": "size",
      "type": "number",
      "default": "32",
      "description": "Scale in pixels; the spinner snaps to 28px (default), 42px or 56px"
    },
    {
      "name": "variant",
      "type": "'arc' | 'dots' | 'line' | 'rings'",
      "default": "'arc'",
      "description": "Visual animation mode"
    },
    {
      "name": "label",
      "type": "string",
      "default": "'Loading...'",
      "description": "Accessible screen reader text label"
    },
    {
      "name": "reduceMotion",
      "type": "boolean",
      "default": "false",
      "description": "Holds a single still frame instead of animating"
    },
    {
      "name": "color",
      "type": "string",
      "default": "'currentColor'",
      "description": "CSS color string for indicator strokes"
    },
    {
      "name": "className",
      "type": "string",
      "default": "undefined",
      "description": "Additional CSS class names"
    }
  ],
  "accessibility": [
    "Includes role=\"status\" and aria-busy=\"true\" on container",
    "Screen reader-only label announcement prevents repetitive speech spam",
    "Full prefers-reduced-motion compatibility with gentle opacity pulsing"
  ],
  "createdAt": "2026-08-24",
  "usageCode": "import { Loader } from \"@/components/ui/loader\";\n\nexport function Demo() {\n  return (\n    <div className=\"mc-popup flex items-center gap-6 p-5\">\n      <Loader variant=\"arc\" size={28} />\n      <Loader variant=\"dots\" size={28} />\n      <Loader variant=\"line\" size={28} />\n      <Loader variant=\"rings\" size={28} />\n    </div>\n  );\n}",
  "dependencies": [
    "framer-motion"
  ],
  "files": [
    {
      "path": "src/components/ui/Loader.tsx",
      "type": "registry:ui",
      "target": "components/ui/loader.tsx"
    },
    {
      "path": "src/lib/utils.ts",
      "type": "registry:lib",
      "target": "lib/utils.ts"
    },
    {
      "path": "src/lib/mc.tsx",
      "type": "registry:lib",
      "target": "lib/mc.tsx"
    },
    {
      "path": "src/lib/motion-hold.ts",
      "type": "registry:lib",
      "target": "lib/motion-hold.ts"
    }
  ]
};

export default component;
