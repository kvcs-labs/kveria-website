# kveria-website Agent Guide

## Scope

Official website, documentation portal, and plugin marketplace explorer for [Kveria](https://github.com/kvcs-labs/kveria).

## Invariants

1. **Modern Web Guidance Compliance**: Use synchronous pre-paint FOUC theme bootstrap, `color-scheme: light dark`, `light-dark(oklch(...), oklch(...))` tokens, `prefers-reduced-motion: reduce`, semantic HTML5 landmarks, and WAI-ARIA tabs.
2. **Bilingual Parity**: Day-1 website copy maintains strict key parity between `en` and `zh-CN`.
3. **Pure Bun + Tailwind CSS v4**: Build via `Bun.build` and `@tailwindcss/cli`; zero Vite/Webpack dependencies.
4. **Zero Host Paths or Secrets**: No local machine paths or tokens anywhere in source or tests.
5. **Single Gate**: `just check` and `just codeql` must exit zero.
