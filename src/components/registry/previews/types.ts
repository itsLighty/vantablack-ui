import React from 'react';
import type { ComponentCatalogIndex, VantablackComponentEntry } from '../../../types/component';

export type PreviewType = 'interactive' | 'lightweight' | 'static' | 'deferred';

export interface ComponentPreviewProps {
  component: ComponentCatalogIndex | VantablackComponentEntry;
  isHovered?: boolean;
  isInViewport?: boolean;
  /**
   * True while the site-wide "Pause animations" setting (or live
   * prefers-reduced-motion) is on: the thumbnail must hold a still frame.
   * `isInViewport` is also false then, so viewport-paused previews freeze too.
   */
  motionPaused?: boolean;
}

export interface ComponentPreviewMetadata {
  type?: PreviewType;
  requiresPointer?: boolean;
  heavyAnimation?: boolean;
  description?: string;
  [key: string]: unknown;
}

export interface ComponentPreviewDefinition {
  id: string;
  componentId: string;
  aliases?: string[];
  load: () => Promise<{ default: React.ComponentType<ComponentPreviewProps> }>;
  fallback?: React.ComponentType<ComponentPreviewProps> | React.ReactNode;
  metadata?: ComponentPreviewMetadata;
}
