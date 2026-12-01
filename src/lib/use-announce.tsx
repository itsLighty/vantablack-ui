'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * A persistent, visually hidden polite live region (WCAG 4.1.3).
 *
 * Render `region` once in the component (anywhere: it is portalled to
 * <body>, so it never sits inside an aria-busy or aria-hidden subtree), then
 * call `announce(text)` once the action has settled. The region mounts with
 * the component, before any message, so screen readers pick the change up.
 */
export function useAnnounce(clearAfterMs = 7000) {
  const [message, setMessage] = useState('');
  const [host, setHost] = useState<HTMLElement | null>(null);
  const setTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const clearTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    setHost(document.body);
    return () => {
      clearTimeout(setTimer.current);
      clearTimeout(clearTimer.current);
    };
  }, []);

  const announce = useCallback(
    (text: string) => {
      clearTimeout(setTimer.current);
      clearTimeout(clearTimer.current);
      // Empty first, then set: the same text twice in a row is announced again.
      setMessage('');
      setTimer.current = setTimeout(() => {
        setMessage(text);
        clearTimer.current = setTimeout(() => setMessage(''), clearAfterMs);
      }, 60);
    },
    [clearAfterMs]
  );

  const region = host
    ? createPortal(
        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {message}
        </div>,
        host
      )
    : null;

  return { announce, region };
}

/** "Copied trace ID trc_98fa20" / "Couldn't copy trace ID trc_98fa20". */
export function copyMessage(ok: boolean, what: string) {
  return ok ? `Copied ${what}` : `Couldn't copy ${what}. Select it and copy it manually.`;
}
