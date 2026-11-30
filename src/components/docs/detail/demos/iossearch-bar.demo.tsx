import React, { useState } from 'react';
import { DEMO_COMPONENTS } from '../demo-registry';
const { IOSSearchBar } = DEMO_COMPONENTS;

export const IOSSearchBarShowcase: React.FC = () => {
  const [query, setQuery] = useState('');

  return (
    <div className="py-12 px-4 w-full flex flex-col items-center justify-center gap-4">
      <div className="mc-popup p-2 w-[420px] max-w-full flex flex-col items-center gap-4">
        <IOSSearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search telemetry..."
          collapsedWidth="300px"
          expandedWidth="380px"
        />
        <span className="text-base text-mc-300 text-center max-w-[340px]">
          {query ? `Active query: "${query}"` : 'Focus pill to test spring expansion (or press ⌘K)'}
        </span>
      </div>
    </div>
  );
};

export default IOSSearchBarShowcase;
