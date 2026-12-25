import useSystemTheme, {
  getThemeInitScript,
  useSystemTheme as namedUseSystemTheme,
  type ThemeInitScriptOptions,
  type ThemeMode,
  type ResolvedTheme,
  type UseSystemThemeOptions,
  type UseSystemThemeReturn,
} from '../src/index';

const options: UseSystemThemeOptions = {
  storageKey: 'theme',
  defaultTheme: 'system',
  defaultMode: 'dark',
  attribute: 'data-theme',
  useClass: true,
  syncTabs: true,
};

const result: UseSystemThemeReturn = useSystemTheme(options);
const resultNamed: UseSystemThemeReturn = namedUseSystemTheme({ attribute: null });

const mode: ThemeMode = result.mode;
const theme: ThemeMode = result.theme;
const resolved: ResolvedTheme = result.resolvedTheme;
const system: ResolvedTheme = result.systemTheme;
const isDark: boolean = result.isDark;
const isHydrated: boolean = result.isHydrated;

result.setTheme('dark');
result.setTheme((prev) => (prev === 'dark' ? 'light' : 'system'));
result.setMode('light');
result.toggleTheme();

const scriptOptions: ThemeInitScriptOptions = {
  storageKey: 'theme',
  defaultTheme: 'system',
  attribute: 'data-theme',
  useClass: false,
};

const script1: string = getThemeInitScript();
const script2: string = getThemeInitScript(scriptOptions);

void [resultNamed, mode, theme, resolved, system, isDark, isHydrated, script1, script2];
