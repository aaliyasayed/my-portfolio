# Commit Conventions & Grouping Guide

Repo-specific reference for `committing-and-pushing`.

## Commit Types
- `feat`: New feature, section, route, or CMS capability.
- `fix`: Bug fix, broken style, layout issue, or validation fix.
- `refactor`: Code restructure or migration cleanup without changing behavior.
- `style`: Visual/SASS/CSS tweaks or formatting-only edits.
- `docs`: Documentation updates (`README.md`, skill docs, comments).
- `chore`: Config, `.gitignore`, editor settings, or repository housekeeping.
- `build`: Next.js, OpenNext, Wrangler, TypeScript, or build script changes.
- `perf`: Performance or caching improvements.

## Repo Scopes
| Scope | Area |
|-------|------|
| `portfolio` | Public home sections and composer (`src/features/portfolio/`) |
| `admin` | Admin CMS shell, editors, and auth (`src/features/admin/`, `src/app/admin/`) |
| `projects` | Projects route and components (`src/features/projects/`) |
| `blog` | Blog route and components (`src/features/blog/`) |
| `api` | Route handlers (`src/app/api/`) and `middleware.ts` |
| `db` | D1 schema, migrations (`migrations/`), and `src/lib/db.ts` / `portfolio.ts` |
| `ui` | Shared components (`src/components/`) |
| `styles` | Global SASS variables and mixins (`src/styles/`) |
| `config` | `wrangler.jsonc`, `next.config.ts`, `open-next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `.gitignore` |
| `deps` | `package.json`, `package-lock.json` |
| `docs` | `README.md`, `.agents/skills/` |

## Examples
- `feat(admin): add projects editor tab and nav toggle`
- `feat(portfolio): migrate hero section to Next.js app router`
- `feat(db): add initial D1 migration for portfolio and admin_users`
- `fix(ui): correct navbar scroll offset on mobile`
- `chore(config): ignore .env, .dev.vars.*, and Thumbs.db`
- `docs: update README scripts and local D1/R2 setup`

## Grouping a Large Migration
When many files are modified (such as the React/Vite → Next.js + OpenNext + Admin CMS migration), split commits in dependency order so each stays readable:
1. `chore(config)` / `build(config)` — `.gitignore`, `next.config.ts`, `open-next.config.ts`, `wrangler.jsonc`, `tsconfig.json`, `eslint.config.mjs`, removed Vite files.
2. `chore(deps)` — `package.json` and `package-lock.json`.
3. `feat(db)` — `migrations/` and D1/R2 helpers under `src/lib/`.
4. `feat(ui)` / `style(styles)` — shared components (`src/components/`), `src/styles/`, `src/hooks/`, `src/constants/`, `public/`.
5. `feat(portfolio)` — public home sections and `src/app/(site)/`.
6. `feat(projects)` / `feat(blog)` — dedicated public routes.
7. `feat(admin)` — CMS shell, editors, `src/app/admin/`, `middleware.ts`, and `src/app/api/`.
8. `docs` — `README.md` and `.agents/skills/`.
