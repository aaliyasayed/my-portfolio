# Case Study: Performance, Scroll Smoothness & Lighthouse Optimization

**Project:** Aliya Sayed — Personal Portfolio
**Stack:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, SASS, Cloudflare Workers (`@opennextjs/cloudflare`), Cloudflare D1 & R2
**Date:** December 2026

---

## Overview & Context

After migrating the portfolio from a client-side React/Vite SPA to **Next.js 16 App Router** deployed on **Cloudflare Workers** with a D1/R2-backed Admin CMS, the codebase underwent two focused performance passes:

- **Phase 1 — Initial Load, LCP, Edge Caching & WCAG 2.1 AA:** Improved hero LCP discovery, code-split unused parallax code, cached canvas radial-gradient sprites, tightened `/icons/*` edge headers, and resolved Lighthouse accessibility issues.
- **Phase 2 — Runtime Scroll Performance, INP & Main-Thread Jank Elimination:** Profiled live scrolling in **Chrome DevTools Performance Traces** (`1440×900`, `#metrics` → `#skills` via 2× `PageDown`), eliminated all off-screen React timer re-renders and per-frame forced synchronous layouts, moved RisingSheet masks to GPU-only `transform`, and switched scroll-linked sections to `IntersectionObserver`-gated direct 1:1 `requestAnimationFrame` updates.

All improvements preserved the visual design, scroll choreography, `PortfolioData` D1 schema, and `/admin` CMS editors.

---

## Summary of Issues Identified

### Phase 1: Initial Load, Caching & Accessibility

| Priority   | Category                             | Root Cause                                                                                                                                                         | Affected File(s)                                                                                                                                        |
| ---------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **High**   | LCP / Network                        | Hero wallpaper loaded via JS-hydrated CSS `background-image` with no `preconnect` to the R2 media origin (`assets.aaliyasayed.com`)                                | `src/components/background-section/background-section.tsx`, `src/app/layout.tsx`                                                                        |
| **High**   | Accessibility (WCAG 2.1 AA 1.4.4)    | `userScalable: false` in `viewport` blocked mobile pinch-to-zoom                                                                                                   | `src/app/layout.tsx`                                                                                                                                    |
| **High**   | TBT / Main-Thread CPU                | `ParticlesCanvas` allocated a new `RadialGradient` per particle on every `requestAnimationFrame` tick, without pausing for hidden tabs or `prefers-reduced-motion` | `src/components/particles/particles-canvas.tsx`                                                                                                         |
| **High**   | Accessibility (`aria-hidden-focus`)  | `<nav>` used `aria-hidden="true"` while still containing focusable links when hidden at the top of the desktop viewport                                            | `src/components/navbar/navbar.tsx`                                                                                                                      |
| **High**   | Accessibility (Keyboard / Semantics) | Mobile menu toggle was a clickable `<div>` instead of a `<button>` with `aria-expanded` / `aria-label`                                                             | `src/components/navbar/navbar.tsx`, `src/components/navbar/navbar.module.scss`                                                                          |
| **Medium** | JS Bundle Size                       | `react-scroll-parallax` was eagerly imported on every page load even when parallax was disabled on all sections                                                    | `src/components/background-section/background-section.tsx`                                                                                              |
| **Medium** | CLS / Bandwidth                      | Below-the-fold images (`my-photo.png`, company logos) lacked `loading="lazy"`, `decoding="async"`, and explicit dimensions                                         | `src/components/photo/photo.tsx`, `src/features/portfolio/components/company-logo/company-logo.tsx`, `src/components/social-buttons/social-buttons.tsx` |
| **Low**    | Scroll Responsiveness                | `window.addEventListener('scroll', ...)` was registered without `{ passive: true }`                                                                                | `src/components/navbar/navbar.tsx`                                                                                                                      |
| **Low**    | Caching                              | `/icons/*` assets had no explicit `Cache-Control` header in `public/_headers`                                                                                      | `public/_headers`                                                                                                                                       |

_(Note: The render-blocking third-party stylesheet `fonts.cdnfonts.com/css/br-sonoma` was also flagged and documented under **Next Opportunities** until licensed `.woff2` files are available for self-hosting.)_

### Phase 2: Runtime Scroll Jank & Main-Thread Blocking (Chrome DevTools Trace)

A baseline 5.7s Chrome DevTools Performance Trace on `http://localhost:3000` (`1440×900`, Next.js dev mode with Turbopack, scrolling `#metrics` → `#skills` via 2× `PageDown`) recorded **`361 ms` INP** (`360 ms` presentation delay), **`15` blocking React renders (`631 ms` total, `164 ms` max)**, **`15` commits (`192 ms` total, `56 ms` max)**, and **`215` component renders** during scrolling.

| Priority   | Category                  | Root Cause                                                                                                                                                         | Affected File(s)                                                                                                                         |
| ---------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **High**   | Main-Thread Blocking      | `Skills` called `setActiveIdx` every `2.4s` (even off-screen), re-rendering 64 `SkillIcon` children per tick (`318 ms` total, `160–164 ms` max)                    | `src/features/portfolio/sections/skills/skills.tsx`                                                                                      |
| **High**   | Main-Thread Blocking      | `Contact` called `setUtcTime` every `1.0s` while completely off-screen, re-rendering the entire contact form and footer (`6` renders, `151 ms` total)              | `src/features/portfolio/sections/contact/contact.tsx`                                                                                    |
| **High**   | Forced Synchronous Layout | `Skills` interleaved 16× `getBoundingClientRect()` reads with `style.width` / `style.height` writes inside one loop per frame and mutated ring diameters on scroll | `src/features/portfolio/sections/skills/skills.tsx`                                                                                      |
| **High**   | Scroll Listener / Layout  | `NavigationProvider` registered a non-passive `scroll` listener calling `getBoundingClientRect()` twice per section on throttled ticks                             | `src/features/portfolio/context/navigation-context.tsx`                                                                                  |
| **High**   | Full-Viewport Repaints    | `ImpactMetrics` and `Skills` animated `border-radius` on `12vw` `box-shadow` RisingSheet masks and mutated `--shade` on `::after` `background` alpha               | `src/features/portfolio/sections/impact-metrics/impact-metrics.module.scss`, `src/features/portfolio/sections/skills/skills.module.scss` |
| **Medium** | Main-Thread Blocking      | `Hero` ticked `setFlipIdx` / `setExitIdx` every `2.35s` while off-screen (`5` renders, `61 ms`) with an unmemoized `onClose` prop on `HeroSummaryModal`            | `src/features/portfolio/sections/hero/hero.tsx`                                                                                          |
| **Medium** | Mid-Scroll Re-renders     | `ImpactMetrics` toggled `revealedRows` via React state mid-scroll (`2` renders, `36 ms`) instead of direct DOM class updates                                       | `src/features/portfolio/sections/impact-metrics/impact-metrics.tsx`                                                                      |
| **Medium** | Off-Screen Scroll Work    | `About`, `ImpactMetrics`, `Skills`, `FeaturedCaseStudies`, and `FeaturedProjects` ran global `scroll` listeners and trailing lerp rAF loops while off-screen       | Multiple section components                                                                                                              |
| **Medium** | Paint / GPU Overhead      | `BackgroundPage` used `filter: blur(60px)` orbs and a full-viewport `feTurbulence` SVG noise overlay; `ParticlesCanvas` lacked off-screen pausing                  | `src/components/background-page/background-page.module.scss`, `src/components/particles/particles-canvas.tsx`                            |
| **Low**    | Browser Issue / CLS       | `About` lazy-loaded portrait `<img>` lacked explicit `width` and `height` attributes                                                                               | `src/features/portfolio/sections/about/about.tsx`                                                                                        |

---

## Deep-Dive Optimizations

### 1. LCP Image Discovery & Origin Preconnect

**Problem:**
The hero section background (`https://assets.aaliyasayed.com/wallpapers/hero-wallpaper.jpg`) was applied via an inline CSS `background-image` on a `<div>` inside a client component (`BackgroundSection`). Because browsers cannot assign fetch priority or reliably discover CSS background URLs during HTML pre-parsing, this delayed LCP discovery. Additionally, no `preconnect` hint existed for `assets.aaliyasayed.com`.

**Solution:**

- Added `<link rel="preconnect" href="https://assets.aaliyasayed.com" crossOrigin="" />` and `<link rel="dns-prefetch" href="https://fonts.cdnfonts.com" />` in `src/app/layout.tsx`.
- Replaced the non-parallax `<div>` with a native `<img>` styled with `object-fit: cover; object-position: center;`.
- Added a `priorityBackground` prop to `Section` and enabled it exclusively on `Hero` so the above-the-fold wallpaper gets `fetchPriority="high"` and `loading="eager"`, while below-the-fold section backgrounds default to `loading="lazy"`.

```tsx
// Before (src/components/background-section/background-section.tsx)
<div
  ref={imageRef}
  className={styles.image}
  style={{ backgroundImage: `url(${background.image})` }}
/>

// After
<img
  ref={imageRef}
  src={background.image}
  alt=""
  fetchPriority={priority ? 'high' : 'auto'}
  loading={priority ? 'eager' : 'lazy'}
  decoding="async"
  className={styles.image}
/>
```

**Also improved:** The ambient drift `requestAnimationFrame` loop in `BackgroundSection` now respects `prefers-reduced-motion: reduce` and pauses/resumes via `visibilitychange` when the tab is hidden.

**Files changed:**

- `src/app/layout.tsx`
- `src/components/background-section/background-section.tsx`
- `src/components/background-section/background-section.module.scss`
- `src/components/section/section.tsx`
- `src/features/portfolio/sections/hero/hero.tsx`

---

### 2. Code-Splitting Parallax (`react-scroll-parallax`)

**Problem:**
`ParallaxBanner` and `ParallaxBannerLayer` were imported directly in `BackgroundSection`, adding parallax logic to the initial client bundle even when all portfolio sections had `isParallax: false`.

**Solution:**
Extracted the parallax banner into a dedicated client component (`parallax-layer.tsx`) and imported it dynamically with `next/dynamic(..., { ssr: false })` so it is only fetched when a section actually enables scroll parallax.

```tsx
// src/components/background-section/parallax-layer.tsx
"use client";

import { ParallaxBanner, ParallaxBannerLayer } from "react-scroll-parallax";

interface ParallaxLayerProps {
  image: string;
  speed: number;
  bannerClassName: string;
  layerClassName: string;
}

export function ParallaxLayer({
  image,
  speed,
  bannerClassName,
  layerClassName,
}: ParallaxLayerProps) {
  return (
    <ParallaxBanner className={bannerClassName}>
      <ParallaxBannerLayer
        image={image}
        speed={speed}
        expanded
        className={layerClassName}
      />
    </ParallaxBanner>
  );
}
```

```tsx
// src/components/background-section/background-section.tsx
const ParallaxLayer = dynamic(
  () => import("./parallax-layer").then((m) => m.ParallaxLayer),
  { ssr: false },
);
```

**Files changed:**

- `src/components/background-section/parallax-layer.tsx` _(new)_
- `src/components/background-section/background-section.tsx`

---

### 3. Main-Thread Canvas Optimization (`ParticlesCanvas`)

**Problem:**
On every animation frame, `drawParticle` called `ctx.createRadialGradient(...)` for every particle—creating dozens of transient gradient objects every ~16.6ms. The loop also kept running continuously in background tabs and ignored `prefers-reduced-motion`.

**Solution:**

1. **Sprite caching:** Pre-rendered a single 32×32 radial glow onto an offscreen `<canvas>` once inside `useEffect`, then stamped particles using `ctx.globalAlpha = p.alpha; ctx.drawImage(sprite, ...)` (resetting `ctx.globalAlpha = 1` afterward).
2. **Reduced motion support:** Exited early when `window.matchMedia('(prefers-reduced-motion: reduce)').matches`.
3. **Tab visibility throttling:** Subscribed to `visibilitychange` to cancel `requestAnimationFrame` when `document.hidden` is `true` and resume cleanly when visible.

```tsx
// Before — new gradient allocated for every particle on every frame
const drawParticle = (x: number, y: number, p: Particle) => {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, p.radius * 4);
  gradient.addColorStop(0, `rgba(196, 181, 253, ${p.alpha})`);
  gradient.addColorStop(0.5, `rgba(167, 139, 250, ${p.alpha * 0.4})`);
  gradient.addColorStop(1, "rgba(129, 140, 248, 0)");
  ctx.beginPath();
  ctx.fillStyle = gradient;
  ctx.arc(x, y, p.radius * 2.2, 0, Math.PI * 2);
  ctx.fill();
};

// After — single pre-rendered offscreen sprite stamped via drawImage
const drawParticle = (x: number, y: number, p: Particle) => {
  const size = p.radius * 8;
  ctx.globalAlpha = p.alpha;
  ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
};
```

**Files changed:**

- `src/components/particles/particles-canvas.tsx`

---

### 4. Below-the-Fold Media & Layout Stability

**Problem:**
Images in the About section, Experience timeline, and social links loaded eagerly without async decoding or explicit intrinsic dimensions, risking unnecessary initial bandwidth and minor layout shifts (plus redundant screen-reader announcements on decorative icons).

**Solution:**

- `src/components/photo/photo.tsx` — added `loading="lazy"` and `decoding="async"`.
- `src/features/portfolio/components/company-logo/company-logo.tsx` — added `width={32}`, `height={32}`, `loading="lazy"`, and `decoding="async"`.
- `src/components/social-buttons/social-buttons.tsx` — added `width={20}`, `height={20}`, and `decoding="async"` on social icons; marked the WhatsApp icon decorative (`alt="" aria-hidden="true"`) since the button already has visible text and an `aria-label`.

---

### 5. Lighthouse Accessibility & Scroll Responsiveness

**Problems:**

- `userScalable: false` in Next.js `viewport` prevented users from zooming on mobile (fails Lighthouse WCAG 1.4.4 audit).
- `<nav aria-hidden={!scrolled && !isMobile}>` placed focusable links inside an `aria-hidden="true"` container at the top of the desktop page (fails Lighthouse `aria-hidden-focus`).
- The mobile hamburger menu toggle was a clickable `<div>`, invisible to keyboard navigation and screen readers.
- The scroll listener lacked `{ passive: true }`, which can delay scrolling compositing on mobile browsers.
- The email SVG inside `<Link aria-label="Contact via email">` had redundant `alt="Email"`.

**Solution:**

- Removed `userScalable: false` from `viewport` in `src/app/layout.tsx`.
- Replaced `aria-hidden` on `<nav>` with HTML `inert={!scrolled && !isMobile ? true : undefined}` and added `aria-label="Primary"`.
- Converted the mobile toggle `<div>` to a semantic `<button type="button">` with `aria-label` (`"Open navigation menu"` / `"Close navigation menu"`) and `aria-expanded={mobileMenuOpen}`, resetting browser button styles in SCSS (`padding: 0; border: none; background: transparent;`).
- Added `{ passive: true }` to `window.addEventListener('scroll', handleScroll, { passive: true })`.
- Changed the decorative email icon to `alt="" aria-hidden="true"`.

**Files changed:**

- `src/app/layout.tsx`
- `src/components/navbar/navbar.tsx`
- `src/components/navbar/navbar.module.scss`

---

### 6. Edge Asset Caching

**Problem:**
`public/_headers` configured 1-year immutable caching for `/_next/static/*`, but `/icons/*` assets had no explicit `Cache-Control` rule.

**Solution:**
Added a 7-day cache with stale-while-revalidate for `/icons/*`:

```text
/_next/static/*
  Cache-Control: public,max-age=31536000,immutable

/icons/*
  Cache-Control: public,max-age=604800,stale-while-revalidate=86400
```

**Files changed:**

- `public/_headers`

---

### 7. Eliminating off-screen React timer re-renders (Skills, Contact, Hero)

**Problem:**
Three independent intervals fired state updates while their sections were outside the viewport, creating `530 ms` of blocking React work inside a single 5.7s scroll trace (`Skills`: `318 ms` across 2 ticks and 128 `SkillIcon` renders; `Contact`: `151 ms` across 6 ticks; `Hero`: `61 ms` across 5 ticks).

**Solution:**

- **Skills:** Wrapped `SkillIcon` in `React.memo`, replaced `activeIdx` and `isPaused` state with refs, toggled `styles.tileActive` via `classList`, updated the readout `<span>` directly via `textContent`, and paused the `2.4s` interval when `#skills` is off-screen or the tab is hidden.
- **Contact:** Extracted the live UTC clock into a memoized `<UtcClock />` leaf component that observes its own visibility via `IntersectionObserver` and pauses its `1s` interval when off-screen or hidden.
- **Hero:** Shared the existing `IntersectionObserver` `inViewRef` to pause the `2.35s` word-flip interval when `#home` leaves view and memoized `handleCloseSummary` with `useCallback` to prevent unnecessary `HeroSummaryModal` re-renders.

**Files changed:**

- `src/features/portfolio/sections/skills/skills.tsx`
- `src/features/portfolio/sections/contact/contact.tsx`
- `src/features/portfolio/sections/hero/hero.tsx`

---

### 8. Replacing non-passive scroll tracking with IntersectionObserver (NavigationProvider, Navbar)

**Problem:**
`NavigationProvider` listened to `scroll` without `{ passive: true }` and called `getBoundingClientRect()` twice per section on throttled ticks. `Navbar` also read `window.innerHeight` inside every scroll animation frame and called `setHidden` even when the state had not changed.

**Solution:**

- Replaced the scroll listener in `NavigationProvider` with an `IntersectionObserver` (`threshold: [0, 0.25, 0.5, 0.75]`, `rootMargin: '-15% 0px -35% 0px'`) that stores intersection ratios in a `Map` ref and calls `setActiveSection` only when the most-visible section changes (preserving `NAV_DEBOUNCE_MS` and manual navigation locks).
- Cached `window.innerHeight` on mount and passive `resize` inside `Navbar`, and guarded `setHidden` with `hiddenRef.current`.

**Files changed:**

- `src/features/portfolio/context/navigation-context.tsx`
- `src/components/navbar/navbar.tsx`

---

### 9. Zero-reflow scroll choreography and flying-tile portal morph (Skills)

**Problem:**
During the cross-section Orbit-to-Dock flying-tile transition, `Skills` called `getBoundingClientRect()` and mutated `style.width` / `style.height` inside a 16-item loop on every frame (16 forced synchronous layouts per frame). It also resized orbit rings on every scroll tick and ran a trailing lerp loop globally even when off-screen.

**Solution:**

- Precomputed stage dimensions, orbit coordinates, chaos offsets, ring diameters, and destination dock slot offsets relative to `lightBand` once inside `measure()` (on mount and `ResizeObserver`).
- Read only three bounding rects (`trackEl`, `stageEl`, `lightBand`) per frame before any DOM writes.
- Fixed `.portalTile` dimensions (`50px` mobile / `60px` desktop) and animated flying tiles strictly with GPU `transform: translate3d() rotate() scale()` and direct `opacity` on the light face overlay.
- Gated scroll listeners with `IntersectionObserver` (`rootMargin: '200px 0px 200px 0px'`) and switched from lerp damping to direct 1:1 `requestAnimationFrame` coalescing.

```scss
// Before (skills.module.scss)
.portalTile {
  will-change: transform, width, height;
  --day: 0;
}

// After — fixed base box, GPU transform & opacity only
.portalTile {
  width: 50px;
  height: 50px;
  transform-origin: center center;
  will-change: transform;

  @media (min-width: 768px) {
    width: 60px;
    height: 60px;
  }
}
```

**Files changed:**

- `src/features/portfolio/sections/skills/skills.tsx`
- `src/features/portfolio/sections/skills/skills.module.scss`

---

### 10. GPU-only RisingSheet masks and direct 1:1 scroll sync

**Problem:**
`ImpactMetrics` and `Skills` simulated rising rounded sheets using animated `border-radius` on a `box-shadow: 0 0 0 max(12vw, 120px) ...` spread, triggering full-viewport repaints on every scroll frame. `ImpactMetrics` also triggered mid-scroll React state updates (`setRevealedRows`) and animated `--shade` inside `::after` `background` alpha. `About`, `FeaturedCaseStudies`, and `FeaturedProjects` attached global scroll listeners even while off-screen.

**Solution:**

- Converted both `.sheet` (`ImpactMetrics`) and `.lightSheet` (`Skills`) to solid rising sheets (`background` matching the incoming surface, static `border-radius: 16px 16px 0 0`, `will-change: transform`) over the preceding section's background color.
- Removed `revealedRows` state in `ImpactMetrics` (toggling `styles.rowRevealed` via `classList.add`) and replaced `.row::after` `--shade` with a GPU-composited `.rowShade` element animated via `opacity`.
- Gated `About`, `ImpactMetrics`, `FeaturedCaseStudies`, and `FeaturedProjects` scroll listeners with `IntersectionObserver`, switched lerp loops to direct 1:1 rAF coalescing, cached layout values (`isDesktop`, `strokeDasharray`), moved the `FeaturedCaseStudies` beacon via a `<g>` `transform`, skipped unchanged DOM writes (`lastLit` in `About`, `dataset.state` / `dataset.lit` guards in `FeaturedCaseStudies`), and added explicit `width={480}` / `height={600}` on the `About` portrait `<img>`.

**Files changed:**

- `src/features/portfolio/sections/impact-metrics/impact-metrics.tsx`
- `src/features/portfolio/sections/impact-metrics/impact-metrics.module.scss`
- `src/features/portfolio/sections/about/about.tsx`
- `src/features/portfolio/sections/featured-case-studies/featured-case-studies.tsx`
- `src/features/portfolio/sections/featured-projects/featured-projects.tsx`

---

### 11. Background canvas and CSS paint guardrails

**Problem:**
`ParticlesCanvas` paused for hidden tabs (`visibilitychange`) but continued animating when scrolled off-screen. `BackgroundPage` still used `filter: blur(60px)` orbs and a full-viewport SVG `feTurbulence` `.noise` overlay.

**Solution:**

- Added an `IntersectionObserver` (`threshold: 0`) to `ParticlesCanvas` so the animation loop pauses whenever its host leaves the viewport.
- Replaced `filter: blur(60px)` on `.orb1`, `.orb2`, and `.orb3` with soft `radial-gradient(circle, ... 0%, transparent 70%)` backgrounds and hid the full-viewport `feTurbulence` `.noise` overlay.

**Files changed:**

- `src/components/particles/particles-canvas.tsx`
- `src/components/background-page/background-page.module.scss`

---

## Verification & Build Results

### Chrome DevTools scroll performance trace (Before vs. After)

Measured apples-to-apples on `http://localhost:3000` (`1440×900`, Next.js dev mode with Turbopack, scrolling `#metrics` → `#skills` via 2× `PageDown`):

| Metric                           | Before (5.7s)                       | After (8.0s)        | Delta                |
| -------------------------------- | ----------------------------------- | ------------------- | -------------------- |
| **INP (`PageDown`)**             | `361 ms` (Needs Improvement)        | **`135 ms`** (Good) | **-62.6% (-226 ms)** |
| — Input delay                    | `0.4 ms`                            | `0.3 ms`            | -0.1 ms              |
| — Processing duration            | `0.4 ms`                            | `2 ms`              | +1.6 ms              |
| — Presentation delay             | `360 ms`                            | `134 ms`            | **-62.8% (-226 ms)** |
| **React `Blocking` renders**     | `15` (`631 ms` total, `164 ms` max) | **`0` (`0 ms`)**    | **-100%**            |
| **React `Blocking` commits**     | `15` (`192 ms` total, `56 ms` max)  | **`0` (`0 ms`)**    | **-100%**            |
| **Waiting for Paint**            | `15` (`138 ms` total, `55 ms` max)  | **`0` (`0 ms`)**    | **-100%**            |
| **`Components ⚛` total renders** | `215` renders                       | **`0` renders**     | **-100%**            |
| — `Skills` + `SkillIcon`         | `2` (`318 ms`) + `128` (`122 ms`)   | **`0`**             | Eliminated           |
| — `Contact` (off-screen)         | `6` (`151 ms`)                      | **`0`**             | Eliminated           |
| — `Hero` (off-screen)            | `5` (`61 ms`)                       | **`0`**             | Eliminated           |
| — `ImpactMetrics`                | `2` (`36 ms`)                       | **`0`**             | Eliminated           |
| **Browser Issues**               | `1` (lazy-image dimensions)         | **`0`**             | Resolved             |
| **CLS (load & scroll)**          | `0.00`                              | **`0.00`**          | Clean                |
| **Console errors / warnings**    | `0` / `0`                           | **`0` / `0`**       | Clean                |

_Note: Running against the production build (`npm run start`) removes Turbopack/React dev-mode overhead and reduces presentation delay further._

### Visual verification (`1440×900`)

- **`#metrics` RisingSheet:** Solid `#000000` rising sheet rose cleanly with rounded top corners over the `#f4f3f7` `#about` section with no white seam or z-index occlusion.
- **`#skills` Chaos → Orbit → Flying-Tile Morph:** Solid `#f4f3f7` rising sheet moved cleanly over `#000000` while all 16 GPU-scaled portal tiles arced smoothly and cross-faded from `#121116` to `#e9e7ef`.
- **`#skills` landed dock row:** All 16 icons aligned evenly above "Crafted in Every Layer.", followed by the 3 pillar cards and 2-column proficiency list.
- **`#experience`:** Rendered cleanly below `#skills` with no visual regressions.

### Automated checks

| Check                                | Command                                           | Result                                                                                                                                                                           |
| ------------------------------------ | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript check (Phase 2)           | `npx tsc --noEmit`                                | **Passed** (exit code `0`)                                                                                                                                                       |
| Next.js production build (Phase 2)   | `npx next build`                                  | **Passed** (exit code `0`; compiled in `12.5s`, TypeScript in `24.2s`, all routes generated cleanly)                                                                             |
| ESLint (Phase 2)                     | `npm run lint`                                    | **0 errors in all 13 modified files** (6 pre-existing errors remain in unrelated files: `rich-text-editor.tsx`, `use-stable-keys.ts`, `home-page.tsx`, `hero-summary-modal.tsx`) |
| TypeScript & Next.js build (Phase 1) | `npm run build:next` (`cf-typegen && next build`) | **Passed** (exit code `0`; compiled in `6.9s`, TypeScript in `8.7s`)                                                                                                             |

### Live Lighthouse / CWV Tracking Template

Fill in after running Chrome DevTools / Lighthouse against the deployed production or staging URL (mobile preset, throttled cold load):

| Metric                   | Before | After  | Target (Good) |
| ------------------------ | ------ | ------ | ------------- |
| Lighthouse Performance   | —      | —      | 90+           |
| Lighthouse Accessibility | —      | —      | 95–100        |
| LCP                      | —      | —      | < 2.5s        |
| FCP                      | —      | —      | < 1.8s        |
| TBT                      | —      | —      | < 200ms       |
| INP (production)         | —      | —      | < 200ms       |
| CLS                      | —      | `0.00` | < 0.1         |

---

## Website Case Study Draft Notes

Ready-to-adapt content for publishing via `/admin` → Case Studies (follows `aliya.sayed` voice and tone):

- **Suggested Title:** Eliminating Scroll Jank & Main-Thread Blocking in a Next.js 16 Portfolio
- **Category / Read Time:** Performance & Core Web Vitals · 6 min read
- **Tags:** `Next.js 16`, `Core Web Vitals`, `Performance`, `Chrome DevTools`, `WCAG 2.1 AA`, `Cloudflare Workers`
- **Metrics Strip:**
  - `INP (Scroll)`: `361 ms → 135 ms (-62.6%)`
  - `Blocking React Renders`: `15 → 0 (-100%)`
  - `CLS`: `0.00`
- **Approach Steps (for featured trace cards):**
  1. **Profiled Scroll Jank:** Captured a 5.7s Chrome DevTools trace across `#metrics` and `#skills`, isolating `631 ms` of blocking React renders (`215` component updates) and `361 ms` `PageDown` INP.
  2. **Paused Off-Screen Timers:** Extracted `Contact`'s live clock into a visibility-gated leaf component, paused `Hero` word flips off-screen, and replaced `Skills` highlight state with memoized icons and direct DOM updates.
  3. **Removed Forced Layouts:** Replaced non-passive scroll tracking with `IntersectionObserver` and rewrote the 16-icon flying-tile morph to pre-measure geometry once and animate strictly GPU `transform` and `opacity`.
  4. **Eliminated Paint Bottlenecks:** Swapped `12vw` `box-shadow` RisingSheet masks and `blur(60px)` orbs for solid GPU-composited layers, cutting blocking scroll renders to `0` and browser issues to `0` while keeping `CLS` at `0.00`.

---

## Next Opportunities

1. **Profile the production build (`npm run start`):** Re-run the Chrome DevTools scroll trace against the compiled production bundle to capture real-world production INP without dev-mode overhead.
2. **Self-host `BR Sonoma` with `next/font/local`:** Replace the external `fonts.cdnfonts.com/css/br-sonoma` stylesheet with local `.woff2` files using `display: 'swap'` to eliminate a render-blocking third-party network chain and minimize font-swap CLS.
3. **Convert R2 raster assets to WebP/AVIF:** Re-encode `hero-wallpaper.jpg` and `my-photo.png` in Cloudflare R2 to reduce transfer size and improve LCP.
4. **Optional ISR / edge caching:** Because portfolio content changes infrequently via `/admin`, enable R2 incremental cache (as noted in `README.md`) to reduce TTFB from per-request D1 reads.
5. **Resolve pre-existing lint errors:** Refactor the 6 pre-existing errors in `rich-text-editor.tsx`, `use-stable-keys.ts`, `home-page.tsx`, and `hero-summary-modal.tsx` in a separate cleanup PR.
6. **Update production SEO metadata:** Replace the placeholder `meta.seo.description` (`"Personal portfolio (local development seed)."`) via `/admin` → Meta Data.
