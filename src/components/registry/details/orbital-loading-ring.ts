// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "orbital-loading-ring",
  "name": "Orbital Loading Ring",
  "tagline": "Layered orbital processing indicator",
  "description": "A lightweight loading indicator with layered rings and orbiting particles that communicate active processing.",
  "category": "Feedback",
  "badges": [
    "CSS Motion",
    "Accessible",
    "Lightweight"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/orbital-loading-ring.json",
  "installPromptHash": "deaea87ad694374a8d3038bb16db939715e8ab9fc9553d3bca79984bd23e840c",
  "features": [
    "Two coordinated orbital rhythms with a subtle center pulse, drawn as Ore spinner arcs stepping cell by cell on the 2px grid",
    "Size, speed, and density variants",
    "No external runtime beyond React"
  ],
  "props": [
    {
      "name": "size",
      "type": "number",
      "default": "72",
      "description": "Rendered width and height in pixels"
    },
    {
      "name": "speed",
      "type": "number",
      "default": "1",
      "description": "Multiplier for orbital animation speed"
    },
    {
      "name": "variant",
      "type": "'default' | 'dense' | 'minimal'",
      "default": "'default'",
      "description": "Particle density around the secondary orbit"
    },
    {
      "name": "label",
      "type": "string",
      "default": "'Loading'",
      "description": "Accessible status label"
    }
  ],
  "accessibility": [
    "Uses role=\"status\" with a screen-reader label",
    "Reduced motion freezes the orbital movement while preserving the loading affordance"
  ],
  "createdAt": "2026-08-28",
  "usageCode": "import { OrbitalLoadingRing } from \"@/components/ui/orbital-loading-ring\";\n\nexport function Demo() {\n  return <OrbitalLoadingRing size={84} variant=\"dense\" label=\"Syncing registry\" />;\n}",
  "dependencies": [
    "framer-motion"
  ],
  "files": [
    {
      "path": "src/components/ui/OrbitalLoadingRing.tsx",
      "type": "registry:ui",
      "target": "components/ui/orbital-loading-ring.tsx"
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
