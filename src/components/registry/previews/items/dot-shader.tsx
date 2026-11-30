import { DotShader } from '../../../ui/DotShader';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false, isInViewport = true }: ComponentPreviewProps) {
  return (
    <div className="relative flex h-full min-h-[260px] w-full items-center justify-center overflow-hidden bg-transparent select-none sm:min-h-[300px]">
      <DotShader
        dotColor="#373a39"
        accentColor={isHovered ? '#ffffff' : '#d0d1d5'}
        spacing={18}
        dotSize={1.5}
        cursorRadius={140}
        distortionStrength={isHovered ? 0.45 : 0.25}
        maxScale={isHovered ? 2.5 : 2.0}
        speed={isHovered ? 1.2 : 0.8}
        overlay={false}
        paused={!isInViewport}
        className="absolute inset-0 flex h-full w-full items-center justify-center"
      >
        <div className="pointer-events-none flex flex-col items-center justify-center px-4 text-center select-none">
          <span className="mc-tag mc-tag-dark text-base">Dot Matrix Shader</span>
          <span className="mt-[8px] bg-[#1e1e1f] px-[8px] py-[2px] text-base text-[#b1b2b5]">Interactive WebGL Grid</span>
        </div>
      </DotShader>
    </div>
  );
}
