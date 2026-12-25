# react-system-theme-sync

[![npm version](https://img.shields.io/npm/v/react-system-theme-sync.svg)](https://www.npmjs.com/package/react-system-theme-sync)
[![npm downloads](https://img.shields.io/npm/dm/react-system-theme-sync.svg)](https://www.npmjs.com/package/react-system-theme-sync)
[![license](https://img.shields.io/npm/l/react-system-theme-sync.svg)](https://github.com/sree-963/react-system-theme-sync/blob/main/LICENSE)

A lightweight, zero-dependency React hook to sync **light**, **dark**, and **OS system** (`prefers-color-scheme`) themes in real time—with `localStorage` persistence, cross-tab sync, SSR hydration safety, and built-in support for both CSS variables (`data-theme`) and Tailwind CSS (`.dark`).

🔗 **[Live Interactive Demo](https://theme-tests.netlify.app/)**

---

## Features

- **Real-time OS theme sync:** Automatically updates when the user switches Windows, macOS, iOS, or Android appearance settings while `theme === 'system'`.
- **Cross-tab synchronization:** Syncs theme updates across open browser tabs automatically via `storage` events (`syncTabs: true`).
- **SSR & hydration safety:** Guards browser APIs and exposes `isHydrated` to avoid hydration mismatches in Next.js and Remix.
- **Zero dependencies:** Pure React hook with full TypeScript definitions included.
- **Flexible styling support:** Works with `[data-theme="dark"]` CSS custom properties or Tailwind CSS class-based dark mode (`useClass: true`).
- **Persistent state:** Remembers user choices across reloads via `localStorage`.

---

## Installation

```bash
npm install react-system-theme-sync
```

---

## Quick Usage

```jsx
import { useSystemTheme } from 'react-system-theme-sync';

export function ThemeSwitcher() {
  const { theme, resolvedTheme, setTheme, toggleTheme, isDark, isHydrated } = useSystemTheme({
    storageKey: 'theme',
    defaultTheme: 'system',
    attribute: 'data-theme',
    useClass: false,
    syncTabs: true,
  });

  if (!isHydrated) {
    return null;
  }

  return (
    <div>
      <p>Active theme: {resolvedTheme} (selected: {theme})</p>
      <button onClick={toggleTheme}>
        Switch to {isDark ? 'Light' : 'Dark'}
      </button>
      <button onClick={() => setTheme('system')}>Use System</button>
    </div>
  );
}
```

---

## Tailwind CSS Setup

Configure Tailwind to use the `class` strategy (`darkMode: 'class'` in Tailwind v3, or `@custom-variant dark (&:where(.dark, .dark *));` in Tailwind v4), then pass `useClass: true`:

```jsx
const { resolvedTheme, toggleTheme } = useSystemTheme({
  useClass: true,
  attribute: null,
});
```

---

## SSR / Next.js App Router (No-Flash Script)

To prevent a flash of unstyled content (FOUC) before React hydrates, inject the inline script returned by `getThemeInitScript()` into your document `<head>`:

```jsx
// app/layout.jsx
import { getThemeInitScript } from 'react-system-theme-sync';

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: getThemeInitScript({
              storageKey: 'theme',
              defaultTheme: 'system',
              attribute: 'data-theme',
              useClass: false,
            }),
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

Pass the same options you pass to `useSystemTheme()` so the initial pre-hydration theme matches client state.

---

## API Reference

### `useSystemTheme(options)`

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `storageKey` | `string` | `'theme'` | Key used in `localStorage` for persisting the selected theme |
| `defaultTheme` | `'light' \| 'dark' \| 'system'` | `'system'` | Fallback theme when no stored preference exists |
| `attribute` | `string \| null` | `'data-theme'` | HTML attribute set on `document.documentElement`; pass `null` or `''` to disable |
| `useClass` | `boolean` | `false` | Toggle `'light'` / `'dark'` classes on `<html>` for Tailwind CSS |
| `syncTabs` | `boolean` | `true` | Sync theme changes automatically across open browser tabs via `storage` events |

### Return Values

| Property | Type | Description |
| :--- | :--- | :--- |
| `theme` | `'light' \| 'dark' \| 'system'` | Current user-selected mode |
| `resolvedTheme` | `'light' \| 'dark'` | Actual active theme applied to the document |
| `systemTheme` | `'light' \| 'dark'` | Current OS `prefers-color-scheme` preference |
| `setTheme` | `(theme) => void` | Updates the theme (accepts a value or updater function) and saves to `localStorage` |
| `toggleTheme` | `() => void` | Toggles between `'light'` and `'dark'` based on `resolvedTheme` |
| `isDark` | `boolean` | `true` when `resolvedTheme === 'dark'` |
| `isHydrated` | `boolean` | `true` once mounted on the client; prevents SSR hydration mismatches |

### `getThemeInitScript(options)`

Returns a self-contained inline JavaScript string that reads the saved theme (or falls back to `defaultTheme` / OS preference) and updates `document.documentElement` immediately on load.

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `storageKey` | `string` | `'theme'` | Key used in `localStorage` |
| `defaultTheme` | `'light' \| 'dark' \| 'system'` | `'system'` | Fallback theme when no valid preference is stored |
| `attribute` | `string \| null` | `'data-theme'` | HTML attribute set on `document.documentElement`; pass `null` or `''` to disable |
| `useClass` | `boolean` | `false` | Toggle `'light'` / `'dark'` classes on `<html>` for Tailwind CSS |

### Compatibility with v1.0.x

`defaultMode`, `mode`, and `setMode` are deprecated aliases for `defaultTheme`, `theme`, and `setTheme`. When both options are set, `defaultTheme` takes precedence. Migrate to the new names in new code.

---

## Testing

```bash
npm test
npm run typecheck
```

---

## Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/sree-963/react-system-theme-sync/issues) or read [CONTRIBUTING.md](https://github.com/sree-963/react-system-theme-sync/blob/main/CONTRIBUTING.md).

## License

MIT © [P Sreeram](https://github.com/sree-963)