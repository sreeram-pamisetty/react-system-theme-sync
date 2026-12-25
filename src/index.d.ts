export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export interface UseSystemThemeOptions {
  /** Key used in localStorage (default: 'theme') */
  storageKey?: string;
  /** Initial fallback theme when no preference is stored (default: 'system') */
  defaultTheme?: ThemeMode;
  /** @deprecated Use defaultTheme instead. If both are provided, defaultTheme takes precedence. */
  defaultMode?: ThemeMode;
  /** HTML attribute set on <html> element; pass null/empty string to disable (default: 'data-theme') */
  attribute?: string | null;
  /** Toggle 'light' / 'dark' classes on <html> for Tailwind CSS (default: false) */
  useClass?: boolean;
  /** Sync theme updates across open browser tabs via storage events (default: true) */
  syncTabs?: boolean;
}

export interface ThemeInitScriptOptions {
  /** Key used in localStorage (default: 'theme') */
  storageKey?: string;
  /** Initial fallback theme when no preference is stored (default: 'system') */
  defaultTheme?: ThemeMode;
  /** HTML attribute set on <html> element; pass null/empty string to disable (default: 'data-theme') */
  attribute?: string | null;
  /** Toggle 'light' / 'dark' classes on <html> for Tailwind CSS (default: false) */
  useClass?: boolean;
}

export interface UseSystemThemeReturn {
  /** Current user-selected mode ('light' | 'dark' | 'system') */
  theme: ThemeMode;
  /** @deprecated Use theme instead. */
  mode: ThemeMode;
  /** Actual active theme ('light' | 'dark') */
  resolvedTheme: ResolvedTheme;
  /** Current OS preference ('light' | 'dark') */
  systemTheme: ResolvedTheme;
  /** Update the active theme and persist to localStorage */
  setTheme: (theme: ThemeMode | ((prev: ThemeMode) => ThemeMode)) => void;
  /** @deprecated Use setTheme instead. */
  setMode: UseSystemThemeReturn['setTheme'];
  /** Toggle between 'light' and 'dark' based on resolvedTheme */
  toggleTheme: () => void;
  /** Convenience boolean: true when resolvedTheme === 'dark' */
  isDark: boolean;
  /** True after client-side mount; useful for avoiding SSR hydration mismatches */
  isHydrated: boolean;
}

export declare function getThemeInitScript(options?: ThemeInitScriptOptions): string;
export declare function useSystemTheme(options?: UseSystemThemeOptions): UseSystemThemeReturn;
export default useSystemTheme;