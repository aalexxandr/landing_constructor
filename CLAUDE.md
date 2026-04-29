# Landing Builder — Claude guide

You are working on a landing-page builder. Admin assembles landings from a fixed library of 7 block types, edits content per block, publishes, and the result is rendered at `/landing/[slug]`.

## Map of the repo

- `apps/web` — Next.js 16 (App Router). Admin at `/admin`, public render at `/landing/[slug]`.
- `apps/api` — NestJS 11 + Prisma 6 + Postgres. REST API at `:4000/api`.
- `packages/shared` — Zod schemas (single source of truth for block contracts) + derived TS types. Used by both web and api.
- `docs/` — architecture, ADRs, conventions. **Read these before non-trivial changes.**
- `.claude/agents/code-reviewer.md` — call after completing any feature.

## Stack (do not swap without ADR)

Next.js 16, React 19.2, TS 5.7 strict, Tailwind 4 (admin only), CSS Modules (blocks only), shadcn/ui, Zustand, RHF + Zod, react-query, axios. NestJS 11, Prisma 6, nestjs-zod, Swagger, pino. Bun workspaces + Turborepo.

## Hard rules

1. **Zod is the source of truth.** Block contracts live in `packages/shared/src/blocks/`. The admin form, the renderer props, the API DTO, and DB validation all derive from the same schema. Never duplicate a schema.
2. **CSS Modules ONLY in `apps/web/src/blocks/`.** Tailwind ONLY outside that directory. Mixing them in one file is forbidden — it breaks style isolation between admin and rendered landing.
3. **No new block type without updating BOTH registries** — `packages/shared/src/blocks/registry.ts` (schema + defaults + label) AND `apps/web/src/blocks/registry.ts` (Component + Editor). The full procedure is in `docs/block-conventions.md` — follow it exactly.
4. **No raw SQL.** All DB access goes through Prisma via `PrismaService`.
5. **Migrations are committed.** After `prisma migrate dev`, commit the generated migration folder.
6. **API contract changes require updating `docs/api-contract.md`** in the same commit.
7. **Strict TypeScript.** No `any`, no `// @ts-ignore` without an explanation comment.
8. **No `console.log` in committed code.** Use `pino` on backend, react-query devtools or proper logger on frontend.

## Common commands

- `bun run dev` — from repo root: migrations + seed, then start web + api (set `SKIP_DB_BOOTSTRAP=1` to skip DB steps)
- `bun run db:setup` — migrations + seed only (optional; `bun run dev` already does this)
- `bun run db:reset` — wipe DB and re-seed
- `bun run typecheck` — across all packages
- `bun run lint`
- `bun run test`
- `bun run format`

## Local prerequisites

- Node 20+
- Docker (for Postgres)
- The DB must be up: `docker compose -f docker-compose.landing-test.yml up -d`

## Postgres MCP usage

The `.mcp.json` file connects Claude to the live Postgres instance directly. Use MCP queries for debugging without touching the API:

```sql
-- Check real blocks shape in DB
SELECT id, slug, status, jsonb_pretty(blocks::jsonb) FROM landings WHERE slug = 'demo';

-- Count blocks per landing
SELECT id, slug, jsonb_array_length(blocks::jsonb) AS block_count FROM landings;

-- Find all published landings
SELECT id, slug, title, status, updated_at FROM landings WHERE status = 'PUBLISHED';
```

Run `docker compose -f docker-compose.landing-test.yml up -d` before using MCP postgres tools.

## When in doubt

- Architectural question → check `docs/architecture.md` and the relevant ADR in `docs/adr/`.
- "How do I add a new block?" → `docs/block-conventions.md`.
- "How does the API behave?" → `docs/api-contract.md`.
- After finishing a unit of work → invoke the `code-reviewer` agent on the diff.
