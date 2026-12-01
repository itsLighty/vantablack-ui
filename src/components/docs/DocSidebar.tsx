import React from 'react';
import {
  BookOpen,
  Terminal,
  Cpu,
  GitPullRequest,
  Search,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { mcRail, mcRow, mcRowHeader, mcRowSelected } from '../layout/mc-chrome';

export interface DocSidebarProps {
  activeTopic: string;
  onSelectTopic: (topicId: string) => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface NavSection {
  group: string;
  items: NavItem[];
}

/** Docs topics as an Ore nav rail: grouped 40px rows, current page on #392a32. */
export const DocSidebar: React.FC<DocSidebarProps> = ({
  activeTopic,
  onSelectTopic,
}) => {
  const docNavSections: NavSection[] = [
    {
      group: 'Getting Started',
      items: [
        { id: 'introduction', label: 'Introduction', icon: BookOpen },
        { id: 'quick-start', label: 'Quick Start', icon: Terminal },
      ],
    },
    {
      group: 'Architecture & Engine',
      items: [
        { id: 'architecture', label: 'Registry Architecture', icon: Cpu },
        { id: 'seo', label: 'Automated SEO System', icon: Search },
        { id: 'collaboration', label: 'Contributing Guide', icon: GitPullRequest },
      ],
    },
  ];

  return (
    <aside className="w-full lg:w-72 shrink-0 flex flex-col select-none">
      <span className="text-base text-mc-heading mb-3">Documentation</span>

      <nav aria-label="Documentation topics" className={mcRail}>
        {docNavSections.map((section) => (
          <div key={section.group} className="flex flex-col pb-4 last:pb-0">
            <h4 className={cn(mcRowHeader, 'font-normal')}>{section.group}</h4>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTopic === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTopic(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(mcRow, isActive && mcRowSelected)}
                >
                  <Icon className="size-6 shrink-0" />
                  <span className="min-w-0 [overflow-wrap:anywhere]">{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
};
