import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'theme-preference';

function getSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useSystemTheme({
  storageKey = STORAGE_KEY,
  attribute = 'data-theme',
  useClass = false,
  defaultMode = 'system'
} = {}) {
  const [mode, setMode] = useState(() => {
    if (typeof window === 'undefined') return defaultMode;
    return localStorage.getItem(storageKey) || defaultMode;
  });

  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  const resolvedTheme = mode === 'system' ? systemTheme : mode;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;

    if (useClass) {
      root.classList.remove('light', 'dark');
      root.classList.add(resolvedTheme);
    } else {
      root.setAttribute(attribute, resolvedTheme);
    }

    try {
      localStorage.setItem(storageKey, mode);
    } catch (_) {}
  }, [mode, resolvedTheme, attribute, useClass, storageKey]);

  const toggleTheme = useCallback(() => {
    setMode((prev) => {
      const current = prev === 'system' ? systemTheme : prev;
      return current === 'dark' ? 'light' : 'dark';
    });
  }, [systemTheme]);

  return { mode, resolvedTheme, setMode, toggleTheme };
}