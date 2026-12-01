/**
 * Vantablack UI — Global SEO Configuration
 * Central single source of truth for site metadata, Open Graph, Twitter/X, and indexing policies.
 */

export const SEO_CONFIG = {
  siteName: 'Vantablack UI',
  titleTemplate: '%s — Vantablack UI',
  defaultTitle: 'Vantablack UI: Minecraft Ore UI Components for React & Tailwind',
  defaultDescription:
    'Open-source Minecraft Ore UI components for React and Tailwind in a plum and gold palette, with live demos, TypeScript source, and shadcn registry installs.',
  componentsTitle: 'React Component Library: Tailwind UI Components | Vantablack UI',
  componentsDescription:
    "Explore Vantablack UI's open-source React component library with copy-paste Tailwind components, live demos, TypeScript source, and shadcn registry installs.",
  siteUrl: 'https://ui.vantablack4.com',
  ogImage: 'https://ui.vantablack4.com/vantablack-ui-og.webp',
  ogImageType: 'image/webp',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'Vantablack UI — Minecraft Ore UI components for React.',
  twitterCard: 'summary_large_image',
  /** Optional X/Twitter handle; twitter:site is omitted while this is empty. */
  twitterHandle: '',
  author: 'Vantablack',
  repository: 'https://github.com/itsLighty/vantablack-ui',
  locale: 'en_US',
  themeColor: '#120c10',
  keywords: [
    'React components',
    'UI library',
    'Framer Motion',
    'Tailwind CSS',
    'Accessible UI',
    'Design System',
    'Animation components',
    'shadcn/ui compatible',
    'Modern React UI',
    'Interactive components',
    'Vantablack UI'
  ],
  robots: {
    index: true,
    follow: true,
    maxSnippet: -1,
    maxImagePreview: 'large',
    maxVideoPreview: -1,
  },
  routes: {
    home: '/',
    components: '/components',
    docs: '/docs',
    docsIntro: '/docs/introduction',
    docsQuickStart: '/docs/quick-start',
    docsArchitecture: '/docs/architecture',
    docsCollaboration: '/docs/collaboration',
    docsSEO: '/docs/seo',
    skill: '/skill',
  }
} as const;

export type SEOConfig = typeof SEO_CONFIG;
