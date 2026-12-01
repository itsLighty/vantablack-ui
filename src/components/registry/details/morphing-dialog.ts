// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "morphing-dialog",
  "name": "Morphing Dialog",
  "tagline": "Seamless shared layoutId card to modal transition",
  "description": "An expandable card trigger that fluidly morphs into a centered dialog without jarring popup animations.",
  "category": "Overlays",
  "badges": [
    "Shared Layout",
    "Spring Physics",
    "Zero Layout Shift"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/morphing-dialog.json",
  "installPromptHash": "813532e42c5bf2eb846097f541a21da2b489b3325fe413d8b582a9b4a1b4fa27",
  "features": [
    "Framer Motion layoutId continuous surface expansion",
    "Esc key dismissal and backdrop click support",
    "Body scroll lock handling during active state"
  ],
  "props": [
    {
      "name": "title",
      "type": "string",
      "default": "Required",
      "description": "Dialog header title"
    },
    {
      "name": "subtitle",
      "type": "string",
      "default": "undefined",
      "description": "Secondary header description"
    },
    {
      "name": "trigger",
      "type": "(open: () => void) => ReactNode",
      "default": "Required",
      "description": "Render trigger button or card"
    },
    {
      "name": "actions",
      "type": "(close: () => void) => ReactNode",
      "default": "undefined",
      "description": "Footer buttons, docked in an Ore action strip"
    }
  ],
  "accessibility": [
    "Traps focus and sets aria-modal=\"true\"",
    "Closes on Escape key press with focus restoration"
  ],
  "createdAt": "2026-08-14",
  "usageCode": "import { MorphingDialog } from \"@/components/ui/morphing-dialog\";\n\nexport function Demo() {\n  return (\n    <MorphingDialog\n      title=\"API Key Configuration\"\n      subtitle=\"Manage fine-grained token permissions\"\n      trigger={(open) => (\n        <button onClick={open} className=\"mc-button mc-button-general px-4 py-2 text-sm\">\n          Configure Keys\n        </button>\n      )}\n    >\n      <p className=\"text-sm text-mc-300\">Set read/write boundaries for automation tasks.</p>\n    </MorphingDialog>\n  );\n}",
  "dependencies": [
    "framer-motion"
  ],
  "files": [
    {
      "path": "src/components/ui/MorphingDialog.tsx",
      "type": "registry:ui",
      "target": "components/ui/morphing-dialog.tsx"
    },
    {
      "path": "src/lib/utils.ts",
      "type": "registry:lib",
      "target": "lib/utils.ts"
    },
    {
      "path": "src/lib/motion-tokens.ts",
      "type": "registry:lib",
      "target": "lib/motion-tokens.ts"
    }
  ]
};

export default component;
