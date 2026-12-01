import { Suspense, useState, useEffect, useCallback, useRef } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ComponentDirectory } from './components/sections/ComponentDirectory';
import { CATALOG_INDEX } from './components/registry/catalog-index';
import type { ComponentCatalogIndex } from './types/component';
import { useAnalyticsTracker } from './lib/analytics';
import { useSEO } from './lib/seo';
import { scrollToTop } from './lib/utils';
import { AlertCircle, ArrowLeft, ArrowRight, Grid } from 'lucide-react';
import { lazyWithPreload } from './lib/lazy-preload';
import { claimFocusOnClose, hasOpenModal, openModalLayers } from './lib/modal-stack';
import { focusMainHeading } from './lib/route-focus';

import { HeroSection as HeroSectionComponent } from './components/sections/HeroSection';
import { SponsoredBy } from './components/sponsors/SponsoredBy';
import { trackSponsorCta } from './lib/sponsor-tracking';
import { mcCanvas, mcCrossButton } from './components/layout/mc-chrome';

export const ComponentDetailPage = lazyWithPreload(() => import('./components/docs/ComponentDetailPage'));
export const DocsPage = lazyWithPreload(() => import('./components/docs/DocsPage'));
export const AllComponentsPage = lazyWithPreload(() => import('./components/sections/AllComponentsPage'), 'AllComponentsPage');
export const SponsorsPage = lazyWithPreload(() => import('./components/sponsors/SponsorsPage'), 'SponsorsPage');
export const SponsorSuccessPage = lazyWithPreload(() => import('./components/sponsors/SponsorSuccessPage'), 'SponsorSuccessPage');
export const SkillPage = lazyWithPreload(() => import('./components/skills/SkillPage'), 'SkillPage');
// Site search is imported eagerly: a lazily loaded dialog leaves a window on
// a cold load where Tab moves on while the chunk downloads and the dialog then
// takes focus from wherever the user went (WCAG 2.4.3).
export { SpotlightSearch } from './components/ui/SpotlightSearch';
import { SpotlightSearch } from './components/ui/SpotlightSearch';
export const HeroSection = HeroSectionComponent;

// Fast route lookup uses the lightweight catalog index. Component detail metadata
// loads separately, on demand, for the selected component only.
const COMPONENT_MAP = new Map<string, ComponentCatalogIndex>(
  CATALOG_INDEX.map((c) => [c.id, c])
);

export interface RouteState {
  activeView:
    | 'showcase'
    | 'components'
    | 'docs'
    | 'component-detail'
    | 'component-not-found'
    | 'route-not-found'
    | 'sponsors'
    | 'sponsor-success'
    | 'skill';
  selectedComponent: ComponentCatalogIndex | null;
  invalidComponentSlug: string | null;
  invalidRoutePath: string | null;
  activeDocTopic: string;
  componentPage: number;
}

const DOC_TOPIC_ALIASES: Record<string, string> = {
  contributing: 'collaboration',
};

const DOC_TOPIC_IDS = new Set(['introduction', 'quick-start', 'architecture', 'collaboration', 'seo']);

/**
 * Pure route parser — extracts the initial and active route state synchronously
 * from a given pathname/search string or from window.location.
 * Runs identically on server (SSR/prerender) and client (hydration/navigation).
 */
export function parseRouteFromUrl(pathname?: string, search?: string): RouteState {
  let effectivePath = pathname;
  let effectiveSearch = search;

  if (effectivePath === undefined && typeof window !== 'undefined') {
    effectivePath = window.location.pathname;
    effectiveSearch = window.location.search;

    const rawHash = window.location.hash.replace(/^#\/?/, '');
    if (rawHash.startsWith('components') || rawHash.startsWith('docs') || rawHash.startsWith('all-components')) {
      let migratedPath = '/' + rawHash;
      if (rawHash.includes('?')) {
        const [r, q] = rawHash.split('?');
        migratedPath = '/' + r + (q ? '?' + q : '');
      }
      const [hashPath, query = ''] = migratedPath.slice(1).split('?');
      const normalizedHashPath = hashPath.replace(/\/+$/, '');
      const canonicalHashPath =
        normalizedHashPath === 'all-components' || normalizedHashPath === 'components/page/1'
          ? 'components'
          : normalizedHashPath === 'docs/contributing'
            ? 'docs/collaboration'
            : normalizedHashPath;
      migratedPath = `/${canonicalHashPath}${query ? `?${query}` : ''}`;
      try {
        window.history.replaceState(null, '', migratedPath);
        effectivePath = window.location.pathname;
        effectiveSearch = window.location.search;
      } catch {
        /* ignore */
      }
    }
  }

  const currentPath = effectivePath || '/';
  const currentSearch = effectiveSearch || '';

  let pageFromUrl = 1;
  if (currentSearch) {
    const params = new URLSearchParams(currentSearch);
    const p = parseInt(params.get('page') || '1', 10);
    if (!isNaN(p) && p > 0) pageFromUrl = p;
  }

  const cleanPath = currentPath.replace(/^\/+|\/+$/g, '');

  // 1. All components catalog view: /components, /components/page/:page, or legacy /all-components
  // Match this before component details because /components/page/2 also starts with /components/.
  const pagedComponentsMatch = cleanPath.match(/^components\/page\/(\d+)$/);
  if (cleanPath === 'components' || cleanPath === 'all-components' || pagedComponentsMatch) {
    const routePage = pagedComponentsMatch ? parseInt(pagedComponentsMatch[1], 10) : pageFromUrl;
    return {
      activeView: 'components',
      selectedComponent: null,
      invalidComponentSlug: null,
      invalidRoutePath: null,
      activeDocTopic: 'introduction',
      componentPage: routePage > 0 ? routePage : 1,
    };
  }

  // 2. Dedicated component detail route: /components/:slug
  if (cleanPath.startsWith('components/')) {
    const compSlug = cleanPath.replace(/^components\//, '').split('/')[0];
    const found = COMPONENT_MAP.get(compSlug);
    if (found) {
      return {
        activeView: 'component-detail',
        selectedComponent: found,
        invalidComponentSlug: null,
        invalidRoutePath: null,
        activeDocTopic: 'introduction',
        componentPage: 1,
      };
    } else {
      return {
        activeView: 'component-not-found',
        selectedComponent: null,
        invalidComponentSlug: compSlug,
        invalidRoutePath: currentPath,
        activeDocTopic: 'introduction',
        componentPage: 1,
      };
    }
  }

  // 3. Documentation topics: /docs, /doc, /docs/:topic, /doc/:topic
  if (
    cleanPath === 'docs' ||
    cleanPath === 'doc' ||
    cleanPath.startsWith('docs/') ||
    cleanPath.startsWith('doc/')
  ) {
    const parts = cleanPath.split('/');
    let topic = 'introduction';
    if (parts.length > 1 && parts[1]) {
      const rawTopic = parts[1].toLowerCase();
      topic = DOC_TOPIC_ALIASES[rawTopic] || rawTopic;
    }
    if (!DOC_TOPIC_IDS.has(topic)) {
      return {
        activeView: 'route-not-found',
        selectedComponent: null,
        invalidComponentSlug: null,
        invalidRoutePath: currentPath,
        activeDocTopic: 'introduction',
        componentPage: 1,
      };
    }
    return {
      activeView: 'docs',
      selectedComponent: null,
      invalidComponentSlug: null,
      invalidRoutePath: null,
      activeDocTopic: topic,
      componentPage: 1,
    };
  }

  // 4. Sponsorship pages
  if (cleanPath === 'sponsors') {
    return {
      activeView: 'sponsors',
      selectedComponent: null,
      invalidComponentSlug: null,
      invalidRoutePath: null,
      activeDocTopic: 'introduction',
      componentPage: 1,
    };
  }

  if (cleanPath === 'sponsor/success') {
    return {
      activeView: 'sponsor-success',
      selectedComponent: null,
      invalidComponentSlug: null,
      invalidRoutePath: null,
      activeDocTopic: 'introduction',
      componentPage: 1,
    };
  }

  if (cleanPath === 'skill') {
    return {
      activeView: 'skill',
      selectedComponent: null,
      invalidComponentSlug: null,
      invalidRoutePath: null,
      activeDocTopic: 'introduction',
      componentPage: 1,
    };
  }

  // 5. Default: showcase / homepage (/); every other path is invalid.
  if (cleanPath !== '') {
    return {
      activeView: 'route-not-found',
      selectedComponent: null,
      invalidComponentSlug: null,
      invalidRoutePath: currentPath,
      activeDocTopic: 'introduction',
      componentPage: 1,
    };
  }

  return {
    activeView: 'showcase',
    selectedComponent: null,
    invalidComponentSlug: null,
    invalidRoutePath: null,
    activeDocTopic: 'introduction',
    componentPage: 1,
  };
}

export interface AppProps {
  initialPath?: string;
}

export function App({ initialPath }: AppProps = {}) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLaunchOfferVisible, setIsLaunchOfferVisible] = useState(true);
  const [routeState, setRouteState] = useState<RouteState>(() => {
    return parseRouteFromUrl(initialPath);
  });
  const { activeView, selectedComponent, invalidComponentSlug, invalidRoutePath, activeDocTopic, componentPage } = routeState;
  // Initialize analytics & track page/view changes across the SPA
  useAnalyticsTracker({ activeView, componentPage, activeDocTopic });

  // Dynamic SEO metadata & JSON-LD management
  useSEO({
    activeView,
    componentPage,
    activeDocTopic,
    selectedComponent,
  });

  // Sync state from URL pathname and search params
  const syncUrlState = useCallback(() => {
    setRouteState(parseRouteFromUrl());
  }, []);

  // 2.4.3: after a client-side navigation commits, focus moves to the new
  // page's main heading. Only SPA navigations ask for it (not the initial
  // load), and only a change of path counts: the catalog filter re-asserts
  // /components on every keystroke, and picking the page you are already on
  // is no navigation (a modal then hands focus back to its opener).
  // A navigation started from inside an open modal (search result, phone
  // menu or drawer link) claims focus before that modal closes: the modal
  // skips its opener, and the heading takes focus once the modal has closed
  // and released its inert background. Route focus wins over the opener.
  const routeFocusPending = useRef<{ waitFor: readonly object[]; release: () => void } | null>(null);
  const lastRoutePath = useRef<string | null>(null);
  const cancelRouteFocus = useRef<() => void>(() => {});
  const requestRouteFocus = useCallback(() => {
    if (window.location.pathname === lastRoutePath.current) return;
    routeFocusPending.current?.release();
    const waitFor = openModalLayers();
    routeFocusPending.current = { waitFor, release: waitFor.length > 0 ? claimFocusOnClose() : () => {} };
  }, []);

  const navigate = useCallback(
    (path: string, replace = false) => {
      if (replace) {
        window.history.replaceState(null, '', path);
      } else {
        window.history.pushState(null, '', path);
      }
      requestRouteFocus();
      syncUrlState();
    },
    [syncUrlState, requestRouteFocus]
  );

  useEffect(() => {
    syncUrlState();
    const onPopState = () => {
      requestRouteFocus();
      syncUrlState();
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, [syncUrlState, requestRouteFocus]);

  useEffect(() => {
    const path = window.location.pathname;
    const changed = lastRoutePath.current !== null && lastRoutePath.current !== path;
    lastRoutePath.current = path;
    const pending = routeFocusPending.current;
    routeFocusPending.current = null;
    if (!pending) return;
    if (!changed) {
      pending.release();
      return;
    }
    // Not cancelled by a follow-up same-path update (e.g. a page clamp), only
    // by the next real navigation or by unmount.
    cancelRouteFocus.current();
    cancelRouteFocus.current = focusMainHeading({ waitFor: pending.waitFor, onDone: pending.release });
  }, [routeState]);
  useEffect(() => () => cancelRouteFocus.current(), []);

  // Global ⌘K / Ctrl+K keyboard shortcut. It toggles search, but stands down
  // while another modal dialog (phone menu, catalog or docs drawer, full
  // screen preview) is open: that dialog keeps focus and Escape, and search
  // opens with Ctrl+K once it has closed. One consistent rule, no stacking.
  const isSearchOpenRef = useRef(isSearchOpen);
  isSearchOpenRef.current = isSearchOpen;
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!isSearchOpenRef.current && hasOpenModal()) return;
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Scroll to top instantly whenever the active view changes
  useEffect(() => {
    scrollToTop();
  }, [activeView]);

  const handleSelectComponentById = useCallback(
    (id: string) => {
      const found = COMPONENT_MAP.get(id);
      if (found) {
        navigate(`/components/${found.id}`);
        scrollToTop();
      } else {
        navigate(`/components/${id}`);
        scrollToTop();
      }
    },
    [navigate]
  );

  const handleNavigateAllComponents = useCallback(
    (page = 1) => {
      const newPath = page > 1 ? `/components/page/${page}` : '/components';
      navigate(newPath);
      scrollToTop();
    },
    [navigate]
  );

  const handleNavigateComponents = useCallback(() => {
    const targetPage = componentPage > 1 ? componentPage : 1;
    handleNavigateAllComponents(targetPage);
  }, [handleNavigateAllComponents, componentPage]);

  const handlePageChange = useCallback(
    (page: number) => {
      const newPath = page > 1 ? `/components/page/${page}` : '/components';
      navigate(newPath);
      scrollToTop();
    },
    [navigate]
  );

  const handleNavigateHome = useCallback(() => {
    navigate('/');
    scrollToTop();
  }, [navigate]);

  const handleNavigateSponsors = useCallback(() => {
    navigate('/sponsors');
    scrollToTop();
  }, [navigate]);

  const handleNavigateSkill = useCallback(() => {
    navigate('/skill');
    scrollToTop();
  }, [navigate]);

  const handleNavigateDocs = useCallback(
    (topicId?: string) => {
      const topic = topicId || 'introduction';
      navigate(`/docs/${topic}`);
      scrollToTop();
    },
    [navigate]
  );

  const handleSelectDocTopic = useCallback(
    (topicId: string) => {
      navigate(`/docs/${topicId}`);
      scrollToTop();
    },
    [navigate]
  );

  const handleOpenSearch = useCallback(() => {
    setIsSearchOpen(true);
  }, []);

  return (
    <div
      className={`min-h-screen ${mcCanvas} text-mc-50 font-sans`}
      style={activeView === 'sponsors' || activeView === 'sponsor-success' ? { fontFamily: 'var(--font-body)' } : undefined}
    >
      {activeView === 'showcase' && isLaunchOfferVisible && (
        <div className="relative flex min-h-11 items-center justify-center border-b-2 border-mc-divider bg-mc-900 px-12 py-2 text-center text-base text-mc-gold">
          <a
            href="/sponsors"
            onClick={(event) => {
              trackSponsorCta({ placement: 'home' });
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              handleNavigateSponsors();
            }}
            className="flex items-center justify-center gap-2 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-mc-50 focus-visible:outline-offset-2"
          >
            <span>Launch offer: Sponsor EasyUI for $49 / month</span>
            <ArrowRight className="size-6 shrink-0" aria-hidden="true" />
          </a>
          <button
            type="button"
            aria-label="Hide launch offer"
            title="Hide launch offer"
            onClick={() => setIsLaunchOfferVisible(false)}
            className={`absolute right-2 top-1/2 -translate-y-1/2 ${mcCrossButton}`}
          />
        </div>
      )}

      {/* Navigation */}
      <Navbar
        onOpenSearch={handleOpenSearch}
        onNavigateComponents={handleNavigateComponents}
        onNavigateDocs={() => handleNavigateDocs('introduction')}
        onNavigateHome={handleNavigateHome}
        onNavigateSponsors={handleNavigateSponsors}
        activeView={activeView === 'component-not-found' ? 'components' : activeView === 'route-not-found' ? 'none' : activeView}
      />

      {/* Main View Router */}
      {activeView === 'showcase' ? (
        <main>
          {/* Hero */}
          <HeroSection
            onExplore={handleNavigateComponents}
            onNavigateSkill={handleNavigateSkill}
            onSelectComponent={handleSelectComponentById}
          />
          <SponsoredBy onNavigateSponsors={handleNavigateSponsors} />
          {/* Component Directory */}
          <ComponentDirectory
            onSelectComponent={handleSelectComponentById}
            onNavigateAllComponents={() => handleNavigateAllComponents(1)}
          />
        </main>
      ) : (
        <Suspense fallback={<main className="min-h-[70vh]" aria-busy="true" />}>
          {activeView === 'component-detail' && selectedComponent ? (
            <ComponentDetailPage
              componentId={selectedComponent.id}
              onSelectComponent={handleSelectComponentById}
              onNavigateHome={handleNavigateHome}
              onNavigateComponents={handleNavigateComponents}
              onNavigateDocs={handleNavigateDocs}
            />
          ) : activeView === 'component-not-found' ? (
            <main className="min-h-[70vh] flex items-center justify-center p-6 text-center">
              <div className="mc-popup max-w-md w-full p-2 space-y-5">
                <div className="mc-slot size-12 text-mc-red flex items-center justify-center mx-auto mt-2">
                  <AlertCircle className="size-6" />
                </div>
                <div className="space-y-2">
                  <h1 className="text-2xl font-normal text-mc-50">Component Not Found</h1>
                  <p className="text-base text-mc-300">
                    No component exists matching{' '}
                    <code className="bg-mc-800 px-1 text-mc-red break-all">
                      /components/{invalidComponentSlug || 'unknown'}
                    </code>
                    . It may have been moved or renamed.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleNavigateComponents}
                    className="mc-button mc-button-colored flex h-[52px] items-center justify-center gap-2 px-[10px] text-base"
                  >
                    <Grid className="size-6" />
                    <span>Browse Components</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNavigateHome}
                    className="mc-button mc-button-general flex h-[52px] items-center justify-center gap-2 px-[10px] text-base"
                  >
                    <ArrowLeft className="size-6" />
                    <span>Go Home</span>
                  </button>
                </div>
              </div>
            </main>
          ) : activeView === 'route-not-found' ? (
            <main className="min-h-[70vh] flex items-center justify-center p-6 text-center">
              <div className="mc-popup max-w-md w-full p-2 space-y-5">
                <div className="mc-slot size-12 text-mc-red flex items-center justify-center mx-auto mt-2">
                  <AlertCircle className="size-6" />
                </div>
                <div className="space-y-2">
                  <h1 className="text-2xl font-normal text-mc-50">Page Not Found</h1>
                  <p className="text-base text-mc-300">
                    No EasyUI page exists at{' '}
                    <code className="bg-mc-800 px-1 text-mc-red break-all">
                      {invalidRoutePath || 'this URL'}
                    </code>
                    .
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  <button type="button" onClick={handleNavigateComponents} className="mc-button mc-button-colored flex h-[52px] items-center justify-center gap-2 px-[10px] text-base">
                    <Grid className="size-6" />
                    <span>Browse Components</span>
                  </button>
                  <button type="button" onClick={handleNavigateHome} className="mc-button mc-button-general flex h-[52px] items-center justify-center gap-2 px-[10px] text-base">
                    <ArrowLeft className="size-6" />
                    <span>Go Home</span>
                  </button>
                </div>
              </div>
            </main>
          ) : activeView === 'docs' ? (
            <DocsPage
              activeTopic={activeDocTopic}
              onSelectTopic={handleSelectDocTopic}
              onNavigateHome={handleNavigateHome}
              onNavigateComponents={handleNavigateComponents}
            />
          ) : activeView === 'sponsors' ? (
            <SponsorsPage />
          ) : activeView === 'sponsor-success' ? (
            <SponsorSuccessPage onNavigateHome={handleNavigateHome} />
          ) : activeView === 'skill' ? (
            <SkillPage />
          ) : activeView === 'components' ? (
            <AllComponentsPage
              currentPage={componentPage}
              onPageChange={handlePageChange}
              onSelectComponent={handleSelectComponentById}
              onNavigateHome={handleNavigateHome}
              onNavigateDocs={() => handleNavigateDocs('introduction')}
            />
          ) : null}
        </Suspense>
      )}

      {/* Footer */}
      <Footer
        onNavigateHome={handleNavigateHome}
        onNavigateComponents={handleNavigateComponents}
        onNavigateDocs={() => handleNavigateDocs('introduction')}
        onNavigateSponsors={handleNavigateSponsors}
        onNavigateSkill={handleNavigateSkill}
      />

      {/* Global Spotlight Search (⌘K) */}
      {isSearchOpen && (
        <SpotlightSearch
          open={isSearchOpen}
          onOpenChange={setIsSearchOpen}
          onSelectComponent={handleSelectComponentById}
          onNavigateDocs={handleNavigateDocs}
        />
      )}
    </div>
  );
}

export default App;
