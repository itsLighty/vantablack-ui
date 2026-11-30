import React from 'react';
import type { DetailPartProps } from '../types';
import { motion } from 'framer-motion';
import { Suspense } from 'react';
import { Copy, Check, Maximize2, ChevronDown, X } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { OreSpinner } from '../../../../lib/mc';
import { InteractiveDemoRenderer } from '../demo-renderer';
import { mcButton, mcButtonCta, mcButtonGeneral, mcCanvas, mcIconButton, mcRail, mcStage } from '../../../layout/mc-chrome';

// Ore menu popup rows: mc-menu-row stacked with no gap (the primitive
// overlaps neighbours by one unit and turns a highlighted row #373a39).
// Row content: 16px icon slot, 12px gap, 12px/14px padding; the primitive
// sets the 52px Ore min height.
const menuItem = 'mc-menu-row relative flex w-full items-center gap-3 px-[14px] py-[12px] text-base text-mc-50 select-none';

/** Suspense fallback: the Ore 7×7 spinner (28px) + label, 12px gap. */
const PreviewLoading: React.FC = () => (
  <div className="min-h-48 w-full flex items-center justify-center gap-3 text-base text-mc-50" role="status">
    <OreSpinner cell={4} />
    <span>Loading preview</span>
  </div>
);
import { Menu } from '@base-ui/react/menu';

/** Previews whose popups must not be clipped by the stage well. */
const OVERFLOW_STAGES = new Set(['morphing-mega-menu', 'combobox']);

export const PreviewSection: React.FC<DetailPartProps> = (props) => {
  const { component, activeTab, copiedCode, isFullscreenPreview, setIsFullscreenPreview, demoKey, handleCopy, inlineDemos } = props;
  const [promptStatus, setPromptStatus] = React.useState<'idle' | 'copied' | 'error'>('idle');
  const [copyingPrompt, setCopyingPrompt] = React.useState(false);
  const handleCopyPrompt = async () => {
    if (copyingPrompt || !component.installPromptHash) return;
    setCopyingPrompt(true);
    try {
      const response = await fetch(`/prompts/${encodeURIComponent(component.id)}.txt`);
      if (!response.ok) throw new Error(`Prompt request failed (${response.status})`);
      const prompt = await response.text();
      if (!prompt.trim()) throw new Error('Prompt is empty');
      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(prompt);
          copied = true;
        }
      } catch { /* use the legacy fallback below */ }
      if (!copied) {
        const textarea = document.createElement('textarea');
        textarea.value = prompt;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        textarea.remove();
      }
      setPromptStatus(copied ? 'copied' : 'error');
    } catch {
      setPromptStatus('error');
    } finally {
      setCopyingPrompt(false);
      window.setTimeout(() => setPromptStatus('idle'), 2200);
    }
  };
  return (
activeTab === 'preview' && (
    <div id="preview-section" role="tabpanel" aria-labelledby="detail-tab-preview" className={cn(mcRail, 'p-2 sm:p-3')}>
      {/* Playground toolbar: label left, Copy Prompt (the page's green CTA) + options right */}
      <div className="flex items-center justify-between gap-3 pb-2 sm:pb-3">
        <span className="hidden min-w-0 truncate pl-2 text-base text-mc-300 sm:block">Live preview</span>
        <div className="ml-auto flex shrink-0 items-center gap-2">
        <Menu.Root>
          {component.installPromptHash && (
            <button
              type="button"
              onClick={(event) => { event.stopPropagation(); void handleCopyPrompt(); }}
              disabled={copyingPrompt}
              className={cn(mcButton, mcButtonCta, 'w-[176px] sm:w-[200px]')}
              aria-label="Copy install prompt"
            >
              {promptStatus === 'copied' ? <Check className="size-6 shrink-0" /> : <Copy className="size-6 shrink-0" />}
              <span className="truncate">{copyingPrompt ? 'Loading…' : promptStatus === 'copied' ? 'Copied!' : promptStatus === 'error' ? 'Copy failed' : 'Copy Prompt'}</span>
            </button>
          )}
          <Menu.Trigger className={cn(mcIconButton, mcButtonGeneral, 'size-[52px] data-[popup-open]:mc-button-highlighted')} title="More options" aria-label="Preview options">
            <ChevronDown className="size-6" />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner side="bottom" align="end" sideOffset={8} className="z-30">
              <Menu.Popup className="flex w-[240px] flex-col bg-mc-750 p-0 shadow-[0_0_0_2px_#1e1e1f] outline-none">
                <Menu.Item onClick={() => handleCopy(component.cliCommand, 'cli-top')} className={menuItem}>
                  <Copy className="size-4 shrink-0" />
                  <span>{copiedCode === 'cli-top' ? 'Copied' : 'Copy CLI'}</span>
                </Menu.Item>
                <Menu.Item onClick={() => setIsFullscreenPreview(true)} className={menuItem}>
                  <Maximize2 className="size-4 shrink-0" />
                  <span>Full screen</span>
                </Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
        <span className="sr-only" aria-live="polite">{promptStatus === 'copied' ? 'Prompt copied to clipboard' : promptStatus === 'error' ? 'Could not copy prompt' : ''}</span>
        </div>
      </div>

      {/* The stage: a calm Ore well on the canvas colour. Demos whose popups
          flip above/below their trigger (combobox opens upward near the
          viewport bottom) may spill past the well instead of being clipped. */}
      <div className={cn(mcStage, 'min-h-[360px] sm:min-h-[440px] p-3 pt-4 sm:p-10 flex items-center justify-center text-mc-50', OVERFLOW_STAGES.has(component.id) ? 'overflow-visible' : 'overflow-hidden')}>
        <div className="w-full flex items-center justify-center">
          {!isFullscreenPreview && (
            <Suspense fallback={<PreviewLoading />}>
              <InteractiveDemoRenderer component={component} demoKey={demoKey} inlineDemos={inlineDemos} />
            </Suspense>
          )}
        </div>
      </div>
    </div>
  )
  );
};

export const FullscreenOverlay: React.FC<DetailPartProps> = (props) => {
  const { component, isFullscreenPreview, setIsFullscreenPreview, demoKey, inlineDemos } = props;
  return (
isFullscreenPreview && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className={cn(
              'fixed inset-0 z-[100] flex flex-col overflow-y-auto text-mc-50',
              mcCanvas
            )}
          >
            {/* Floating Close Button */}
            <button
              type="button"
              onClick={() => setIsFullscreenPreview(false)}
              className={cn(mcIconButton, 'fixed top-4 right-4 sm:top-6 sm:right-6 z-[120]')}
              title="Close fullscreen"
              aria-label="Close fullscreen"
            >
              <X className="size-6" />
            </button>

            {/* Canvas Body — backdrop follows the page theme. Components that are
                not yet light/dark aware keep their original styling.

                Note: `items-start` (not `items-center`) so that when a component
                is taller than the viewport, the user can scroll the *top* of the
                content into view.  Centering on overflow causes the top of tall
                components to be clipped above the visible area on mobile. */}
            <div className="flex-1 flex items-start sm:items-center justify-center p-3 sm:p-12 overflow-y-auto overflow-x-hidden">
              <div className="w-full max-w-4xl mx-auto flex items-center justify-center min-w-0 my-auto">
                <Suspense fallback={<PreviewLoading />}>
                  <InteractiveDemoRenderer component={component} demoKey={demoKey} inlineDemos={inlineDemos} />
                </Suspense>
              </div>
            </div>
          </motion.div>
        )
  );
};
