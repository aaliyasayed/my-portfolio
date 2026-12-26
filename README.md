# Aliya Sayed — Portfolio

Portfolio site built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **SASS**. Deployed to **Cloudflare Workers** via [`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare).

- **Home** (`/`) — scroll sections loaded from D1
- **Projects** (`/projects`) — separate page
- **Blog** (`/blog`) — placeholder route

---

## Quick start

```bash
npm install
npm run dev
```

Requires **Node.js 20+**. Dev server: <http://localhost:3000>.

`dev` uses **nodemon** to restart when files under `src/` change.

---

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Next.js dev server (nodemon watches `src`) |
| `npm run dev:3001` | Next.js dev server on port 3001 |
| `npm run db:migrate:local` | Apply D1 migrations to the local SQLite database |
| `npm run build` | Generate Worker env types + production build |
| `npm run start` | Run production build locally |
| `npm run preview` | OpenNext build + preview in Workers runtime |
| `npm run deploy` | OpenNext build + deploy to Cloudflare |
| `npm run cf-typegen` | Generate Worker env types (`cloudflare-env.d.ts`) |
| `npm run lint` | ESLint |

---

## Project layout

```
.
├── middleware.ts              # Protects /admin and /api/admin/*
├── src/
│   ├── app/
│   │   ├── (site)/            # Public: /, /projects, /blog
│   │   ├── admin/             # /admin CMS + login
│   │   └── api/               # contact, admin (portfolio, upload, auth)
│   ├── features/
│   │   ├── portfolio/         # Home sections, nav context, providers
│   │   ├── admin/             # CMS shell, section editors, form UI
│   │   ├── projects/          # /projects page
│   │   └── blog/              # Placeholder
│   ├── components/            # Shared UI (navbar, section, modal, …)
│   ├── lib/                   # D1/R2, auth, portfolio, seo, html, …
│   ├── hooks/, templates/, constants/, styles/
├── public/
├── next.config.ts
├── open-next.config.ts
└── wrangler.jsonc             # D1 + R2 bindings (local in dev by default)
```

Home page: [`src/app/(site)/page.tsx`](src/app/(site)/page.tsx) → `HomePage` → `getPortfolio()` from D1.

---

## Architecture

Feature slices separate **public site** code from **admin CMS** code. Data still lives in one D1 document (`src/lib/types.ts`).

### `src/lib` (flat)

| File | Role |
|------|------|
| `types.ts` | Portfolio document TypeScript types |
| `portfolio.ts` | D1 load/save + schema validation |
| `seo.ts` | Next.js metadata from `meta.seo` |
| `html.ts` | Rich-text normalize + sanitize |
| `auth.ts` | Admin session + credentials |
| `db.ts` | Cloudflare D1 / R2 bindings |
| `media.ts` | R2 upload validation + public URLs |
| `analytics.ts` | Umami client tracking |
| `throttle.ts` | Scroll handler throttle |

### Feature boundaries

| Feature | Responsibility | Must not contain |
|---------|----------------|------------------|
| `features/portfolio/` | Home page sections (views), nav context, home composer | Admin editors, form fields |
| `features/admin/` | Shell, editor UI, all tab editors, admin registry | Public section views |
| `features/projects/` | `/projects` public page, nav merge helper | Admin editor (in admin) |
| `features/blog/` | Future blog routes | — |
| Shared UI | `src/components/` (flat: `button/`, `navbar/`, `section/`, …) |

### Features folder layout

```
src/features/
├── portfolio/                 # Public home (/)
│   ├── registry.ts            # Section views + resolveProps only
│   ├── home-page.tsx
│   ├── providers.tsx
│   ├── context/
│   ├── sections/{name}/       # {name}.tsx + styles only
│   └── components/            # Portfolio-only widgets
│
├── admin/                     # /admin CMS
│   ├── registry.ts            # All editor tabs
│   ├── types.ts               # EditorOnChange
│   ├── summaries.ts           # List item summary helpers
│   ├── admin-editor.tsx       # AdminEditor shell
│   ├── sections/{name}/       # {name}-editor.tsx per portfolio section
│   ├── meta/                  # meta-editor.tsx (navigation + SEO)
│   ├── projects/              # projects-editor.tsx
│   └── shell/, form-fields/, …
│
└── projects/
    ├── projects-page.tsx
    └── nav.ts
```

### Adding a home portfolio section

1. Types in `src/lib/types.ts`; validation in `src/lib/portfolio.ts`.
2. `features/portfolio/sections/{name}/{name}.tsx` (+ styles, `index.ts`).
3. One entry in `features/portfolio/registry.ts` (public view).
4. `features/admin/sections/{name}/{name}-editor.tsx`.
5. One entry in `features/admin/registry.ts` (`navOptions`).

### Adding a feature route (e.g. blog)

1. `features/blog/` — public page component(s).
2. `app/(site)/blog/page.tsx`.
3. If CMS-driven: `features/admin/…` editor + tab in `features/admin/registry.ts`.
4. Do **not** add to `portfolio/registry.ts` unless it is a scroll section on `/`.

### Projects page

- Data: `portfolio.projects` (`visible`, `navLabel`, `heading`, `subheading`).
- Public: `features/projects/` + `app/(site)/projects/page.tsx`.
- Admin: `features/admin/projects/projects-editor.tsx` (Projects tab).
- Nav: `meta.navigation` resolved by `resolveNavItems()` in site layout (per-link `visible` + projects page toggle).

---

## Environment variables

Local (`.env.local`):

```
AUTH_SECRET=...                    # min 16 chars — admin session cookies
R2_PUBLIC_BASE_URL=https://...     # public base for R2 uploads
BREVO_API_KEY=...
CONTACT_RECIPIENT_EMAIL=...
CONTACT_SENDER_EMAIL=...
NEXT_PUBLIC_SITE_URL=https://your-domain.example
NEXT_PUBLIC_UMAMI_WEBSITE_ID=...
```

Admin username/password live in D1 (`admin_users`), not env vars.

---

## Data (D1 + R2)

Portfolio content is one JSON document in D1 (`portfolio` table, `id = 'default'`).

`wrangler.jsonc` uses local SQLite and R2 simulation in `next dev` by default (no `wrangler login` required). Run `npm run db:migrate:local` to apply migrations locally. Set `"remote": true` on the D1/R2 bindings only when you want `next dev` to hit live Cloudflare resources.

**Primary edit path:** `/admin` (or `PUT /api/admin/portfolio`).

Portfolio JSON must match `src/lib/types.ts` — invalid documents fail at load time with a schema error.

### Emergency: edit D1 directly

```bash
npx wrangler d1 execute aliya-sayed-portfolio-db --remote \
  --command "SELECT data FROM portfolio WHERE id='default';"
```

Or use the [Cloudflare D1 dashboard](https://dash.cloudflare.com). Prefer the admin UI for normal edits.

### Admin setup (one-time)

1. Ensure D1 has `portfolio` and `admin_users` tables (already on remote).
2. Create R2 bucket: `npx wrangler r2 bucket create aliya-sayed-portfolio-media`
3. Set public access / custom domain; set `R2_PUBLIC_BASE_URL`.
4. `.env.local`: `AUTH_SECRET`, `R2_PUBLIC_BASE_URL`.
5. Open `/admin/login` (default user from seed — change password in D1 after first login).

---

## Admin CMS (`/admin`)

Tabs: **Hero**, **About**, **Skills**, **Experience**, **Education**, **Contact**, **Projects**, **Meta Data** (navigation + SEO).

Media uploads go to R2 (`photos/`, `logos/`, `resumes/`, `bgs/`). Store the returned public URL in portfolio fields.

---

## Deploy

```bash
npx wrangler login
npx wrangler secret put AUTH_SECRET
npx wrangler secret put R2_PUBLIC_BASE_URL
npx wrangler secret put BREVO_API_KEY
npx wrangler secret put CONTACT_RECIPIENT_EMAIL
npx wrangler secret put CONTACT_SENDER_EMAIL
npm run deploy
```

`NEXT_PUBLIC_*` values live in `wrangler.jsonc` `vars`. `next.config.ts` reads them at build time (so Cloudflare Pages CI works without duplicating env in the dashboard). Override with `.env.local` or Pages environment variables if needed.

Preview Workers runtime locally: `npm run preview`.

---

## Notes

- Home is **dynamic** (`force-dynamic`) — content from D1 each request.
- **No `next/image`** — static assets in `public/` with long cache via `public/_headers`.
- **Node runtime** in Workers (OpenNext); do not add `runtime = 'edge'` to routes.
- Optional ISR: uncomment R2 incremental cache in `wrangler.jsonc` + `open-next.config.ts`.
- Commits follow Conventional Commits via the workspace skill [`.agents/skills/committing-and-pushing/SKILL.md`](.agents/skills/committing-and-pushing/SKILL.md).
