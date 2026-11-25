---
name: web-performance
description: >-
  Optimizes web performance and Core Web Vitals (LCP, INP, CLS), bundle size,
  asset loading, caching, and rendering efficiency. Use when auditing speed,
  optimizing images/fonts, or reducing JavaScript overhead.
---

# Web Performance

## Core Principles
1. **Core Web Vitals**:
   - **LCP (Largest Contentful Paint)**: Preload/prioritize hero images, avoid render-blocking scripts/CSS, and use SSR/SSG where appropriate.
   - **INP (Interaction to Next Paint)**: Minimize main-thread blocking, debounce/defer heavy work, and keep event handlers fast.
   - **CLS (Cumulative Layout Shift)**: Always set explicit `width`/`height` or `aspect-ratio` on images/embeds and reserve space for dynamic content.
2. **Asset & Font Optimization**: Use modern image formats (WebP/AVIF), responsive `srcset`, lazy-loading below the fold, and `font-display: swap` with subsetted fonts.
3. **Bundle & Code Splitting**: Keep client-side JS minimal; prefer Server Components, dynamic imports for heavy widgets, and tree-shakeable dependencies.
4. **Caching & Network**: Leverage immutable static asset caching, compression, and minimal third-party scripts.
