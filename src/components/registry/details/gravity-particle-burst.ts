// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "gravity-particle-burst",
  "name": "Gravity Particle Burst",
  "tagline": "Pointer-driven gravity particle feedback",
  "description": "A pointer-triggered canvas particle burst with velocity, gravity, friction, and short-lived physical follow-through.",
  "category": "Motion",
  "badges": [
    "Canvas",
    "Pointer Physics",
    "Reduced Motion"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/gravity-particle-burst.json",
  "installPromptHash": "edd86c18d0a13b70cfab747394e6f350a9d07715a7a67ff6b262190aef16a749",
  "features": [
    "Particles inherit a shared origin from the pointer location",
    "Canvas rendering keeps the effect performant without many DOM nodes",
    "Gravity and friction make particles arc and settle naturally"
  ],
  "props": [
    {
      "name": "label",
      "type": "string",
      "default": "'Create particle burst'",
      "description": "Default button label and accessible text"
    },
    {
      "name": "particleCount",
      "type": "number",
      "default": "34",
      "description": "Number of canvas particles emitted per burst"
    },
    {
      "name": "children",
      "type": "ReactNode",
      "default": "undefined",
      "description": "Custom button content"
    }
  ],
  "accessibility": [
    "The canvas overlay is aria-hidden and does not intercept pointer input",
    "Reduced motion disables the particle burst while keeping the button usable"
  ],
  "createdAt": "2026-08-28",
  "usageCode": "import { GravityParticleBurst } from \"@/components/ui/gravity-particle-burst\";\n\nexport function Demo() {\n  return <GravityParticleBurst>Commit release</GravityParticleBurst>;\n}",
  "dependencies": [
    "lucide-react"
  ],
  "files": [
    {
      "path": "src/components/ui/GravityParticleBurst.tsx",
      "type": "registry:ui",
      "target": "components/ui/gravity-particle-burst.tsx"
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
