import { useEffect, useRef } from 'react';

export interface UseFocusTrapOptions {
  isOpen: boolean;
  onClose?: () => void;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  returnFocus?: boolean;
  /**
   * When given, the trap only handles Escape and Tab while this returns true
   * (e.g. "this dialog is the top of a modal stack"), so a dialog covered by
   * another one leaves those keys to the dialog on top.
   */
  isTopLayer?: () => boolean;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function useFocusTrap<T extends HTMLElement = HTMLDivElement>({
  isOpen,
  onClose,
  initialFocusRef,
  returnFocus = true,
  isTopLayer,
}: UseFocusTrapOptions) {
  const containerRef = useRef<T | null>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);
  const isTopLayerRef = useRef(isTopLayer);
  useEffect(() => {
    isTopLayerRef.current = isTopLayer;
  });

  useEffect(() => {
    if (!isOpen) return;

    // Save previous active element to restore focus on close
    previousActiveElement.current = document.activeElement as HTMLElement | null;

    const container = containerRef.current;
    if (!container) return;

    // Focus the initial element (or first focusable item) right away, in the
    // commit that opens the dialog, so an immediate Tab or Shift+Tab starts
    // from it. The delayed pass is only a fallback for content that mounts a
    // frame later (animated portals); it never pulls focus back once focus is
    // already inside the dialog (e.g. the user has already tabbed).
    const focusInitial = () => {
      if (initialFocusRef?.current) {
        initialFocusRef.current.focus();
      } else {
        const focusable = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
        if (focusable.length > 0) {
          focusable[0].focus();
        } else {
          container.focus();
        }
      }
    };
    focusInitial();
    const focusTimer = setTimeout(() => {
      if (!container.contains(document.activeElement)) focusInitial();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTopLayerRef.current && !isTopLayerRef.current()) return;
      if (e.key === 'Escape' && onClose) {
        // Already handled by a dialog stacked above this one.
        if (e.defaultPrevented) return;
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }

      if (e.key === 'Tab') {
        const focusable = Array.from(
          container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null && !el.hasAttribute('disabled'));

        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !container.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !container.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown, true);

      if (returnFocus && previousActiveElement.current && typeof previousActiveElement.current.focus === 'function') {
        // Return focus to the trigger synchronously, so an immediate Tab
        // continues from it; retry once on the next tick only if it could not
        // take focus yet (e.g. still inert during this commit).
        const target = previousActiveElement.current;
        target.focus();
        if (document.activeElement !== target) {
          setTimeout(() => {
            if (target.isConnected && document.activeElement !== target && (document.activeElement === document.body || !document.activeElement)) target.focus();
          }, 10);
        }
      }
    };
  }, [isOpen, onClose, initialFocusRef, returnFocus]);

  return containerRef;
}
