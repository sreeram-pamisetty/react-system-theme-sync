import { useState, useEffect, useCallback } from 'react';

const VALID_THEMES = ['light', 'dark', 'system'];

const getSystemTheme = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const readStoredTheme = (storageKey, defaultTheme) => {
  if (typeof window === 'undefined') return defaultTheme;
  try {
    const saved = window.localStorage.getItem(storageKey);
    return VALID_THEMES.includes(saved) ? saved : defaultTheme;
  } catch {
    return defaultTheme;
  }
};

const escapeForInlineScript = (value) =>
  JSON.stringify(value).replace(/</g, '\\u003c');

export function getThemeInitScript(options = {}) {
  const {
    storageKey = 'theme',
    defaultTheme = 'system',
    attribute = 'data-theme',
    useClass = false,
  } = options;

  const fallbackTheme = VALID_THEMES.includes(defaultTheme) ? defaultTheme : 'system';
  const serializedKey = escapeForInlineScript(storageKey);
  const serializedFallback = escapeForInlineScript(fallbackTheme);
  const serializedAttribute = attribute ? escapeForInlineScript(attribute) : 'null';
  const serializedUseClass = useClass ? 'true' : 'false';

  return `(function(){try{var k=${serializedKey},d=${serializedFallback},a=${serializedAttribute},c=${serializedUseClass},v=['light','dark','system'],s=localStorage.getItem(k),t=v.indexOf(s)!==-1?s:d,r=t==='system'?(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t,el=document.documentElement;if(c){el.classList.remove('light','dark');el.classList.add(r);}if(a){el.setAttribute(a,r);}}catch(e){}})();`;
}

export function useSystemTheme(options = {}) {
  const {
    storageKey = 'theme',
    defaultMode = 'system',
    defaultTheme = defaultMode,
    attribute = 'data-theme',
    useClass = false,
    syncTabs = true,
  } = options;

  const [theme, setThemeState] = useState(() => readStoredTheme(storageKey, defaultTheme));
  const [systemTheme, setSystemTheme] = useState(() => getSystemTheme());
  const [isHydrated, setIsHydrated] = useState(false);

  const resolvedTheme = theme === 'system' ? systemTheme : theme;

  // Mark client hydration complete (for Next.js / SSR apps)
  useEffect(() => {
    setIsHydrated(true);
    setThemeState(readStoredTheme(storageKey, defaultTheme));
    setSystemTheme(getSystemTheme());
  }, [storageKey, defaultTheme]);

  // Listen to OS prefers-color-scheme changes in real time
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaChange = (event) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleMediaChange);
      return () => mediaQuery.removeEventListener('change', handleMediaChange);
    }

    mediaQuery.addListener(handleMediaChange);
    return () => mediaQuery.removeListener(handleMediaChange);
  }, []);

  // Sync theme across open browser tabs via localStorage 'storage' event
  useEffect(() => {
    if (!syncTabs || typeof window === 'undefined') return undefined;

    const handleStorageChange = (event) => {
      if (event.key !== storageKey) return;
      if (event.newValue === null) {
        setThemeState(defaultTheme);
      } else if (VALID_THEMES.includes(event.newValue)) {
        setThemeState(event.newValue);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [storageKey, defaultTheme, syncTabs]);

  // Apply resolved theme to document.documentElement
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;

    if (useClass) {
      root.classList.remove('light', 'dark');
      root.classList.add(resolvedTheme);
    }

    if (attribute) {
      root.setAttribute(attribute, resolvedTheme);
    }
  }, [resolvedTheme, attribute, useClass]);

  const setTheme = useCallback(
    (nextTheme) => {
      const value = typeof nextTheme === 'function' ? nextTheme(theme) : nextTheme;
      if (!VALID_THEMES.includes(value)) return;

      setThemeState(value);
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(storageKey, value);
        } catch {
          // Ignore storage quota or private browsing errors
        }
      }
    },
    [storageKey, theme]
  );

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setTheme]);

  return {
    theme,
    mode: theme,
    resolvedTheme,
    systemTheme,
    setTheme,
    setMode: setTheme,
    toggleTheme,
    isDark: resolvedTheme === 'dark',
    isHydrated,
  };
}

export default useSystemTheme;