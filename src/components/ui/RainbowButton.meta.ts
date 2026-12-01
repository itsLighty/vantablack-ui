import type { VantablackComponentMeta } from "../../types/component";

const meta: VantablackComponentMeta = {
  title: "Rainbow Button",
  description:
    "An Ore UI button with a marching rainbow strip of solid Ore colours inset on its face, clear of the outline and focus ring.",
  tagline:
    "Ore button with a marching inset rainbow strip",
  badges: ["Button", "Ore Palette", "Interactive", "New"],
  createdAt: "2026-09-20",
  features: [
    "1-unit stepped strip of six hard Ore colour bands (red, gold, green, turquoise, blue, purple; no gradient) marching in 2px steps",
    "Strip follows the face when the button is pressed into its ledge",
    "Customizable band colours (color1 through color6, literal colour values), Ore palette by default",
    "Zero external library requirements: native CSS animation and self-contained Slot component for asChild support",
    "Variants: default and outline, with sizes: default, sm, lg, and icon",
    "Fully accessible: keyboard focus ring, aria attributes pass-through, and prefers-reduced-motion support",
  ],
  props: [
    {
      name: "variant",
      type: "'default' | 'outline'",
      default: "'default'",
      description: "Face: dark Ore button (default) or light stone general button (outline)",
    },
    {
      name: "size",
      type: "'default' | 'sm' | 'lg' | 'icon'",
      default: "'default'",
      description: "Button dimension scale and padding",
    },
    {
      name: "asChild",
      type: "boolean",
      default: "false",
      description:
        "Render as child component (e.g. Next.js Link or a tag) passing through props and styles",
    },
    {
      name: "glow",
      type: "boolean",
      default: "true",
      description:
        "Keep the rainbow strip lit at rest; when false it lights on hover and keyboard focus only",
    },
    {
      name: "speed",
      type: "number",
      default: "3",
      description: "Rainbow animation cycle duration in seconds",
    },
    {
      name: "color1",
      type: "string",
      default: "'#c93636'",
      description: "First band colour (Ore red)",
    },
    {
      name: "color2",
      type: "string",
      default: "'#d9a441'",
      description: "Second band colour (Ore gold)",
    },
    {
      name: "color3",
      type: "string",
      default: "'#e1be7b'",
      description: "Third band colour (Ore green)",
    },
    {
      name: "color4",
      type: "string",
      default: "'#2ccea6'",
      description: "Fourth band colour (Ore turquoise)",
    },
    {
      name: "color5",
      type: "string",
      default: "'#2e6be5'",
      description: "Fifth band colour (Ore blue)",
    },
    {
      name: "color6",
      type: "string",
      default: "'#7345e5'",
      description: "Sixth band colour (Ore purple)",
    },
    {
      name: "className",
      type: "string",
      description: "Additional CSS classes",
    },
  ],
  accessibility: [
    "Full keyboard focus state with visible focus-visible ring",
    "Supports standard button and anchor keyboard activation (Enter / Space)",
    "prefers-reduced-motion halts the infinite background animation automatically",
  ],
  usageCode: `import { RainbowButton } from "@/components/ui/rainbow-button";

export function RainbowButtonDemo() {
  return (
    <div className="flex flex-wrap items-center gap-4 p-8">
      <RainbowButton>
        Get Unlimited Access
      </RainbowButton>

      <RainbowButton variant="outline" size="sm">
        Explore Features
      </RainbowButton>
    </div>
  );
}`,
};

export default meta;
