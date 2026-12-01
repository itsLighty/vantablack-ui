import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-3 pointer-events-none">
            <div className="w-full max-w-[240px] space-y-2">
              <div className="text-base text-mc-50">Email</div>
              <input
                readOnly
                value="you@studio.dev"
                className="mc-field w-full h-[60px] px-3 pt-[10px] pb-[6px] text-base leading-5 text-mc-50 outline-none"
                style={hovered ? { outline: '2px solid #fbf9de', outlineOffset: 0 } : undefined}
              />
              <div className="text-base text-mc-300 truncate">Focus locks into place</div>
            </div>
          </div>
        );
}
