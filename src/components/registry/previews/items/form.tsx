import type { ComponentPreviewProps } from '../types';

// Label + Ore textbox: the white focus ring appears when "focused" (hover).
export default function Preview({ isHovered = false }: ComponentPreviewProps) {
  const hovered = isHovered;
  return (
          <div className="h-52 flex items-center justify-center p-3">
            <div className="w-full max-w-[260px] space-y-2 pointer-events-none text-base leading-5">
              <div className="flex justify-between">
                <span className="text-mc-50">Workspace Email</span>
                <span className="text-mc-red">*</span>
              </div>
              <div
                className="mc-field h-[52px] px-[12px] flex items-center justify-between text-[#fbf9de]"
                style={hovered ? { outline: '2px solid #fbf9de', outlineOffset: 0 } : undefined}
              >
                <span className="truncate">alex@vantablack4.com</span>
                {hovered && <span className="text-mc-50">_</span>}
              </div>
            </div>
          </div>
        );
}
