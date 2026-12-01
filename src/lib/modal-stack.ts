import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react';

/**
 * Shared modal stack. Every open modal dialog registers here, in the order it
 * opened, so that only the TOP one acts like a modal:
 *
 * - Only the top layer handles Escape and contains Tab (callers ask
 *   `isTop()` before acting on a key).
 * - Only the top inert layer's background is inert. Everything outside it,
 *   including any modal underneath, becomes inert; layers stacked above it
 *   stay live. The inert is recomputed on every open and close, so closing
 *   the top layer hands the inert background back to the one below.
 * - Global shortcuts can check `hasOpenModal()` and stand down.
 *
 * Elements marked `data-modal-keep` (a click-to-close backdrop) stay live.
 * Elements that were already inert for another reason are left alone.
 * - A layer that animates out turns inert the moment it starts closing.
 * - Closing because of a navigation hands focus to the new page instead of
 *   the opener (claimFocusOnClose / restoreOpenerFocus).
 */

interface ModalLayer {
  ref: RefObject<HTMLElement | null>;
  inert: boolean;
}

const layers: ModalLayer[] = [];
let inerted: HTMLElement[] = [];

function applyInert() {
  inerted.forEach((el) => (el.inert = false));
  inerted = [];
  if (typeof document === 'undefined') return;
  for (let i = layers.length - 1; i >= 0; i--) {
    const layer = layers[i];
    const root = layer.ref.current;
    if (!layer.inert || !root || !root.isConnected) continue;
    const above = layers
      .slice(i + 1)
      .map((l) => l.ref.current)
      .filter((el): el is HTMLElement => Boolean(el));
    let node: HTMLElement = root;
    while (node !== document.body && node.parentElement) {
      for (const sibling of Array.from(node.parentElement.children)) {
        if (sibling === node || !(sibling instanceof HTMLElement)) continue;
        if (sibling.inert || sibling.dataset.modalKeep !== undefined) continue;
        if (sibling.tagName === 'SCRIPT' || sibling.tagName === 'STYLE') continue;
        if (above.some((el) => sibling.contains(el))) continue;
        sibling.inert = true;
        inerted.push(sibling);
      }
      node = node.parentElement;
    }
    return;
  }
}

/** True while any modal dialog is open. */
export function hasOpenModal(): boolean {
  return layers.length > 0;
}

/** The layers open right now (opaque handles, for "is it still open?" checks). */
export function openModalLayers(): readonly object[] {
  return layers.slice();
}

/*
 * Focus hand-off on close. When a modal closes because of a navigation it
 * triggered (a search result, a menu or drawer link), the navigation moves
 * focus to the new page itself once the modal is gone, so the modal must not
 * send focus back to its opener. The navigation claims focus before the modal
 * closes; openers stand down while the claim holds (until it is released, at
 * the latest after `ms`). Dismissing a modal without navigating leaves no
 * claim, and focus goes back to the opener as usual.
 */
let focusClaim: { until: number } | null = null;

export function claimFocusOnClose(ms = 5000): () => void {
  const claim = { until: Date.now() + ms };
  focusClaim = claim;
  return () => {
    if (focusClaim === claim) focusClaim = null;
  };
}

/** True while a navigation owns where focus goes next. */
export function isFocusClaimed(): boolean {
  if (focusClaim && Date.now() > focusClaim.until) focusClaim = null;
  return focusClaim !== null;
}

/** Sends focus back to a closing modal's opener, unless a navigation owns it. */
export function restoreOpenerFocus(opener: HTMLElement | null | undefined): void {
  if (isFocusClaimed() || !opener || !opener.isConnected) return;
  opener.focus();
}

/*
 * An animated modal stays in the DOM while it fades out. From the moment it
 * starts closing it must no longer act as a dialog: it is made inert (out of
 * the tab order and the accessibility tree) and loses role="dialog" and
 * aria-modal, so a Tab right after Escape cannot land on its fading controls.
 * If the same element opens again before it unmounts, all of it is restored.
 */
const EXITING = 'data-modal-exiting';
const DIALOG_ROLES = new Set(['dialog', 'alertdialog']);

function markExiting(root: HTMLElement | null) {
  if (!root || !root.isConnected || root.hasAttribute(EXITING)) return;
  root.setAttribute(EXITING, '');
  root.inert = true;
  const nodes = [root, ...Array.from(root.querySelectorAll<HTMLElement>('[role], [aria-modal]'))];
  for (const el of nodes) {
    const role = el.getAttribute('role');
    if (role && DIALOG_ROLES.has(role)) {
      el.dataset.modalExitRole = role;
      el.removeAttribute('role');
    }
    const modal = el.getAttribute('aria-modal');
    if (modal !== null) {
      el.dataset.modalExitAriaModal = modal;
      el.removeAttribute('aria-modal');
    }
  }
}

function reviveExiting(root: HTMLElement | null) {
  if (!root || !root.hasAttribute(EXITING)) return;
  root.removeAttribute(EXITING);
  root.inert = false;
  const nodes = [root, ...Array.from(root.querySelectorAll<HTMLElement>('[data-modal-exit-role], [data-modal-exit-aria-modal]'))];
  for (const el of nodes) {
    if (el.dataset.modalExitRole) el.setAttribute('role', el.dataset.modalExitRole);
    if (el.dataset.modalExitAriaModal !== undefined) el.setAttribute('aria-modal', el.dataset.modalExitAriaModal);
    delete el.dataset.modalExitRole;
    delete el.dataset.modalExitAriaModal;
  }
}

/**
 * Registers the element in `ref` as a modal layer while `active`. Returns a
 * stable `isTop()` that tells whether this layer is the top of the stack.
 *
 * Layout effect: the layer (and its inert background) is released in the same
 * commit that closes the modal, before focus goes back to its opener.
 *
 * `inertOnClose`: the element animates out after closing, so it is made inert
 * and stops being a dialog in that same commit (see markExiting).
 */
export function useModalLayer(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  inert = true,
  inertOnClose = false,
): () => boolean {
  const layerRef = useRef<ModalLayer | null>(null);
  useLayoutEffect(() => {
    if (!active) return;
    if (inertOnClose) reviveExiting(ref.current);
    const root = ref.current;
    const layer: ModalLayer = { ref, inert };
    layers.push(layer);
    layerRef.current = layer;
    applyInert();
    return () => {
      const index = layers.indexOf(layer);
      if (index >= 0) layers.splice(index, 1);
      if (layerRef.current === layer) layerRef.current = null;
      applyInert();
      if (inertOnClose) markExiting(ref.current ?? root);
    };
  }, [active, ref, inert, inertOnClose]);
  return useCallback(() => layerRef.current !== null && layers[layers.length - 1] === layerRef.current, []);
}
