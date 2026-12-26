---
name: committing-and-pushing
description: >-
  Stages, validates, commits, and pushes changes for the Aliya Sayed Next.js
  portfolio repository using Conventional Commits, logical commit grouping,
  secret checks, build verification, and push confirmation. Use when the user
  asks to commit, stage, push, or prepare changes for Git in this repo.
---

# Committing and Pushing

## When to use this skill
- User asks to stage, commit, or push changes in this portfolio repository.
- User wants uncommitted work split into clean, logical Conventional Commits.
- User asks to review pending Git changes for secrets or build readiness before pushing.

## Workflow
Copy this checklist and update each item as you go (**Plan → Validate → Execute**):

```markdown
- [ ] Plan: Inspect current branch, upstream tracking, `git status`, and `git diff --stat`
- [ ] Validate (secrets): Confirm no ignored files or leaked secrets appear in diffs or untracked files
- [ ] Plan (grouping): Organize changes into logical Conventional Commit groups and share the plan
- [ ] Validate (build): Run `npm run build` (`cf-typegen` + `next build`) and confirm exit code 0
- [ ] Execute (commit): Stage each group explicitly with `git add <paths>` and commit it
- [ ] Verify: Review `git log -n <count> --stat` and `git status`
- [ ] Confirm & push: Ask the user for explicit confirmation before running `git push` (with `-u origin <branch>` if no upstream exists)
```

## Instructions

### Heuristics & Guardrails (High Freedom)
- **Group logically**: Split unrelated changes into separate commits (for example, config/tooling, D1 migrations, `features/portfolio/`, `features/admin/`, `features/projects/`, and docs). Keep a single commit only when all edits serve one cohesive change.
- **Protect secrets & generated files**: Never stage `.env`, `.env*.local`, `.dev.vars`, `.dev.vars.*`, `cloudflare-env.d.ts`, `next-env.d.ts`, `.next/`, `.open-next/`, `.wrangler/`, or `tsconfig.tsbuildinfo`. Scan diffs for real values of `BREVO_API_KEY`, `AUTH_SECRET`, passwords, API keys, or tokens before staging.
- **Build gate**: Stop and fix or report errors if `npm run build` fails. Do not commit broken code.
- **Git safety**: Never use `--no-verify`, never force-push (`--force` / `-f`), and never rewrite published commits unless the user explicitly instructs you to.
- **Push confirmation**: Always pause and confirm the target branch, remote, and commit list with the user before running `git push`.

### Commit Message Template (Medium Freedom)
Follow Conventional Commits. See [commit-conventions.md](./resources/commit-conventions.md) for types, scopes, and repo-specific grouping examples.

```text
<type>(<scope>): <short imperative summary>

- Optional concise bullet explaining why or key impact for multi-file commits
```

### Exact Commands (Low Freedom)

**1. Inspect state and upstream tracking:**
```bash
git branch -vv
git status --short
git diff --stat
```

**2. Validate build (runs `cf-typegen` and `next build`):**
```bash
npm run build
```

**3. Stage explicitly per logical group and commit (avoid blind `git add -A` when splitting):**
```bash
git add <path1> <path2>
git diff --cached --stat
git commit -m "<type>(<scope>): <short imperative summary>"
```

**4. Verify commits:**
```bash
git log -n 5 --stat
git status --short
```

**5. Push only after explicit user confirmation:**
```bash
# If branch already tracks a remote branch:
git push

# If branch has no upstream yet (e.g., redesign):
git push -u origin <branch>
```

## Resources
- Conventional Commit types, scopes, and grouping examples: [commit-conventions.md](./resources/commit-conventions.md)
