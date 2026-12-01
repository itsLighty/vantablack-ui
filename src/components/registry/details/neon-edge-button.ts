// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "neon-edge-button",
  "name": "Neon Edge Button",
  "tagline": "Plain Ore construction button",
  "description": "A plain Ore UI button (dark face, 1-unit outline, bevel and extrusion) with a 16px icon slot; the white ring outside the outline is kept for keyboard focus.",
  "category": "Buttons",
  "badges": [
    "Button",
    "Ore UI",
    "Accessible"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/neon-edge-button.json",
  "installPromptHash": "6a330dee0aa7e81724029efc18ff9b10f3d532521beab790c2dc5bb99f53fc73",
  "features": [
    "Ore default button: #120c10 outline, light bevel, stroke and 2-unit extrusion",
    "Face sinks into the extrusion on press; hover darkens the face",
    "No edge light or glow: the outer white ring only appears for keyboard focus"
  ],
  "props": [
    {
      "name": "children",
      "type": "ReactNode",
      "default": "'Deploy preview'",
      "description": "Button content"
    },
    {
      "name": "speed",
      "type": "number",
      "default": "1",
      "description": "Kept for API compatibility (no effect in the Ore edition)"
    },
    {
      "name": "glow",
      "type": "boolean",
      "default": "true",
      "description": "Kept for API compatibility (no effect in the Ore edition)"
    }
  ],
  "accessibility": [
    "Uses a semantic button and focus-visible ring",
    "No continuous motion, so nothing to reduce"
  ],
  "createdAt": "2026-08-28",
  "usageCode": "import { NeonEdgeButton } from \"@/components/ui/neon-edge-button\";\n\nexport function Demo() {\n  return <NeonEdgeButton>Deploy preview</NeonEdgeButton>;\n}",
  "dependencies": [
    "lucide-react"
  ],
  "files": [
    {
      "path": "src/components/ui/NeonEdgeButton.tsx",
      "type": "registry:ui",
      "target": "components/ui/neon-edge-button.tsx"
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
  ],
  "featured": true
};

export default component;
