---
name: brand-identity
description: >-
  Provides the single source of truth for Aliya Sayed Portfolio (aliya.sayed)
  brand guidelines, design tokens, tech stack constraints, and voice/tone rules.
  Use when generating UI components, styling public or admin pages, choosing
  libraries, writing user-facing copy, or creating brand assets.
---

# Brand Identity & Guidelines

**Brand Name:** Aliya Sayed Portfolio (`aliya.sayed`)

This skill defines the visual, technical, and editorial constraints for `aliya.sayed` across both the public Celer-inspired alternating dual-surface portfolio and the minimalist `/admin` CMS dashboard.

## Reference Documentation

Consult the specific resource file matching the task before making changes. Do not guess colors, fonts, dependencies, or copy rules.

### For Visual Design & UI Styling

Read exact public and admin color palettes, typography families, motion curves, spacing, radii, and z-index scales here:

- [resources/design-tokens.json](./resources/design-tokens.json)

### For Coding & Component Implementation

Read the required frameworks, styling architecture, accessibility rules, performance guardrails, and forbidden patterns here:

- [resources/tech-stack.md](./resources/tech-stack.md)

### For Copywriting & Content Generation

Read the brand persona, grammar mechanics, heading rules, and terminology table here:

- [resources/voice-tone.md](./resources/voice-tone.md)

## Workflow Checklist

```markdown
- [ ] Identify the surface (`public` dual-surface portfolio vs. `/admin` CMS shell)
- [ ] Read `resources/design-tokens.json` and use CSS custom properties (`var(--...)`) rather than hardcoded hex values
- [ ] Read `resources/tech-stack.md` to confirm SCSS Modules, Next.js 16/React 19, WCAG 2.1 AA, and GPU-only motion rules
- [ ] Read `resources/voice-tone.md` when authoring headings, labels, case study copy, or UI messages
- [ ] Preserve backward compatibility with the `PortfolioData` D1 schema and `/admin` editors
- [ ] Verify reduced-motion (`prefers-reduced-motion: reduce`), keyboard focus visibility, and dark/light contrast
```
