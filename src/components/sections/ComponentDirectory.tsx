import React, { useMemo } from 'react';
import { Container } from '../layout/Container';
import { CATALOG_INDEX } from '../registry/catalog-index';
import { ArrowRight } from 'lucide-react';
import { ComponentCard } from '../common/ComponentCard';
import { getFeaturedComponents, isComponentNew } from '../../lib/components';
import { mcButton, mcButtonGeneral } from '../layout/mc-chrome';
import { cn } from '../../lib/utils';
import { MotionPauseToggle } from '../../lib/motion-pause';

export interface ComponentDirectoryProps {
  onSelectComponent: (id: string) => void;
  onNavigateAllComponents?: () => void;
}

/**
 * Homepage component showcase — displays the 9 curated featured components.
 *
 * Featured components are determined by `featured: true` in the registry,
 * ordered by FEATURED_COMPONENT_IDS in lib/components.ts.
 *
 * No pagination on the homepage — all 9 are rendered at once.
 * The All Components page (AllComponentsPage.tsx) is completely unchanged.
 */
export const ComponentDirectory: React.FC<ComponentDirectoryProps> = ({
  onSelectComponent,
  onNavigateAllComponents,
}) => {
  const featuredComponents = useMemo(() => getFeaturedComponents(CATALOG_INDEX), []);

  return (
    <section id="components-directory" className="pt-4 sm:pt-6 lg:pt-8 pb-16 sm:pb-20 lg:pb-24">
      <Container size="xl">
        {/* WCAG 2.2.2: the animated thumbnails below follow this setting. */}
        <div className="mb-4 flex justify-end sm:mb-6">
          <MotionPauseToggle />
        </div>

        {/* Featured Components Grid — no pagination */}
        <div className="grid grid-cols-1 sm:grid-cols-[repeat(2,round(down,calc((100%_-_24px)/2),2px))] lg:grid-cols-[repeat(3,round(down,calc((100%_-_48px)/3),2px))] gap-4 sm:gap-6">
          {featuredComponents.map((comp) => (
            <ComponentCard
              key={comp.id}
              component={comp}
              isNew={isComponentNew(comp)}
              onSelect={onSelectComponent}
            />
          ))}
        </div>

        {/* View all components — text-led, centered */}
        {onNavigateAllComponents && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={onNavigateAllComponents}
              className={cn(mcButton, mcButtonGeneral, 'w-full max-w-[400px]')}
            >
              <span>View all components</span>
              <ArrowRight className="size-6" />
            </button>
          </div>
        )}
      </Container>
    </section>
  );
};
