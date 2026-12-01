import { describe, it, expect, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { claimFocusOnClose, hasOpenModal, isFocusClaimed, openModalLayers, restoreOpenerFocus, useModalLayer } from './modal-stack';

function mount(id: string) {
  const el = document.createElement('div');
  el.id = id;
  document.body.appendChild(el);
  return el;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('modal stack', () => {
  it('only the top layer is top, and only its background is inert', () => {
    const page = mount('page');
    const lower = mount('lower');
    const upper = mount('upper');
    const lowerRef = { current: lower };
    const upperRef = { current: upper };

    const a = renderHook(({ open }) => useModalLayer(lowerRef, open), { initialProps: { open: true } });
    expect(hasOpenModal()).toBe(true);
    expect(a.result.current()).toBe(true);
    expect(page.inert).toBe(true);
    expect(upper.inert).toBe(true);
    expect(lower.inert).toBeFalsy();

    const b = renderHook(({ open }) => useModalLayer(upperRef, open), { initialProps: { open: true } });
    expect(a.result.current()).toBe(false);
    expect(b.result.current()).toBe(true);
    // The covered dialog is now background; the top one is live.
    expect(lower.inert).toBe(true);
    expect(upper.inert).toBe(false);
    expect(page.inert).toBe(true);

    b.rerender({ open: false });
    expect(a.result.current()).toBe(true);
    expect(lower.inert).toBe(false);
    expect(page.inert).toBe(true);

    a.rerender({ open: false });
    expect(hasOpenModal()).toBe(false);
    expect(page.inert).toBe(false);
    expect(upper.inert).toBe(false);
  });

  it('keeps data-modal-keep backdrops live and never inerts a layer stacked above', () => {
    const page = mount('page');
    const backdrop = mount('backdrop');
    backdrop.dataset.modalKeep = '';
    const lower = mount('lower');
    const upper = mount('upper');
    const bottom = renderHook(() => useModalLayer({ current: lower }, true));
    // A non-inert layer (e.g. a lightbox) on top: the inert stays with the
    // lower layer, but must not swallow the layer above it.
    const top = renderHook(() => useModalLayer({ current: upper }, true, false));
    expect(top.result.current()).toBe(true);
    expect(page.inert).toBe(true);
    expect(backdrop.inert).toBeFalsy();
    expect(upper.inert).toBeFalsy();
    top.unmount();
    bottom.unmount();
    expect(hasOpenModal()).toBe(false);
    expect(page.inert).toBe(false);
  });

  it('makes an animated layer inert and drops its dialog role as soon as it closes, and revives it on reopen', () => {
    const page = mount('page');
    const dialog = mount('dialog');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    const ref = { current: dialog };
    const layer = renderHook(({ open }) => useModalLayer(ref, open, true, true), { initialProps: { open: true } });
    expect(dialog.inert).toBeFalsy();
    expect(page.inert).toBe(true);

    layer.rerender({ open: false });
    // Still in the DOM (fading out), but no longer a dialog and not reachable.
    expect(page.inert).toBe(false);
    expect(dialog.inert).toBe(true);
    expect(dialog.getAttribute('role')).toBeNull();
    expect(dialog.getAttribute('aria-modal')).toBeNull();

    layer.rerender({ open: true });
    expect(dialog.inert).toBe(false);
    expect(dialog.getAttribute('role')).toBe('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    layer.unmount();
  });

  it('leaves a layer without inertOnClose untouched on close', () => {
    const dialog = mount('dialog');
    dialog.setAttribute('role', 'dialog');
    const layer = renderHook(({ open }) => useModalLayer({ current: dialog }, open), { initialProps: { open: true } });
    layer.rerender({ open: false });
    expect(dialog.inert).toBeFalsy();
    expect(dialog.getAttribute('role')).toBe('dialog');
  });

  it('a navigation claim makes openers stand down until it is released', () => {
    const opener = mount('opener');
    opener.tabIndex = 0;
    const release = claimFocusOnClose();
    expect(isFocusClaimed()).toBe(true);
    restoreOpenerFocus(opener);
    expect(document.activeElement).not.toBe(opener);
    release();
    expect(isFocusClaimed()).toBe(false);
    restoreOpenerFocus(opener);
    expect(document.activeElement).toBe(opener);
  });

  it('openModalLayers lists the open layers', () => {
    const dialog = mount('dialog');
    const layer = renderHook(() => useModalLayer({ current: dialog }, true));
    expect(openModalLayers()).toHaveLength(1);
    layer.unmount();
    expect(openModalLayers()).toHaveLength(0);
  });
});
