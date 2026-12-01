// AUTO-GENERATED — DO NOT EDIT MANUALLY.
// Run "npm run component:sync" to regenerate this file.

import type { VantablackComponentEntry } from '../../../types/component';

const component: VantablackComponentEntry = {
  "id": "liquid-ripple-button",
  "name": "Liquid Ripple Button",
  "tagline": "Pointer-origin liquid press feedback",
  "description": "A tactile button whose pointer-origin ripple and subtle wave layer make press feedback feel fluid.",
  "category": "Buttons",
  "badges": [
    "Button",
    "Pointer Feedback",
    "Reduced Motion"
  ],
  "cliCommand": "npx shadcn add https://ui.vantablack4.com/r/liquid-ripple-button.json",
  "installPromptHash": "ea65d6bef31769fc5da0d1328344991c8896fd8d3f99afef366ce65b121a40e7",
  "features": [
    "Ripple originates from the actual press point",
    "Stepped pixel water (2px steps) in an inset strip along the bottom of the Ore face, clear of the frame",
    "Secondary = grey water on the dark Ore face; primary = Ore green water (the one accent)"
  ],
  "props": [
    {
      "name": "children",
      "type": "ReactNode",
      "default": "'Run interaction'",
      "description": "Button content"
    },
    {
      "name": "variant",
      "type": "'primary' | 'secondary'",
      "default": "'primary'",
      "description": "Visual style variant"
    }
  ],
  "accessibility": [
    "Uses a semantic button and preserves native keyboard activation",
    "Reduced motion removes ripple and wave animation while retaining press state"
  ],
  "createdAt": "2026-08-28",
  "usageCode": "import { LiquidRippleButton } from \"@/components/ui/liquid-ripple-button\";\n\nexport function Demo() {\n  return <LiquidRippleButton variant=\"secondary\">Generate preview</LiquidRippleButton>;\n}",
  "dependencies": [
    "framer-motion",
    "lucide-react"
  ],
  "files": [
    {
      "path": "src/components/ui/LiquidRippleButton.tsx",
      "type": "registry:ui",
      "target": "components/ui/liquid-ripple-button.tsx"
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
