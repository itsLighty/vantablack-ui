<div align="center">
  <img src="public/logo.png" alt="Vantablack UI logo" width="80" height="80" />
  <h1>Vantablack UI</h1>
  <p><strong>Minecraft Ore UI components for React and Tailwind.</strong></p>
  <p>An open-source component library in the style of Minecraft's Ore UI: hard pixel edges, layered Ore controls and a crisp pixel font, in a plum and gold palette. Every component installs straight into your project through the <strong>shadcn CLI</strong>.</p>

  <p>
    <a href="https://github.com/itsLighty/vantablack-ui/actions/workflows/registry.yml"><img src="https://github.com/itsLighty/vantablack-ui/actions/workflows/registry.yml/badge.svg" alt="Registry CI" /></a>
    <a href="https://ui.shadcn.com"><img src="https://img.shields.io/badge/shadcn%20registry-ui.vantablack4.com-e1be7b.svg?style=flat-square&logo=shadcnui" alt="shadcn registry" /></a>
    <a href="https://github.com/itsLighty/vantablack-ui/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square" alt="License: MIT" /></a>
    <a href="https://react.dev"><img src="https://img.shields.io/badge/React-19.x-61dafb.svg?style=flat-square&logo=react" alt="React 19" /></a>
    <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-5.x-3178c6.svg?style=flat-square&logo=typescript" alt="TypeScript" /></a>
    <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/TailwindCSS-v4-38bdf8.svg?style=flat-square&logo=tailwind-css" alt="Tailwind CSS" /></a>
    <a href="https://www.framer.com/motion/"><img src="https://img.shields.io/badge/Motion-Framer%20Motion-black.svg?style=flat-square&logo=framer" alt="Framer Motion" /></a>
  </p>

  <p>
    <a href="#quick-start">Quick Start</a> •
    <a href="https://ui.vantablack4.com/components">Components</a> •
    <a href="#running-locally">Running Locally</a> •
    <a href="#contributing">Contributing</a> •
    <a href="#license">License</a>
  </p>
</div>

---

##  What is Vantablack UI?

Vantablack UI is an open-source library of React components drawn in the Minecraft Ore UI style.

- **Ore UI construction**: every control is built from hard-edged layers on a 2px grid, with dark one-unit outlines, two-unit ledges and the 16px pixel font. No rounding, blur or soft shadows.
- **Plum and gold palette**: plum surfaces, ivory text and a gold accent for brand, active and "on" states, checked against WCAG 2.2 AA contrast.
- **Direct source ownership**: add components straight into your project with the `shadcn` CLI. No black-box package or runtime lock-in.
- **Modern stack**: fully typed in TypeScript, styled with Tailwind CSS v4 and animated with Framer Motion, for React 18 and 19.

See [MINECRAFT.md](MINECRAFT.md) for the Ore construction and the palette.

---

##  Quick Start

Vantablack UI is a **shadcn registry** hosted at `ui.vantablack4.com`. Install any component into your project with the shadcn CLI:

```bash
npx shadcn add https://ui.vantablack4.com/r/<component-name>.json
```

### Popular Components

```bash
# Magnetic proximity button
npx shadcn add https://ui.vantablack4.com/r/magnetic-button.json

# Cursor spotlight card
npx shadcn add https://ui.vantablack4.com/r/spotlight-card.json

# Spring navigation bar
npx shadcn add https://ui.vantablack4.com/r/glass-navbar.json

# Global command palette (Ctrl K)
npx shadcn add https://ui.vantablack4.com/r/command-menu.json
```

The CLI downloads the component code into your `components/ui/` directory and installs the dependencies it needs.

> **Browse all components:** live previews, props and install commands are at **[ui.vantablack4.com/components](https://ui.vantablack4.com/components)**.

---

##  Usage Example

Import installed components from your own `components/ui` folder:

```tsx
import { SpotlightCard } from '@/components/ui/spotlight-card';
import { MagneticButton } from '@/components/ui/magnetic-button';

export function Demo() {
  return (
    <SpotlightCard className="max-w-md p-6">
      <h3 className="text-base text-mc-50">Edge Telemetry</h3>
      <p className="mt-1 mb-4 text-base text-mc-300">
        Dynamic pointer tracking with zero layout penalty.
      </p>

      <MagneticButton strength={0.4} variant="primary">
        Launch Console
      </MagneticButton>
    </SpotlightCard>
  );
}
```

---

##  Running Locally

To run the documentation site and component sandbox locally:

```bash
# Clone the repository
git clone https://github.com/itsLighty/vantablack-ui.git
cd vantablack-ui

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

`npm run component:sync` regenerates the registry (`registry.json`, `public/r`, `public/source`, `public/prompts`, the sitemap and `llms.txt`) from the component sources and their `*.meta.ts` files.

---

##  Contributing

Contributions are welcome, whether you want to add a component, fix an issue or improve the documentation:

1. Read the **[Contributing Guide](CONTRIBUTING.md)** for the component workflow (`npm run component:new`).
2. Read the **[Architecture Guide](docs/ARCHITECTURE.md)** to learn how the registry is generated.

Issues and pull requests: [github.com/itsLighty/vantablack-ui](https://github.com/itsLighty/vantablack-ui).

---

##  Credits

Based on [EasyUI](https://github.com/Surajmaurya1/easyui) by Suraj Maurya (MIT).

Unofficial fan project, not affiliated with Mojang or Microsoft.

---

##  License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for details.
