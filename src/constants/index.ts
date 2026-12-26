/**
 * Shared constants for consistency across the app.
 * Use for section IDs, breakpoints (JS), scroll/nav config, animation.
 */

export const SECTION_IDS = {
  HOME: 'home',
  CONTACT: 'contact',
} as const;

/** Navbar mobile breakpoint (px) — matches $breakpoint-md in styles. */
export const NAVBAR_BREAKPOINT_MD = 768;

/** Scroll offset for navbar height when scrolling to section (px) */
export const SCROLL_OFFSET = 70;

/** Debounce time for section visibility before updating active nav (ms) */
export const NAV_DEBOUNCE_MS = 300;

/** Time after manual nav before scroll-based detection resumes (ms) */
export const NAV_SCROLL_RESET_MS = 1000;

/** Base delay for staggered skills animation (ms) */
export const ANIMATION_DELAY_BASE = 100;

/** Increment per item for staggered skills animation (ms) */
export const ANIMATION_DELAY_INCREMENT = 150;

export const getSkillAnimationDelay = (index: number): number =>
  ANIMATION_DELAY_BASE + index * ANIMATION_DELAY_INCREMENT;
