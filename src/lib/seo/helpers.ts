import { SEO_CONFIG } from './config';
import type { ComponentCatalogIndex } from '../../types/component';

export interface PageSEOMeta {
  title: string;
  description: string;
  canonical: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  keywords?: string[];
  noindex?: boolean;
  breadcrumbs?: Array<{ name: string; item: string }>;
  structuredData?: Record<string, any> | Array<Record<string, any>>;
}

/**
 * Normalizes a URL path or hash route to a fully qualified, clean canonical URL.
 * Strips duplicate slashes, cleans search query variations, and respects site baseUrl.
 */
export function getCanonicalUrl(pathOrHash = ''): string {
  const base = SEO_CONFIG.siteUrl.replace(/\/+$/, '');
  
  if (!pathOrHash || pathOrHash === '/' || pathOrHash === '#') {
    return `${base}/`;
  }

  // Remove leading '#' or '/'
  let clean = pathOrHash.replace(/^[#/]+/, '');

  // If it has query parameters that are pagination only (e.g. components?page=2), normalize
  if (clean.includes('?')) {
    const [route, search] = clean.split('?');
    const params = new URLSearchParams(search);
    const page = params.get('page');
    if (page && page !== '1') {
      clean = `${route}?page=${page}`;
    } else {
      clean = route;
    }
  }

  // Return clean canonical URL without hash
  return `${base}/${clean}`;
}

/**
 * Formats a page title with the standardized Vantablack UI suffix.
 */
export function formatPageTitle(pageTitle?: string): string {
  if (!pageTitle || pageTitle === SEO_CONFIG.siteName) {
    return SEO_CONFIG.defaultTitle;
  }
  return SEO_CONFIG.titleTemplate.replace('%s', pageTitle);
}

/**
 * Documentation topic definitions and their specific SEO metadata.
 */
export const DOC_TOPICS_SEO: Record<string, { title: string; description: string; keywords: string[] }> = {
  introduction: {
    title: 'Introduction to Vantablack UI — Architecture & Philosophy',
    description: 'Discover Vantablack UI: a modern React component library crafted with Tailwind CSS, Framer Motion, and shadcn/ui principles for fluid, high-performance UI.',
    keywords: ['Vantablack UI introduction', 'React UI library', 'Framer Motion components', 'Tailwind CSS system', 'Modern web components'],
  },
  'quick-start': {
    title: 'Quick Start Guide — Vantablack UI',
    description: 'Get started with Vantablack UI in minutes. Learn how to install dependencies, copy components via CLI or registry, and integrate motion tokens into your project.',
    keywords: ['Vantablack UI installation', 'Quick start', 'CLI setup', 'React setup', 'Tailwind CSS config'],
  },
  architecture: {
    title: 'Architecture & Design Tokens — Vantablack UI',
    description: 'Deep dive into Vantablack UI design system architecture, monochrome color tokens, typography scales, elevation surfaces, and spring physics tokens.',
    keywords: ['Design tokens', 'Vantablack UI architecture', 'Spring physics', 'Monochrome design system', 'UI token specification'],
  },
  collaboration: {
    title: 'Collaboration & Contribution Guide — Vantablack UI',
    description: 'Learn how to build, test, document, and contribute new components to Vantablack UI using automated registry generation and design tokens.',
    keywords: ['Contribute to Vantablack UI', 'Component creation', 'Registry generator', 'UI development workflow'],
  },
  seo: {
    title: 'Automated SEO & Audit System — Vantablack UI',
    description: 'Explore Vantablack UI automated SEO engine: single source of truth metadata, dynamic sitemaps, canonicals, schema.org JSON-LD, and 44-point CLI health audit.',
    keywords: ['Vantablack UI SEO', 'Automated SEO', 'Schema.org JSON-LD', 'Dynamic Sitemap', 'SEO health audit', 'React SEO'],
  },
};

/**
 * Generates SEO metadata for any documentation topic.
 */
export function getDocTopicSEO(topicId = 'introduction'): PageSEOMeta {
  const topic = DOC_TOPICS_SEO[topicId] || DOC_TOPICS_SEO.introduction;
  const canonical = getCanonicalUrl(`docs/${topicId}`);

  return {
    title: topic.title,
    description: topic.description,
    canonical,
    ogTitle: topic.title,
    ogDescription: topic.description,
    ogType: 'article',
    keywords: [...topic.keywords, ...SEO_CONFIG.keywords],
    breadcrumbs: [
      { name: 'Vantablack UI', item: SEO_CONFIG.siteUrl },
      { name: 'Documentation', item: getCanonicalUrl('docs') },
      { name: topic.title.split('—')[0].trim(), item: canonical },
    ],
  };
}

/**
 * Generates metadata for the Anti-Slop UI skill page.
 */
export function getSkillPageSEO(): PageSEOMeta {
  const title = 'Anti-Slop UI — A Design Skill for AI Coding Agents | Vantablack UI';
  const description =
    'A design skill for AI coding agents that helps build interfaces with intention, consistency, and personality. Install Anti-Slop UI with the Skills CLI.';
  const canonical = getCanonicalUrl('skill');

  return {
    title,
    description,
    canonical,
    ogTitle: title,
    ogDescription: description,
    ogType: 'website',
    keywords: [
      'Anti-Slop UI',
      'AI coding agent skill',
      'design skill',
      'Claude Code skill',
      'Codex skill',
      'Cursor skill',
      ...SEO_CONFIG.keywords,
    ],
    breadcrumbs: [
      { name: 'Vantablack UI', item: SEO_CONFIG.siteUrl },
      { name: 'Anti-Slop UI', item: canonical },
    ],
  };
}

function getComponentSEOTitle(componentName: string): string {
  const candidates = [
    `${componentName} React Component Library for Tailwind CSS | Vantablack UI`,
    `${componentName} React Component Library for Tailwind UI | Vantablack UI`,
    `${componentName} React Component for Tailwind CSS | Vantablack UI`,
    `${componentName} React Component for Tailwind UI | Vantablack UI`,
    `${componentName} Component for React Apps with Tailwind CSS | Vantablack UI`,
    `${componentName} Component for React Apps | Vantablack UI`,
    `${componentName} Component for Tailwind UI | Vantablack UI`,
    `${componentName} React UI Component | Tailwind CSS | Vantablack UI`,
    `${componentName} React UI Component for Apps | Vantablack UI`,
    `${componentName} React UI Component | Vantablack UI`,
    `${componentName} Component | Tailwind UI | Vantablack UI`,
  ];

  const title = candidates.find((candidate) => candidate.length >= 50 && candidate.length <= 60);
  if (title) return title;

  const suffix = ' React UI Component | Vantablack UI';
  const availableNameLength = 60 - suffix.length;
  const shortenedName = `${componentName.slice(0, availableNameLength - 1).trimEnd()}…`;
  return `${shortenedName}${suffix}`;
}

function getComponentSEODescription(description: string): string {
  let normalized = description.replace(/\s+/g, ' ').trim();

  const usefulAdditions = [
    ' Live preview.',
    ' Copy-ready React source.',
    ' Built for React apps.',
  ];
  let additionIndex = 0;
  while (normalized.length < 140 && additionIndex < usefulAdditions.length) {
    normalized += usefulAdditions[additionIndex];
    additionIndex += 1;
  }

  if (normalized.length <= 160) return normalized;

  const maxContentLength = 159;
  const lastWordBoundary = normalized.lastIndexOf(' ', maxContentLength);
  const cutAt = lastWordBoundary >= 140 ? lastWordBoundary : maxContentLength;
  return `${normalized.slice(0, cutAt).trimEnd()}…`;
}

/**
 * Generates SEO metadata for any Vantablack UI component.
 * Accepts the lightweight ComponentCatalogIndex type so that
 * metadata can be computed without loading the full component catalog.
 */
export function getComponentSEO(component: ComponentCatalogIndex): PageSEOMeta {
  const compTitle = getComponentSEOTitle(component.name);
  const canonical = getCanonicalUrl(`components/${component.id}`);
  const sourceDescription =
    component.description ||
    `A responsive, accessible React ${component.name.toLowerCase()} component from Vantablack UI with customizable styles, states, and spring physics animations.`;
  const description = getComponentSEODescription(sourceDescription);

  const keywords = Array.from(
    new Set([
      `${component.name} component`,
      `React ${component.name.toLowerCase()}`,
      `${component.category} component`,
      ...component.badges,
      'Framer Motion',
      'Tailwind CSS',
      'Vantablack UI',
    ])
  );

  return {
    title: compTitle,
    description,
    canonical,
    ogTitle: compTitle,
    ogDescription: description,
    ogType: 'website',
    keywords,
    breadcrumbs: [
      { name: 'Vantablack UI', item: SEO_CONFIG.siteUrl },
      { name: 'Components', item: getCanonicalUrl('components') },
      { name: component.name, item: canonical },
    ],
  };
}

/**
 * Resolves contextually relevant related components for any component.
 * Uses category matching, complementary interaction pairs, and catalog proximity.
 */
export function getRelatedComponents(
  currentComponent: ComponentCatalogIndex,
  allComponents: ComponentCatalogIndex[],
  limit = 4
): ComponentCatalogIndex[] {
  if (!currentComponent || !allComponents || allComponents.length === 0) return [];

  // Complementary pairings map for rich contextual suggestions
  const complementaryCategories: Record<string, string[]> = {
    Buttons: ['Forms', 'Overlays', 'Navigation'],
    Forms: ['Buttons', 'Feedback', 'Overlays', 'Auth'],
    Auth: ['Forms', 'Buttons', 'Feedback'],
    Overlays: ['Buttons', 'Forms', 'Feedback'],
    Navigation: ['Buttons', 'Overlays', 'Motion'],
    Feedback: ['Overlays', 'Forms', 'Motion'],
    Motion: ['Buttons', 'Navigation', 'Feedback'],
  };

  const currentCategory = currentComponent.category;
  const preferredCategories = complementaryCategories[currentCategory] || [];

  // Filter out the current component
  const pool = allComponents.filter((c) => c.id !== currentComponent.id);

  // Score candidate components
  const scored = pool.map((item) => {
    let score = 0;

    // Same category gets strong bonus
    if (item.category === currentCategory) {
      score += 10;
    } else if (preferredCategories.includes(item.category)) {
      score += 5;
    }

    // Common badges / feature tags
    const commonBadges = item.badges.filter((b) => currentComponent.badges.includes(b));
    score += commonBadges.length * 2;

    return { item, score };
  });

  // Sort descending by relevance score
  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((s) => s.item);
}
