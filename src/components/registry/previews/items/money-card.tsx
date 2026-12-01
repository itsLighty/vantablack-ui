import { DEFAULT_CONTACTS } from '../../../ui/MoneyCard';
import type { ComponentPreviewProps } from '../types';

// A miniature of the wallet at 1x (scaling pixel art by fractions would blur it).
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="h-52 w-full flex items-center justify-center p-2 overflow-hidden select-none pointer-events-none">
      <div className="mc-popup-frame w-[260px] flex flex-col">
        <div className="px-3 pt-3">
          <p className="text-center text-base text-mc-300">Your balance</p>
          <p className="text-center text-2xl text-mc-50 tabular-nums whitespace-nowrap">
            $ {isHovered ? '52,352.50' : '52,002.50'}
          </p>
          <div className="mt-2 mb-3 flex justify-center gap-[2px]">
            {DEFAULT_CONTACTS.slice(0, 5).map((c) => (
              <span key={c.id} className="mc-slot grid size-9 place-items-center text-base leading-none" style={{ color: c.tint }}>
                {typeof c.avatar === 'string' ? c.avatar : null}
              </span>
            ))}
          </div>
        </div>
        <div className="mc-popup-actions flex gap-2 px-2 py-2">
          <span className="mc-button mc-button-general flex h-[44px] flex-1 items-center justify-center text-base">Receive</span>
          <span
            className="mc-button mc-button-colored flex h-[44px] flex-1 items-center justify-center text-base text-mc-on-brand"
            style={isHovered ? { '--_face': 'var(--_bg-h)', '--_stroke': 'var(--_st-h)', '--_light': 'var(--_lt-h)' } as import('react').CSSProperties : undefined}
          >
            Send
          </span>
        </div>
      </div>
    </div>
  );
}
