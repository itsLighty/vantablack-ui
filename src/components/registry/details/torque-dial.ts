// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "torque-dial",
  "name": "Torque Dial",
  "tagline": "Rotational control knob with physical spin momentum",
  "description": "A rotational control dial with realistic physical angular momentum, velocity tracking, and exponential friction deceleration.",
  "category": "Motion",
  "badges": [
    "Framer Motion",
    "Physics Simulation",
    "Precision Control",
    "Forms"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/torque-dial.json",
  "installPromptHash": "fedbbacfe189f19f6ac6c6fa26b2db352fe30c459081419bd6145c6e0a2b99c2",
  "features": [
    "Natural angular momentum release with exponential friction deceleration decay",
    "Supports drag rotation, mouse wheel fine-tuning, keyboard arrow adjustments, and double-click centering",
    "Dynamic SVG radial progress ring with continuous value telemetry",
    "Full accessibility with role=\"slider\", aria-valuenow, and keyboard stepping"
  ],
  "props": [
    {
      "name": "value",
      "type": "number",
      "description": "Current numeric value"
    },
    {
      "name": "min",
      "type": "number",
      "default": "0",
      "description": "Minimum dial threshold"
    },
    {
      "name": "max",
      "type": "number",
      "default": "100",
      "description": "Maximum dial threshold"
    },
    {
      "name": "step",
      "type": "number",
      "default": "1",
      "description": "Step resolution increment"
    },
    {
      "name": "onChange",
      "type": "(val: number) => void",
      "description": "Callback fired on rotation value updates"
    },
    {
      "name": "momentum",
      "type": "boolean",
      "default": "true",
      "description": "Enables velocity-based inertial spin after drag release"
    },
    {
      "name": "size",
      "type": "number",
      "default": "120",
      "description": "Diameter in pixels"
    },
    {
      "name": "unit",
      "type": "string",
      "default": "''",
      "description": "Optional unit suffix (e.g. \"%\", \"dB\", \"°\")"
    }
  ],
  "accessibility": [
    "Semantic role=\"slider\" with aria-valuemin, aria-valuemax, and aria-valuenow",
    "Arrow keys, Home, and End support for fine keyboard tuning",
    "Visible focus outline around knob bounding perimeter"
  ],
  "createdAt": "2026-08-24",
  "usageCode": "import { useState } from \"react\";\nimport { TorqueDial } from \"@/components/ui/torque-dial\";\n\nexport function Demo() {\n  const [gain, setGain] = useState(48);\n\n  return (\n    <div className=\"p-8 flex items-center justify-center bg-mc-950 rounded-none border-2 border-mc-800\">\n      <TorqueDial\n        value={gain}\n        onChange={setGain}\n        min={0}\n        max={100}\n        unit=\"%\"\n        label=\"Gain Level\"\n      />\n    </div>\n  );\n}",
  "dependencies": [
    "framer-motion"
  ],
  "files": [
    {
      "path": "src/components/ui/TorqueDial.tsx",
      "type": "registry:ui",
      "target": "components/ui/torque-dial.tsx"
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
