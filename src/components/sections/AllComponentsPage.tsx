import React, { useState, useMemo, useEffect } from 'react';
import { Container } from '../layout/Container';
import { CATALOG_INDEX } from '../registry/catalog-index';
import type { ComponentCategory } from '../../types/component';
import { Search } from 'lucide-react';
import { ComponentCard } from '../common/ComponentCard';
import { ComponentPagination } from '../common/ComponentPagination';
import { InspirationNote } from '../common/InspirationNote';
import {
  getSortedComponents,
  isComponentNew,
  getPaginatedComponents,
  ITEMS_PER_PAGE,
} from '../../lib/components';
import { cn } from '../../lib/utils';
import { MotionPauseToggle } from '../../lib/motion-pause';
import { mcButton, mcButtonCta, mcButtonGeneral, mcEyebrow, mcLink, mcRail, mcSearchField } from '../layout/mc-chrome';

export interface AllComponentsPageProps {
  currentPage: number;
  onPageChange: (page: number) => void;
  onSelectComponent: (id: string) => void;
  onNavigateHome: () => void;
  onNavigateDocs: () => void;
}

export const AllComponentsPage: React.FC<AllComponentsPageProps> = ({
  currentPage,
  onPageChange,
  onSelectComponent,
  onNavigateHome,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ComponentCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Sync category filter from query params after mount/hydration
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get('category');
      const validCategories: ComponentCategory[] = [
        'All',
        'Recent',
        'Motion',
        'Buttons',
        'Navigation',
        'Feedback',
        'Overlays',
        'Forms',
        'Auth',
      ];
      if (cat && validCategories.includes(cat as ComponentCategory)) {
        setSelectedCategory(cat as ComponentCategory);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const categories: ComponentCategory[] = [
    'All',
    'Recent',
    'Motion',
    'Buttons',
    'Navigation',
    'Feedback',
    'Overlays',
    'Forms',
    'Auth',
  ];

  // 1. Sort all components by createdAt DESC
  const allSortedComponents = useMemo(() => {
    return getSortedComponents(CATALOG_INDEX);
  }, []);

  // 2. Filter by category & search query
  const filteredComponents = useMemo(() => {
    return allSortedComponents.filter((comp) => {
      const isRecent =
        isComponentNew(comp) ||
        comp.badges?.some((b) => b.toLowerCase() === 'new');

      const matchCategory =
        selectedCategory === 'All'
          ? true
          : selectedCategory === 'Recent'
          ? isRecent
          : comp.category === selectedCategory;

      const matchSearch =
        comp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comp.badges.some((b) => b.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCategory && matchSearch;
    });
  }, [allSortedComponents, selectedCategory, searchQuery]);

  // 4. Calculate pagination
  const pagination = useMemo(() => {
    return getPaginatedComponents(filteredComponents, currentPage, ITEMS_PER_PAGE);
  }, [filteredComponents, currentPage]);

  // Scroll to top immediately when mounting AllComponentsPage or changing page
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [currentPage]);

  // Ensure current page is valid when filters change
  useEffect(() => {
    if (currentPage > pagination.totalPages && pagination.totalPages > 0) {
      onPageChange(1);
    }
  }, [pagination.totalPages, currentPage, onPageChange]);

  const handleCategoryChange = (cat: ComponentCategory) => {
    setSelectedCategory(cat);
    const searchParams = new URLSearchParams(window.location.search);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    searchParams.delete('page');
    const newQuery = searchParams.toString();
    const newPath = newQuery ? `/components?${newQuery}` : '/components';
    window.history.replaceState(null, '', newPath);
    onPageChange(1);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    onPageChange(1);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  return (
    <main className="min-h-screen text-mc-50 pt-8 sm:pt-12 pb-24">
      <Container size="xl">
        {/* Breadcrumb — quiet, no border */}
        <div className="flex items-center gap-2 mb-8 sm:mb-10 text-base text-mc-300">
          <button
            onClick={onNavigateHome}
            className={mcLink}
          >
            Vantablack UI
          </button>
          <span aria-hidden className="text-mc-400">/</span>
          <span className="text-mc-50">All components</span>
        </div>

        {/* Section header — eyebrow + headline + short directory introduction */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <span className={mcEyebrow}>
              Directory
            </span>
            <h1 className="mt-3 text-2xl font-normal text-mc-50">
              <span className="md:block">React Component Library</span>{" "}
              <span className="md:block">with Copy Paste UI</span>
            </h1>
            <p className="mt-4 text-base text-mc-300 max-w-xl">
              {allSortedComponents.length} components to explore. Copy accessible, typed React UI into your project through the shadcn registry. Browse live demos, review Tailwind styles, and install only what you need.
            </p>
          </div>

          {/* Search Bar — simplified */}
          <div className="flex flex-col items-start md:items-end gap-3 w-full md:w-auto">
            <InspirationNote />
            <MotionPauseToggle />
            <div className="relative w-full md:w-72">
              <Search className="z-10 size-6 text-mc-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search..."
                aria-label="Search components"
                className={cn(mcSearchField, 'pl-11')}
              />
            </div>
          </div>
        </div>

        {/* Category filter: Ore horizontal navbar, 54px tabs joined at one unit; the current one sinks into #2a1d24 */}
        <div className="relative mb-8 sm:mb-10">
          <div className="flex items-end overflow-x-auto scrollbar-none p-[2px]">
            {categories.map((cat, i) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                aria-pressed={selectedCategory === cat}
                className={cn(
                  'mc-tab relative flex h-[54px] min-w-28 shrink-0 items-center justify-center px-4 text-base whitespace-nowrap cursor-pointer focus-visible:z-10',
                  i > 0 && '-ml-[2px]',
                  selectedCategory === cat && 'mc-tab-selected z-[1]'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Filter result, announced politely (4.1.3): always mounted, so the
            count or the empty message is read when the filters change. */}
        <p role="status" className="sr-only">
          {filteredComponents.length === 0
            ? selectedCategory === 'Recent'
              ? 'No recent components available.'
              : 'No components found matching your search.'
            : `${filteredComponents.length} ${filteredComponents.length === 1 ? 'component' : 'components'} found.`}
        </p>

        {/* Components Grid */}
        {filteredComponents.length === 0 ? (
          <div className={cn(mcRail, 'py-24 text-center px-5')}>
            {selectedCategory === 'Recent' ? (
              <div className="space-y-3 max-w-md mx-auto">
                <p className="text-base text-mc-300">
                  No recent components available at the moment. Check out all components on the components page.
                </p>
                <div className="flex items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setSearchQuery('');
                      onPageChange(1);
                    }}
                    className={cn(mcButton, mcButtonCta)}
                  >
                    View all components
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 max-w-md mx-auto">
                <p className="text-base text-mc-300">No components found matching your search.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                    onPageChange(1);
                  }}
                  className={cn(mcButton, mcButtonGeneral, 'mt-2')}
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {pagination.items.map((comp) => (
                <ComponentCard
                  key={comp.id}
                  component={comp}
                  isNew={isComponentNew(comp)}
                  onSelect={onSelectComponent}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="mt-12 sm:mt-16">
              <ComponentPagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={(page) => {
                  onPageChange(page);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </div>
          </>
        )}
      </Container>
    </main>
  );
};
