import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';
import useSystemTheme, { getThemeInitScript } from '../src/index.js';

function createMatchMediaMock(initialDark = false) {
  let matches = initialDark;
  const listeners = new Set();

  const mediaQueryList = {
    media: '(prefers-color-scheme: dark)',
    get matches() {
      return matches;
    },
    onchange: null,
    addEventListener: vi.fn((event, cb) => {
      if (event === 'change') listeners.add(cb);
    }),
    removeEventListener: vi.fn((event, cb) => {
      if (event === 'change') listeners.delete(cb);
    }),
    addListener: vi.fn((cb) => listeners.add(cb)),
    removeListener: vi.fn((cb) => listeners.delete(cb)),
    dispatchEvent: vi.fn(),
  };

  const setDark = (nextDark) => {
    matches = nextDark;
    const event = { matches: nextDark, media: '(prefers-color-scheme: dark)' };
    listeners.forEach((cb) => cb(event));
  };

  const mock = vi.fn(() => mediaQueryList);

  return { mock, mediaQueryList, setDark, listeners };
}

describe('useSystemTheme', () => {
  let matchMediaControl;

  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-mode');
    document.documentElement.className = '';
    matchMediaControl = createMatchMediaMock(false);
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: matchMediaControl.mock,
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('defaults to system theme and resolves light when OS prefers light', () => {
    const { result } = renderHook(() => useSystemTheme());

    expect(result.current.theme).toBe('system');
    expect(result.current.mode).toBe('system');
    expect(result.current.systemTheme).toBe('light');
    expect(result.current.resolvedTheme).toBe('light');
    expect(result.current.isDark).toBe(false);
    expect(result.current.isHydrated).toBe(true);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('resolves dark when OS prefers dark and theme is system', () => {
    matchMediaControl = createMatchMediaMock(true);
    window.matchMedia = matchMediaControl.mock;

    const { result } = renderHook(() => useSystemTheme());

    expect(result.current.theme).toBe('system');
    expect(result.current.systemTheme).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');
    expect(result.current.isDark).toBe(true);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('respects stored light/dark theme from localStorage and custom storageKey', () => {
    window.localStorage.setItem('custom-theme', 'dark');

    const { result } = renderHook(() => useSystemTheme({ storageKey: 'custom-theme' }));

    expect(result.current.theme).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');
    expect(result.current.isDark).toBe(true);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('falls back to defaultTheme when stored value is invalid', () => {
    window.localStorage.setItem('theme', 'invalid-value');

    const { result } = renderHook(() => useSystemTheme({ defaultTheme: 'dark' }));

    expect(result.current.theme).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');
  });

  it('persists updates via setTheme, functional updater, and toggleTheme', () => {
    const { result } = renderHook(() => useSystemTheme({ storageKey: 'app-theme' }));

    act(() => {
      result.current.setTheme('dark');
    });

    expect(result.current.theme).toBe('dark');
    expect(result.current.mode).toBe('dark');
    expect(window.localStorage.getItem('app-theme')).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    act(() => {
      result.current.toggleTheme();
    });

    expect(result.current.theme).toBe('light');
    expect(window.localStorage.getItem('app-theme')).toBe('light');

    act(() => {
      result.current.setTheme((prev) => (prev === 'light' ? 'system' : 'light'));
    });

    expect(result.current.theme).toBe('system');
    expect(window.localStorage.getItem('app-theme')).toBe('system');

    act(() => {
      result.current.setTheme('not-a-theme');
    });

    expect(result.current.theme).toBe('system');
  });

  it('supports backward-compatible v1.0.x aliases (defaultMode, mode, setMode)', () => {
    const { result: fromAlias } = renderHook(() => useSystemTheme({ defaultMode: 'dark' }));
    expect(fromAlias.current.theme).toBe('dark');
    expect(fromAlias.current.mode).toBe('dark');
    expect(fromAlias.current.setMode).toBe(fromAlias.current.setTheme);

    act(() => {
      fromAlias.current.setMode('light');
    });

    expect(fromAlias.current.theme).toBe('light');
    expect(fromAlias.current.mode).toBe('light');
    expect(window.localStorage.getItem('theme')).toBe('light');

    window.localStorage.clear();
    const { result: precedence } = renderHook(() =>
      useSystemTheme({ defaultMode: 'dark', defaultTheme: 'light' })
    );
    expect(precedence.current.theme).toBe('light');
    expect(precedence.current.mode).toBe('light');
  });

  it('supports Tailwind class mode and disabling the HTML attribute', () => {
    const { result } = renderHook(() =>
      useSystemTheme({ useClass: true, attribute: null, defaultTheme: 'dark' })
    );

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.classList.contains('light')).toBe(false);
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();

    act(() => {
      result.current.setTheme('light');
    });

    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('responds to OS prefers-color-scheme change events in real time', () => {
    const { result, unmount } = renderHook(() => useSystemTheme());

    expect(result.current.systemTheme).toBe('light');
    expect(result.current.resolvedTheme).toBe('light');

    act(() => {
      matchMediaControl.setDark(true);
    });

    expect(result.current.systemTheme).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');
    expect(result.current.isDark).toBe(true);

    unmount();
    expect(matchMediaControl.mediaQueryList.removeEventListener).toHaveBeenCalledWith(
      'change',
      expect.any(Function)
    );
  });

  it('supports legacy matchMedia addListener/removeListener', () => {
    const listeners = new Set();
    window.matchMedia = vi.fn(() => ({
      matches: false,
      addListener: vi.fn((cb) => listeners.add(cb)),
      removeListener: vi.fn((cb) => listeners.delete(cb)),
    }));

    const { result, unmount } = renderHook(() => useSystemTheme());

    act(() => {
      listeners.forEach((cb) => cb({ matches: true }));
    });

    expect(result.current.systemTheme).toBe('dark');
    unmount();
    expect(listeners.size).toBe(0);
  });

  it('syncs theme across tabs via storage events when syncTabs is enabled', () => {
    const { result } = renderHook(() =>
      useSystemTheme({ storageKey: 'theme', defaultTheme: 'light', syncTabs: true })
    );

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'theme', newValue: 'dark' }));
    });

    expect(result.current.theme).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'other-key', newValue: 'light' }));
    });

    expect(result.current.theme).toBe('dark');

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'theme', newValue: null }));
    });

    expect(result.current.theme).toBe('light');
  });

  it('ignores cross-tab storage events when syncTabs is false', () => {
    const { result } = renderHook(() =>
      useSystemTheme({ storageKey: 'theme', defaultTheme: 'light', syncTabs: false })
    );

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'theme', newValue: 'dark' }));
    });

    expect(result.current.theme).toBe('light');
  });

  it('handles localStorage errors gracefully', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });

    const { result } = renderHook(() => useSystemTheme({ defaultTheme: 'dark' }));
    expect(result.current.theme).toBe('dark');

    act(() => {
      result.current.setTheme('light');
    });
    expect(result.current.theme).toBe('light');
  });
});

describe('getThemeInitScript', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-mode');
    document.documentElement.className = '';
    const matchMediaControl = createMatchMediaMock(false);
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: matchMediaControl.mock,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('applies stored theme attribute before hydration', () => {
    window.localStorage.setItem('theme', 'dark');
    const script = getThemeInitScript();

    new Function(script)();

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('resolves system theme using matchMedia when no theme is stored', () => {
    const matchMediaControl = createMatchMediaMock(true);
    window.matchMedia = matchMediaControl.mock;

    const script = getThemeInitScript({ storageKey: 'ui-theme', defaultTheme: 'system' });
    new Function(script)();

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('supports custom attribute, disabling attribute, and useClass mode', () => {
    window.localStorage.setItem('my-theme', 'dark');

    const attrScript = getThemeInitScript({ storageKey: 'my-theme', attribute: 'data-mode' });
    new Function(attrScript)();
    expect(document.documentElement.getAttribute('data-mode')).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();

    document.documentElement.removeAttribute('data-mode');
    const classScript = getThemeInitScript({
      storageKey: 'my-theme',
      attribute: null,
      useClass: true,
    });
    new Function(classScript)();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();
  });

  it('falls back to system if an invalid defaultTheme is passed and escapes HTML tags', () => {
    const script = getThemeInitScript({
      storageKey: 'theme</script><script>alert(1)</script>',
      defaultTheme: 'bogus',
    });

    expect(script).not.toContain('</script>');
    expect(script).toContain('\\u003c/script>');

    new Function(script)();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });
});
