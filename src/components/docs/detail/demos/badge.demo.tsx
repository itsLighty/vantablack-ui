import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { DEMO_COMPONENTS } from '../demo-registry';
const { Badge } = DEMO_COMPONENTS;

export const BadgeDemo: React.FC = () => {
  const [count, setCount] = useState(3);
  const [tags, setTags] = useState(['Next.js', 'Framer Motion', 'Tailwind', 'Vantablack UI']);

  return (
    <div className="flex flex-col items-center justify-center gap-5 p-4 w-full max-w-xl">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Badge tone="success" dot pulse>Live status</Badge>
        <Badge variant="outline" tone="warning">Beta release</Badge>
        <Badge variant="soft" tone="neutral">Standard</Badge>
      </div>

      <div className="mc-popup flex items-center gap-3 p-1">
        <button
          type="button"
          aria-label="Decrease"
          onClick={() => setCount((c) => Math.max(0, c - 1))}
          className="mc-button grid size-11 place-items-center text-base"
        >
          -
        </button>
        <Badge variant="solid" tone="danger">{count}</Badge>
        <button
          type="button"
          aria-label="Increase"
          onClick={() => setCount((c) => c + 1)}
          className="mc-button grid size-11 place-items-center text-base"
        >
          +
        </button>
      </div>

      <div className="mc-popup w-full p-2 flex flex-col items-center gap-3">
        <p className="text-base text-mc-300 text-center">Removable chips (with exit animations):</p>
        <div className="flex flex-wrap gap-2 justify-center">
          <AnimatePresence>
            {tags.map((tag) => (
              <Badge
                key={tag}
                layout
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                onRemove={() => setTags((prev) => prev.filter((t) => t !== tag))}
              >
                {tag}
              </Badge>
            ))}
          </AnimatePresence>
        </div>
        {tags.length === 0 && (
          <button
            type="button"
            onClick={() => setTags(['Next.js', 'Framer Motion', 'Tailwind', 'Vantablack UI'])}
            className="mc-button mc-button-general h-[44px] px-3 text-base"
          >
            Reset tags
          </button>
        )}
      </div>
    </div>
  );
};

export default BadgeDemo;
