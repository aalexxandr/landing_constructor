# ADR 0001: Monorepo with Bun workspaces + Turborepo

## Status

Accepted (updated: migrated from npm workspaces to Bun)

## Context

The project has three distinct packages: a Next.js frontend (`apps/web`), a NestJS backend (`apps/api`), and a shared library (`packages/shared`) that both apps depend on. We need a way to:

- Share TypeScript types and Zod schemas between frontend and backend without publishing to npm.
- Run `bun run dev` once and start both apps in parallel.
- Run lint/test/build tasks across all packages efficiently.
- Keep dependency management simple enough that a recruiter can clone and run with just `bun install`.

## Decision

Use **Bun workspaces** for package linking and **Turborepo 2** for task orchestration.

- `package.json` at root declares `"workspaces": ["apps/*", "packages/*"]` (same format as npm workspaces — Bun supports it natively).
- `"packageManager": "bun@1.1.20"` field signals Bun to Turborepo and Corepack.
- `packages/shared` is referenced as `@workspace/shared` via TypeScript path aliases in `tsconfig.base.json`.
- `turbo.json` defines task pipelines: `dev` (persistent, no cache), `build` (with dependency ordering), `lint`, `typecheck`, `test`.
- `bun run dev` at root → Turbo runs `web#dev` and `api#dev` in parallel.
- Workspace-scoped scripts use `bun run --filter @workspace/api <script>` instead of npm's `-w` flag.
- Pre-commit hook uses `bunx lint-staged`; MCP server uses `bunx`.

## Consequences

- **Positive:** Single `bun install` sets up the entire repo — significantly faster than npm (no network waterfall, parallel downloads, binary lockfile `bun.lockb`).
- **Positive:** `@workspace/shared` changes are instantly reflected in both apps without a rebuild step in dev.
- **Positive:** Turbo caches build/lint/test outputs, making repeated CI runs fast.
- **Positive:** Bun is also a runtime — can run TypeScript files directly (`bunx tsx` or `bun prisma/seed.ts`) without extra tooling.
- **Positive:** The `"workspaces"` field format is identical to npm — no migration of workspace references needed.
- **Negative:** Bun must be installed on the developer's machine (`curl -fsSL https://bun.sh/install | bash`). Not as universally pre-installed as npm.
- **Negative:** `bun.lockb` is a binary lockfile — not human-readable in PRs. Use `bun install --frozen-lockfile` in CI.
- **Negative:** Some npm-specific CLI flags differ: workspace filter is `--filter` not `-w`.

## Alternatives considered

- **npm workspaces (original choice):** Slower installs, text lockfile `package-lock.json`. Replaced by Bun for better developer experience.
- **pnpm workspaces:** Stricter about phantom dependencies, better than npm. Not chosen because Bun offers comparable strictness with better speed and a simpler setup.
- **Yarn workspaces:** Mature but adds another tool. Not chosen for same reasons as pnpm.
- **nx:** More powerful but significantly more complex configuration. Overkill for a two-app monorepo.
