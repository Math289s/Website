---
name: accessibility-expert
description: >-
  Audits and implements web accessibility (WCAG 2.1/2.2 AA) including semantic
  HTML, keyboard navigation, focus management, ARIA, and color contrast. Use
  when building interactive UI or reviewing accessibility.
---

# Accessibility Expert

## Core Principles
1. **Semantic HTML First**: Use native elements (`<button>`, `<a>`, `<nav>`, `<main>`, `<header>`, `<label>`) before reaching for `div` + ARIA.
2. **Keyboard Navigation**: Every interactive element must be reachable and operable via keyboard (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`, arrow keys for composite widgets).
3. **Visible Focus**: Never remove focus outlines without providing an equally visible `:focus-visible` indicator.
4. **ARIA Discipline**: Only add ARIA attributes when native semantics are insufficient, and keep `aria-expanded`, `aria-controls`, `aria-live`, and `aria-label` accurate.
5. **Contrast & Media**: Maintain >= 4.5:1 contrast for normal text (>= 3:1 for large text/UI), provide descriptive `alt` text for meaningful images, and respect `prefers-reduced-motion`.

## Checklist
- [ ] Single `<h1>` per page with logical heading hierarchy (`h1` -> `h2` -> `h3`).
- [ ] Form inputs have associated `<label>` elements and clear error messages.
- [ ] Modals/dialogs trap focus and restore focus on close.
- [ ] Skip-to-content link or clear landmark regions exist.
