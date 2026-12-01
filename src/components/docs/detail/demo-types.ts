import type { ComponentType } from 'react';
import type { VantablackComponentEntry } from '../../../types/component';

export interface DemoProps {
  component: VantablackComponentEntry;
  demoKey: number;
  inlineDemos: InlineDemoComponents;
}


export type InlineDemoComponents = Record<string, ComponentType<any>>;

export interface DemoRenderArgs {
  component: VantablackComponentEntry;
  demoKey: number;
  inlineDemos: InlineDemoComponents;
}
