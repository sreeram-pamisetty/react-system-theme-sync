# react-system-theme-sync

[![npm version](https://img.shields.io/npm/v/react-system-theme-sync.svg)](https://www.npmjs.com/package/react-system-theme-sync)
[![npm downloads](https://img.shields.io/npm/dm/react-system-theme-sync.svg)](https://www.npmjs.com/package/react-system-theme-sync)
[![license](https://img.shields.io/npm/l/react-system-theme-sync.svg)](https://github.com/sree-963/react-system-theme-sync/blob/main/LICENSE)

A lightweight, zero-dependency React hook to sync **light**, **dark**, and **OS system** (`prefers-color-scheme`) themes in real time—with `localStorage` persistence and built-in support for both CSS variables (`data-theme`) and Tailwind CSS (`.dark`).

🔗 **[Live Interactive Demo](https://theme-tests.netlify.app/)**

---

## Features

- **Real-time OS theme sync:** Automatically updates when the user switches Windows, macOS, iOS, or Android appearance settings while `mode === 'system'`.
- **Zero dependencies:** Pure React hook with full TypeScript definitions included.
- **Flexible styling support:** Works with `[data-theme="dark"]` CSS custom properties or Tailwind CSS class-based dark mode (`useClass: true`).
- **Persistent state:** Remembers user choices across reloads via `localStorage`.

---

## Installation

```bash
npm install react-system-theme-sync
