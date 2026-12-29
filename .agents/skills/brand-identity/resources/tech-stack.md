# Preferred Tech Stack & Implementation Rules

When generating code or UI components for `aliya.sayed`, follow the exact stack and architectural rules below.

## Core Stack

- **Framework:** Next.js `^16.2.6` (App Router + Turbopack)
- **UI Library:** React `^19.0.0` with TypeScript `~5.7.2`
- **Styling Engine:** SCSS Modules (`*.module.scss`) paired with CSS custom properties defined in `src/styles/_css-variables.scss` and SCSS variables forwarded via `@use` from `src/styles/_variables.scss`
- **Class Composition:** `classnames`
- **Drag & Drop:** `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` (used in `/admin` sortable lists)
- **Icons & Graphics:** Lightweight inline SVGs and static assets in `public/icons/*.svg` (no heavy icon packs for small UI glyphs)
- **Runtime & Storage:** Cloudflare Workers (`@opennextjs/cloudflare`), Cloudflare D1 (SQLite portfolio data), Cloudflare R2 (media assets), Wrangler `^4.177.0`

## Architecture & Component Patterns

### 1. Dual-Surface Design Separation

- **Public Portfolio (`src/app/(site)/`, `src/features/portfolio/`):** Uses the alternating dark (`#000000`) / light (`#f4f3f7`) Celer-inspired visual rhythm with `var(--celer-*)` tokens, italic `Instrument Serif` accents, and the fixed `68px` auto-hiding header (stays visible on hero and upward scroll). No theme toggle in the public navbar.
- **Admin Dashboard (`src/app/admin/`, `src/features/admin/`):** Uses a scoped, minimalist CMS shell (`admin-shell.module.scss`) with a left-hand sticky sidebar, dark/light theme toggle (`[data-theme='light']`), and pink headings/primary buttons (`#ff5cb0`/`#ff3fa0` dark, `#c8116f` light). Keep `/admin` clean and utility-first rather than mimicking public marketing visuals.

### 2. Styling & Token Discipline

- Consume design tokens via CSS custom properties (`var(--color-*)`, `var(--celer-*)`, `var(--ease-*)`, `var(--font-*)`) or `vars.$*` from `_variables.scss`.
- Keep component styles co-located in `*.module.scss`.
- Support responsive breakpoints fluidly using `clamp(...)`, Flexbox, CSS Grid, and `subgrid` where equalizing sibling card rows.

### 3. Motion & Performance Rules

- Animate only GPU-composited properties (`transform`, `opacity`, `clip-path`).
- Drive scroll-linked animations through passive scroll listeners throttled with `requestAnimationFrame`, and stop loops once damped values settle.
- Pause Canvas/ambient loops when offscreen (`IntersectionObserver`), when the tab is hidden (`visibilitychange`), and under `prefers-reduced-motion: reduce`.
- Split SVG `stroke-dashoffset` line traces into individual single-`M` `<path>` elements so Chromium does not reset dash offsets across subpaths.

### 4. Accessibility (WCAG 2.1 AA)

- Use semantic HTML (`<button>`, `<nav>`, `<main>`, `<section>`) and clear `:focus-visible` outlines.
- Manage modal/drawer focus cleanly and apply `inert` to background content where appropriate.
- Maintain WCAG AA contrast on both `#000000` dark and `#f4f3f7` / `#f8f8fa` light surfaces (use `#c8116f` pink on light surfaces rather than `#ff3fa0` for text/buttons).
- Reserve `aria-live` announcements for async state changes (form submission, save confirmation, copy feedback).

### 5. Data Compatibility

- Keep all edits backward compatible with the existing `PortfolioData` D1 schema and `/admin` CMS editors.
- Never silently rename or drop fields consumed by `src/features/portfolio/registry.ts` or `/admin` forms.

## Forbidden Patterns

- Do **NOT** use jQuery, Bootstrap, or unrequested CSS-in-JS/Tailwind frameworks.
- Do **NOT** hardcode brand hex colors directly in components when a CSS custom property or SCSS token exists.
- Do **NOT** animate `filter: blur(...)` or render full-viewport SVG `feTurbulence` noise overlays (GPU/composite jank).
- Do **NOT** put multiple `M` subpaths inside a single animated `stroke-dashoffset` SVG `<path>`.
- Do **NOT** break the `PortfolioData` D1 schema or `/admin` drag-and-drop editors.
- Do **NOT** wrap `next dev` in `nodemon` (causes lock/port/Miniflare race crashes).
