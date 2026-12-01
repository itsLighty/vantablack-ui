import type { RefObject } from 'react';
import { useModalLayer } from '../modal-stack';

/**
 * While `active`, makes everything outside the element in `ref` inert: every
 * sibling of that element and of each of its ancestors up to <body>. Covered
 * controls can then neither take focus nor be reached by a screen reader,
 * which is what a modal (role=dialog, aria-modal) promises.
 *
 * The element is registered on the shared modal stack (src/lib/modal-stack.ts),
 * so only the top modal's background is inert while dialogs are stacked.
 *
 * Elements marked `data-modal-keep` (a click-to-close backdrop) stay live.
 * Elements that were already inert are left alone and are not restored.
 *
 * Layout effect: the inert is lifted in the same commit that closes the
 * modal, before focus is returned to the control that opened it.
 */
export function useInertBackground(ref: RefObject<HTMLElement | null>, active: boolean) {
  useModalLayer(ref, active, true);
}
