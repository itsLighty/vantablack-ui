import React from 'react';
import { Container } from '../layout/Container';
import { SpotlightCard } from '../ui/SpotlightCard';
import { MagneticButton } from '../ui/MagneticButton';
import { MorphingDialog } from '../ui/MorphingDialog';
import { FloatingActionDock } from '../ui/FloatingActionDock';
import { CATALOG_INDEX } from '../registry/catalog-index';
import { ArrowUpRight, Shield, Zap, Terminal, Code2, Globe, Database } from 'lucide-react';

export interface FeaturedShowcaseProps {
  onSelectComponent: (id: string) => void;
  onNavigateAllComponents?: () => void;
}

export const FeaturedShowcase: React.FC<FeaturedShowcaseProps> = ({
  onSelectComponent,
  onNavigateAllComponents,
}) => {
  const dockDemoItems = [
    { id: 'code', label: 'Editor', icon: <Code2 /> },
    { id: 'term', label: 'Terminal', icon: <Terminal /> },
    { id: 'cloud', label: 'Deploy', icon: <Globe /> },
    { id: 'db', label: 'Database', icon: <Database /> },
  ];

  return (
    <section className="py-20 bg-background">
      <Container size="xl">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-[16px] font-mono text-text-muted uppercase tracking-widest">
              Showroom
            </span>
            <h2 className="text-3xl sm:text-4xl font-normal text-text-primary tracking-tight mt-1">
              Start with something beautiful.
            </h2>
            <p className="text-sm text-text-secondary mt-1.5 max-w-lg">
              Explore a curated collection of tactile components designed for effortless drop-in integration.
            </p>
          </div>
          <button
            onClick={onNavigateAllComponents || (() => onSelectComponent('spotlight-card'))}
            className="text-xs font-mono text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1.5 self-start md:self-auto py-1 cursor-pointer focus-ring rounded-none"
          >
            <span>All {CATALOG_INDEX.length} components</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Editorial Layout Grid — components that are not yet light/dark aware
            keep their original styling. */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Item 1: Large Featured Spotlight Card (8 cols) */}
          <div className="md:col-span-8">
            <SpotlightCard className="h-full flex flex-col justify-between rounded-none p-7 bg-mc-800 border-white/[0.08]">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-none bg-mc-50" />
                    <span className="text-xs font-mono uppercase tracking-wider text-mc-300">
                      Spotlight Card
                    </span>
                  </div>
                  <span className="text-[16px] font-mono text-mc-500 px-2 py-0.5 rounded-none bg-mc-900 border-2 border-mc-800">
                    Pointer Physics
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-normal text-mc-50 tracking-tight mb-2">
                  Fluid illumination that tracks your cursor.
                </h3>
                <p className="text-xs sm:text-sm text-mc-300 max-w-xl leading-relaxed mb-6">
                  Dynamic micro-radial masks calculate Euclidean distance in real-time, subtly illuminating layered borders without gradient clutter.
                </p>

                {/* Interactive Inner Surface */}
                <div className="p-4 rounded-none bg-mc-900 border-2 border-mc-800 grid grid-cols-3 gap-3">
                  <div>
                    <span className="text-[16px] text-mc-500 uppercase font-mono">Frame Rate</span>
                    <p className="text-sm font-normal font-mono text-mc-50 mt-0.5">120 FPS</p>
                  </div>
                  <div>
                    <span className="text-[16px] text-mc-500 uppercase font-mono">Mask Radius</span>
                    <p className="text-sm font-normal font-mono text-mc-50 mt-0.5">350px</p>
                  </div>
                  <div>
                    <span className="text-[16px] text-mc-500 uppercase font-mono">Surface Alpha</span>
                    <p className="text-sm font-normal font-mono text-mc-50 mt-0.5">0.08</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t-2 border-mc-800 flex items-center justify-between">
                <span className="text-xs text-mc-500">Hover anywhere across the card</span>
                <MagneticButton
                  size="sm"
                  variant="outline"
                  onClick={() => onSelectComponent('spotlight-card')}
                >
                  View Code
                </MagneticButton>
              </div>
            </SpotlightCard>
          </div>

          {/* Item 2: Magnetic Button Showcase (4 cols) */}
          <div className="md:col-span-4 flex flex-col justify-between p-6 rounded-none border-2 border-white/[0.08] bg-mc-800 hover:border-white/[0.14] transition-colors">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-mc-300">
                  Magnetic Button
                </span>
                <span className="text-[16px] font-mono text-mc-500">0.35x Pull</span>
              </div>
              <h4 className="text-sm font-normal text-mc-50 mb-1">
                Physical Attraction
              </h4>
              <p className="text-xs text-mc-300 leading-relaxed mb-6">
                Applies spring displacement relative to cursor proximity.
              </p>

              {/* Interactive buttons test */}
              <div className="space-y-3 py-1 flex flex-col items-center">
                <MagneticButton
                  variant="primary"
                  size="md"
                  strength={0.4}
                  className="w-full"
                >
                  <span>Primary Magnetic</span>
                  <Zap className="w-3.5 h-3.5 text-mc-400" />
                </MagneticButton>

                <MagneticButton
                  variant="secondary"
                  size="md"
                  strength={0.3}
                  className="w-full"
                >
                  <span>Secondary Surface</span>
                </MagneticButton>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t-2 border-mc-800 flex items-center justify-between text-xs">
              <span className="text-mc-500">Framer Spring</span>
              <button
                onClick={() => onSelectComponent('magnetic-button')}
                className="text-mc-300 hover:text-mc-50 transition-colors text-xs"
              >
                Docs →
              </button>
            </div>
          </div>

          {/* Item 3: Morphing Dialog (4 cols) */}
          <div className="md:col-span-4 p-6 rounded-none border-2 border-white/[0.08] bg-mc-800 hover:border-white/[0.14] transition-colors flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono uppercase tracking-wider text-mc-300">
                  Morphing Dialog
                </span>
                <span className="mc-tag mc-tag-dark">
                  layoutId
                </span>
              </div>
              <h4 className="text-sm font-normal text-mc-50 mb-1">
                Shared Surface Expansion
              </h4>
              <p className="text-xs text-mc-300 leading-relaxed mb-6">
                Smooth continuous expansion from any trigger element into full modal view.
              </p>

              <MorphingDialog
                id="morph-showcase"
                title="Security Protocol Config"
                subtitle="Review authentication policies for production API gateways."
                trigger={(open) => (
                  <button
                    onClick={open}
                    className="w-full py-2.5 px-3.5 rounded-none bg-mc-900 border-2 border-mc-800 hover:border-mc-600 text-xs font-normal text-mc-50 flex items-center justify-between transition-colors group"
                  >
                    <span className="flex items-center gap-2">
                      <Shield className="w-3.5 h-3.5 text-mc-600" />
                      <span>Open Security Dialog</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-mc-500 group-hover:text-mc-50" />
                  </button>
                )}
              >
                <div className="space-y-3 text-xs text-mc-300">
                  <div className="p-3 rounded-none bg-mc-900 border-2 border-mc-800">
                    <span className="text-mc-50 font-normal block mb-0.5">Mutual TLS 1.3 Active</span>
                    <span className="text-mc-500">All external requests pass through automated rate limiting clusters.</span>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button className="px-3 py-1.5 rounded-none bg-mc-900 text-mc-300 text-xs hover:text-mc-50">
                      Cancel
                    </button>
                    <button className="px-3 py-1.5 rounded-none bg-mc-gold text-mc-on-brand font-normal text-xs hover:bg-mc-brand-hover">
                      Save Policies
                    </button>
                  </div>
                </div>
              </MorphingDialog>
            </div>

            <div className="mt-6 pt-4 border-t-2 border-mc-800 flex items-center justify-between text-xs">
              <span className="text-mc-500">Zero layout shift</span>
              <button
                onClick={() => onSelectComponent('morphing-dialog')}
                className="text-mc-300 hover:text-mc-50 transition-colors"
              >
                Docs →
              </button>
            </div>
          </div>

          {/* Item 4: Floating Action Dock (8 cols) */}
          <div className="md:col-span-8 p-6 rounded-none border-2 border-white/[0.08] bg-mc-800 hover:border-white/[0.14] transition-colors flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-mc-300">
                  Floating Action Dock
                </span>
                <h4 className="text-sm font-normal text-mc-50 mt-1">
                  Magnification Curve Physics
                </h4>
              </div>
              <span className="text-[16px] font-mono text-mc-500 px-2 py-0.5 rounded-none bg-mc-900 border-2 border-mc-800 self-start">
                macOS Inspired
              </span>
            </div>

            <div className="py-6 flex items-center justify-center bg-mc-950 rounded-none border-2 border-mc-800 bg-dot-subtle">
              <FloatingActionDock items={dockDemoItems} activeId="code" />
            </div>

            <div className="mt-6 pt-4 border-t-2 border-mc-800 flex items-center justify-between text-xs">
              <span className="text-mc-500">Interactive hover magnification</span>
              <button
                onClick={() => onSelectComponent('floating-action-dock')}
                className="text-mc-300 hover:text-mc-50 transition-colors"
              >
                Inspect Dock →
              </button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};
