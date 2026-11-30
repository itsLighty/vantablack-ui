import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { mcButton, mcButtonGeneral } from '../layout/mc-chrome';

export interface DocPaginationProps {
  currentTopic: string;
  onNavigateTopic: (topicId: string) => void;
}

interface DocNavEntry {
  id: string;
  title: string;
  category: string;
}

const DOC_ORDER: DocNavEntry[] = [
  { id: 'introduction', title: 'Introduction & Vision', category: 'Getting Started' },
  { id: 'quick-start', title: 'Quick Start & Setup', category: 'Getting Started' },
  { id: 'architecture', title: 'Registry Architecture', category: 'Architecture & Engine' },
  { id: 'seo', title: 'Automated SEO System', category: 'Architecture & Engine' },
  { id: 'collaboration', title: 'Contributing Guide', category: 'Architecture & Engine' },
];

/** Previous / next topic as a pair of stone Ore buttons. */
export const DocPagination: React.FC<DocPaginationProps> = ({
  currentTopic,
  onNavigateTopic,
}) => {
  const currentIndex = DOC_ORDER.findIndex((item) => item.id === currentTopic);
  const prevDoc = currentIndex > 0 ? DOC_ORDER[currentIndex - 1] : null;
  const nextDoc = currentIndex < DOC_ORDER.length - 1 ? DOC_ORDER[currentIndex + 1] : null;

  if (!prevDoc && !nextDoc) return null;

  return (
    <nav aria-label="Documentation Pagination" className="pt-8 select-none">
      <div className="mc-separator-top mb-8" aria-hidden="true" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {prevDoc ? (
          <button onClick={() => onNavigateTopic(prevDoc.id)} className={cn(mcButton, mcButtonGeneral, 'w-full justify-start')}>
            <ArrowLeft className="size-6 shrink-0" />
            <span className="truncate">{prevDoc.title}</span>
          </button>
        ) : (
          <div className="hidden sm:block" />
        )}

        {nextDoc && (
          <button onClick={() => onNavigateTopic(nextDoc.id)} className={cn(mcButton, mcButtonGeneral, 'w-full justify-end')}>
            <span className="truncate">{nextDoc.title}</span>
            <ArrowRight className="size-6 shrink-0" />
          </button>
        )}
      </div>
    </nav>
  );
};
