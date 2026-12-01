import React from 'react';
import type { DetailPartProps } from '../types';
import { motion } from 'framer-motion';
import { Suspense } from 'react';
import { createPortal } from 'react-dom';
import { Copy, Check, Maximize2, ChevronDown, X } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { OreSpinner } from '../../../../lib/mc';
import { InteractiveDemoRenderer } from '../demo-renderer';
import { mcButton, mcButtonGeneral, mcCanvas, mcIconButton, mcRail, mcStage } from '../../../layout/mc-chrome';
import { MotionPauseToggle } from '../../../../lib/motion-pause';
import { useModal } from '../../../../lib/hooks/useModal';
import { restoreOpenerFocus } from '../../../../lib/modal-stack';

/** The "Preview options" menu trigger; fullscreen returns focus here. */
const PREVIEW_OPTIONS_TRIGGER_ID = 'preview-options-trigger';

// Ore menu popup rows: mc-menu-row stacked with no gap (the primitive
// overlaps neighbours by one unit and turns a highlighted row #2a1d24).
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
      {/* Playground toolbar: label left; Pause animations, Copy Prompt and
          options right. All secondary plum buttons (gold icon only) so each
          demo's own gold primary stays the brightest thing in the preview.
          The row wraps and the buttons grow vertically (min-height, no fixed
          height) so labels survive 320px with WCAG text-spacing overrides. */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 sm:gap-3 sm:pb-3">
        <span className="hidden min-w-0 truncate pl-2 text-base text-mc-300 sm:block">Live preview</span>
        <div className="ml-auto flex min-w-0 max-w-full flex-wrap items-center justify-end gap-2">
        <MotionPauseToggle />
        <Menu.Root>
          {component.installPromptHash && (
            <button
              type="button"
              onClick={(event) => { event.stopPropagation(); void handleCopyPrompt(); }}
              aria-disabled={copyingPrompt || undefined}
              className={cn(mcButton, mcButtonGeneral, 'h-auto min-h-[52px] min-w-[176px] max-w-full whitespace-normal py-[6px] text-left sm:min-w-[200px]', copyingPrompt && 'cursor-progress')}
            >
              {promptStatus === 'copied' ? <Check className="size-6 shrink-0 text-mc-gold" /> : <Copy className="size-6 shrink-0 text-mc-gold" />}
              <span className="min-w-0">{copyingPrompt ? 'Loading…' : promptStatus === 'copied' ? 'Copied!' : promptStatus === 'error' ? 'Copy failed' : 'Copy Prompt'}</span>
            </button>
          )}
          <Menu.Trigger id={PREVIEW_OPTIONS_TRIGGER_ID} className={cn(mcIconButton, mcButtonGeneral, 'size-[52px] data-[popup-open]:mc-button-highlighted')} title="Preview options" aria-label="Preview options">
            <ChevronDown className="size-6" />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner side="bottom" align="end" sideOffset={8} className="z-30">
              <Menu.Popup className="flex w-[240px] flex-col bg-mc-750 p-0 shadow-[0_0_0_2px_#120c10] outline-none">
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
        <span className="sr-only" aria-live="polite">{copyingPrompt ? 'Loading prompt, please wait' : promptStatus === 'copied' ? 'Prompt copied to clipboard' : promptStatus === 'error' ? 'Could not copy prompt' : ''}</span>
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
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const close = React.useCallback(() => setIsFullscreenPreview(false), [setIsFullscreenPreview]);
  // A modal on the shared stack: contained Tab, Escape and initial focus on
  // Close while it is the top dialog, and everything behind it is inert.
  const dialogRef = useModal<HTMLDivElement>({
    isOpen: isFullscreenPreview,
    onClose: close,
    initialFocusRef: closeRef,
  });

  // On every close path (Close, Escape, route change) focus goes back to the
  // "Preview options" trigger below (the menu item that opened us is gone),
  // unless a navigation has claimed focus for the new page. A layout-effect
  // cleanup declared after useModal runs right after the modal layer releases
  // the inert background, in the same commit, so there is no frame in which
  // a Tab could land elsewhere.
  React.useLayoutEffect(() => {
    if (!isFullscreenPreview) return;
    // Initial focus on Close is set by useModal's focus trap in the opening
    // commit (no delayed re-focus that could undo an immediate Shift+Tab).
    return () => {
      restoreOpenerFocus(document.getElementById(PREVIEW_OPTIONS_TRIGGER_ID));
    };
  }, [isFullscreenPreview]);

  if (!isFullscreenPreview || typeof document === 'undefined') return null;

  const titleId = 'fullscreen-preview-title';
  return createPortal(
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className={cn(
              'fixed inset-0 z-[100] flex flex-col text-mc-50',
              mcCanvas
            )}
          >
            {/* Header strip: title, Pause animations and Close. The demo's
                scroll area starts below it, so Close never covers content. */}
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-b-2 border-mc-900 bg-mc-900 px-3 py-2 sm:px-6">
              <h2 id={titleId} className="mr-auto min-w-0 text-base text-mc-50">
                {component.name} <span className="text-mc-300">full screen preview</span>
              </h2>
              <MotionPauseToggle />
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                className={cn(mcIconButton, mcButtonGeneral, 'size-[52px]')}
                title="Close fullscreen"
                aria-label="Close fullscreen"
              >
                <X className="size-6" />
              </button>
            </div>

            {/* Scrollable demo area. `items-start` (not `items-center`) on
                mobile so a demo taller than the viewport scrolls from its top
                instead of being clipped above the visible area. */}
            <div className="flex min-h-0 flex-1 items-start justify-center overflow-y-auto overflow-x-hidden p-3 sm:items-center sm:p-12">
              <div className="w-full max-w-4xl mx-auto flex items-center justify-center min-w-0 my-auto">
                <Suspense fallback={<PreviewLoading />}>
                  <InteractiveDemoRenderer component={component} demoKey={demoKey} inlineDemos={inlineDemos} />
                </Suspense>
              </div>
            </div>
          </motion.div>,
    document.body,
  );
};
