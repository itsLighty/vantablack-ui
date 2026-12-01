// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "badge",
  "name": "Badge",
  "tagline": "Rolling number animation & live status pulse",
  "description": "An animated status badge where numbers and strings roll on value change, with live status pulse dot, removable chip actions, and rich tone variants.",
  "category": "Feedback",
  "badges": [
    "Roll Animation",
    "Status Dot",
    "Removable Chip",
    "Light & Dark"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/badge.json",
  "installPromptHash": "a3a786f6d53c4e7061f603792422554857e9479e8c5ee65d2aef0bd6b13b6c2a",
  "features": [
    "Numbers and text roll up with spring physics when updated",
    "Optional live status dot with pulsing radar ping effect",
    "Interactive removable chip support with animated onRemove trigger",
    "3 styles (soft, solid, outline) × 4 tones (neutral, success, warning, danger)",
    "Motion-ready component accepting initial, animate, and layout animations directly"
  ],
  "props": [
    {
      "name": "variant",
      "type": "'soft' | 'solid' | 'outline'",
      "default": "'soft'",
      "description": "Visual style of the badge"
    },
    {
      "name": "tone",
      "type": "'neutral' | 'success' | 'warning' | 'danger'",
      "default": "'neutral'",
      "description": "Color tone of the badge"
    },
    {
      "name": "dot",
      "type": "boolean",
      "default": "false",
      "description": "Displays a leading status indicator dot"
    },
    {
      "name": "pulse",
      "type": "boolean",
      "default": "false",
      "description": "Adds a soft animated pulse ring to the status dot"
    },
    {
      "name": "onRemove",
      "type": "() => void",
      "default": "undefined",
      "description": "Callback enabling dismissible chip mode with an × icon"
    },
    {
      "name": "children",
      "type": "React.ReactNode",
      "default": "undefined",
      "description": "Badge contents (strings & numbers auto-roll on change)"
    }
  ],
  "accessibility": [
    "Removable chips provide aria-label=\"Remove\" and focus visible rings",
    "Pulse animations respect motion-reduce preferences",
    "High-contrast tone combinations tested in both light and dark modes"
  ],
  "createdAt": "2026-10-11",
  "usageCode": "import { Badge } from \"@/components/ui/badge\";\n\n<Badge>Draft</Badge>\n<Badge tone=\"success\" dot pulse>Live</Badge>\n<Badge variant=\"solid\" tone=\"danger\">{unreadCount}</Badge>\n<Badge variant=\"outline\" tone=\"warning\" onRemove={() => removeTag()}>Tag</Badge>",
  "dependencies": [
    "framer-motion"
  ],
  "files": [
    {
      "path": "src/components/ui/badge.tsx",
      "type": "registry:ui",
      "target": "components/ui/badge.tsx"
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
