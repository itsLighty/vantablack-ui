import { DynamicIsland } from '../../../ui/DynamicIsland';
import type { ComponentPreviewProps } from '../types';

export default function DynamicIslandPreview({ isHovered = false }: ComponentPreviewProps) {
  return (
    <div className="h-56 flex flex-col items-center justify-center p-4">
      <DynamicIsland
        state={isHovered ? 'expanded' : 'collapsed'}
        name="Suraj Maurya"
        greeting="Hi, I'm Suraj"
        role="Frontend Developer"
        statusText="Online"
        description="Building thoughtful interfaces with React and Next.js."
        socials={{
          github: 'https://github.com/Surajmaurya1',
          x: 'https://x.com',
          linkedin: 'https://linkedin.com',
          email: 'mailto:suraj@example.com',
        }}
      />
      <span className="mt-4 text-base text-[#dcd1bc] select-none">
        Hover to expand • Click to interact
      </span>
    </div>
  );
}
