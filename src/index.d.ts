export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export interface SystemThemeOptions {
  storageKey?: string;
  attribute?: string;
  useClass?: boolean;
  defaultMode?: ThemeMode;
}

export interface SystemThemeResult {
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

export function useSystemTheme(options?: SystemThemeOptions): SystemThemeResult;