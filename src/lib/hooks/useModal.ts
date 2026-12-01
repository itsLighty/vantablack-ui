import { useCallback, useRef, type RefObject } from 'react';
import { useFocusTrap } from './useFocusTrap';
import { useModalLayer } from '../modal-stack';

export interface UseModalOptions {
  isOpen: boolean;
  /** Escape (when this dialog is on top) calls it. */
  onClose: () => void;
  /** Element that takes focus on open (defaults to the first focusable). */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Make everything outside the dialog inert while it is the top modal (default true). */
  inertBackground?: boolean;
}

/**
 * The site's modal dialog pattern on top of the shared modal stack: focus
 * moves in on open, Tab and Shift+Tab stay inside, Escape closes, and the
 * page behind is inert, all only while this dialog is the top modal.
 *
 * Closing: the dialog element turns inert and drops role="dialog" and
 * aria-modal in the commit that closes it, so while it animates out it is
 * neither tabbable nor exposed. Focus restoration to the opener stays with the
 * caller (returnFocus is off), since each caller knows its own trigger; it
 * goes through restoreOpenerFocus, so a navigation the dialog triggered keeps
 * focus for the new page instead.
 */
export function useModal<T extends HTMLElement = HTMLDivElement>({
  isOpen,
  onClose,
  initialFocusRef,
  inertBackground = true,
}: UseModalOptions) {
  const isTopRef = useRef<() => boolean>(() => true);
  const isTopLayer = useCallback(() => isTopRef.current(), []);
  const ref = useFocusTrap<T>({ isOpen, onClose, initialFocusRef, returnFocus: false, isTopLayer });
  isTopRef.current = useModalLayer(ref, isOpen, inertBackground, true);
  return ref;
}
