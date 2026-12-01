import { DotShader } from '../../../ui/DotShader';
import type { ComponentPreviewProps } from '../types';

export default function Preview({ isHovered = false, isInViewport = true }: ComponentPreviewProps) {
  return (
    <div className="relative flex h-full min-h-[260px] w-full items-center justify-center overflow-hidden bg-transparent select-none sm:min-h-[300px]">
      <DotShader
        dotColor="#2a1d24"
        accentColor={isHovered ? '#fbf9de' : '#ebe3cb'}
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
          <span className="mt-[8px] bg-[#120c10] px-[8px] py-[2px] text-base text-[#dcd1bc]">Interactive WebGL Grid</span>
        </div>
      </DotShader>
    </div>
  );
}
