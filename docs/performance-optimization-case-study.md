# Case Study: Performance & Lighthouse Optimization

**Project:** Aliya Sayed — Personal Portfolio  
**Stack:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, SASS, Cloudflare Workers (`@opennextjs/cloudflare`), Cloudflare D1 & R2  
**Date:** December 2026  

---

## Overview & Context

After migrating the portfolio from a client-side React/Vite SPA to **Next.js 16 App Router** deployed on **Cloudflare Workers** with a D1/R2-backed Admin CMS, the codebase underwent a targeted performance and Lighthouse audit.

The goal was to improve **Core Web Vitals (LCP, TBT/INP, CLS)**, trim **main-thread CPU and initial JavaScript overhead**, tighten **edge asset caching**, and fix **WCAG / Lighthouse Accessibility issues**—all without altering the visual design or CMS capabilities.

---

## Summary of Issues Identified

| Priority | Category | Root Cause | Affected File(s) |
|---|---|---|---|
| **High** | LCP / Network | Hero wallpaper loaded via JS-hydrated CSS `background-image` with no `preconnect` to the R2 media origin (`assets.aaliyasayed.com`) | `src/components/background-section/background-section.tsx`, `src/app/layout.tsx` |
| **High** | Accessibility (WCAG 1.4.4) | `userScalable: false` in `viewport` blocked mobile pinch-to-zoom | `src/app/layout.tsx` |
| **High** | TBT / Main-Thread CPU | `ParticlesCanvas` allocated a new `RadialGradient` per particle on every `requestAnimationFrame` tick, without pausing for hidden tabs or `prefers-reduced-motion` | `src/components/particles/particles-canvas.tsx` |
| **High** | Accessibility (`aria-hidden-focus`) | `<nav>` used `aria-hidden="true"` while still containing focusable links when hidden at the top of the desktop viewport | `src/components/navbar/navbar.tsx` |
| **High** | Accessibility (Keyboard / Semantics) | Mobile menu toggle was a clickable `<div>` instead of a `<button>` with `aria-expanded` / `aria-label` | `src/components/navbar/navbar.tsx`, `src/components/navbar/navbar.module.scss` |
| **Medium** | JS Bundle Size | `react-scroll-parallax` was eagerly imported on every page load even when parallax was disabled on all sections | `src/components/background-section/background-section.tsx` |
| **Medium** | CLS / Bandwidth | Below-the-fold images (`my-photo.png`, company logos) lacked `loading="lazy"`, `decoding="async"`, and explicit dimensions | `src/components/photo/photo.tsx`, `src/features/portfolio/components/company-logo/company-logo.tsx`, `src/components/social-buttons/social-buttons.tsx` |
| **Low** | Scroll Responsiveness | `window.addEventListener('scroll', ...)` was registered without `{ passive: true }` | `src/components/navbar/navbar.tsx` |
| **Low** | Caching | `/icons/*` assets had no explicit `Cache-Control` header in `public/_headers` | `public/_headers` |

*(Note: The render-blocking third-party stylesheet `fonts.cdnfonts.com/css/br-sonoma` was also flagged and documented under **Next Opportunities** until licensed `.woff2` files are available for self-hosting.)*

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
'use client';

import { ParallaxBanner, ParallaxBannerLayer } from 'react-scroll-parallax';

interface ParallaxLayerProps {
  image: string;
  speed: number;
  bannerClassName: string;
  layerClassName: string;
}

export function ParallaxLayer({ image, speed, bannerClassName, layerClassName }: ParallaxLayerProps) {
  return (
    <ParallaxBanner className={bannerClassName}>
      <ParallaxBannerLayer image={image} speed={speed} expanded className={layerClassName} />
    </ParallaxBanner>
  );
}
```

```tsx
// src/components/background-section/background-section.tsx
const ParallaxLayer = dynamic(
  () => import('./parallax-layer').then((m) => m.ParallaxLayer),
  { ssr: false },
);
```

**Files changed:**
- `src/components/background-section/parallax-layer.tsx` *(new)*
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
  gradient.addColorStop(1, 'rgba(129, 140, 248, 0)');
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

## Verification & Build Results

| Check | Command | Result |
|---|---|---|
| TypeScript & Next.js build | `npm run build:next` (`cf-typegen && next build`) | **Passed** (exit code `0`; compiled in `6.9s`, TypeScript in `8.7s`; all routes remain `ƒ (Dynamic)`) |
| ESLint | `npm run lint` | **0 new errors** in modified files (3 pre-existing `react-hooks/set-state-in-effect` errors remain in untouched files: `rich-text-editor.tsx`, `use-stable-keys.ts`, and `providers.tsx`) |

### Live Lighthouse / CWV Tracking Template

Fill in after running Chrome DevTools / Lighthouse against the deployed production or staging URL (mobile preset, throttled cold load):

| Metric | Before | After | Target (Good) |
|---|---|---|---|
| Lighthouse Performance | — | — | 90+ |
| Lighthouse Accessibility | — | — | 95–100 |
| LCP | — | — | < 2.5s |
| FCP | — | — | < 1.8s |
| TBT | — | — | < 200ms |
| INP | — | — | < 200ms |
| CLS | — | — | < 0.1 |

---

## Next Opportunities

1. **Self-host `BR Sonoma` with `next/font/local`:** Replace the external `fonts.cdnfonts.com/css/br-sonoma` stylesheet with local `.woff2` files using `display: 'swap'` to eliminate a render-blocking third-party network chain and minimize font-swap CLS.
2. **Convert R2 raster assets to WebP/AVIF:** Re-encode `hero-wallpaper.jpg` and `my-photo.png` in Cloudflare R2 to reduce transfer size and improve LCP.
3. **Optional ISR / Edge Caching:** Because portfolio content changes infrequently via `/admin`, enable R2 incremental cache (as noted in `README.md`) to reduce TTFB from per-request D1 reads.
4. **Resolve pre-existing lint errors:** Refactor the 3 `react-hooks/set-state-in-effect` errors in `rich-text-editor.tsx`, `use-stable-keys.ts`, and `providers.tsx` in a separate cleanup PR.
5. **Update production SEO metadata:** Replace the placeholder `meta.seo.description` (`"Personal portfolio (local development seed)."`) via `/admin` → Meta Data.
