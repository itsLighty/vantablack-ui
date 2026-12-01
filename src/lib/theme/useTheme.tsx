import { createContext, useContext, useEffect } from 'react';
import type { ReactNode } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'vantablack-ui-theme';

function applyTheme(theme: Theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  root.style.colorScheme = theme;
}

export interface ThemeContextValue {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children?: ReactNode;
  /** Optional initial theme override; useful for tests / Storybook. */
  initialTheme?: Theme;
}

/**
 * ThemeProvider — single source of truth for the page-level light/dark theme.
 *
 * Place this once near the top of the React tree. Every `useTheme()` consumer
 * will read from this context, so toggling the theme from any one consumer
 * instantly re-renders every other consumer (no more stale `theme === 'dark'`
 * branches that only update on a hard refresh).
 */
export function ThemeProvider({ children }: ThemeProviderProps): React.ReactElement {
  // Ore Dark (Minecraft) fork: the UI only exists in one theme. The provider
  // keeps its API so every `useTheme()` consumer works unchanged, but the theme
  // is pinned to dark and setters are no-ops.
  useEffect(() => {
    applyTheme('dark');
    try {
      window.localStorage.setItem(STORAGE_KEY, 'dark');
    } catch {
      /* ignore */
    }
  }, []);

  return <ThemeContext.Provider value={DEFAULT_THEME_CONTEXT}>{children}</ThemeContext.Provider>;
}

const DEFAULT_THEME_CONTEXT: ThemeContextValue = {
  theme: 'dark',
  setTheme: () => {},
  toggleTheme: () => {},
};

/**
 * useTheme — read the current theme and (optionally) toggle it.
 *
 * Reads from <ThemeProvider> context if present, or falls back to a default dark
 * theme context when rendered outside a provider (e.g. in isolated unit tests).
 */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  return ctx ?? DEFAULT_THEME_CONTEXT;
}

