# Landing Builder

A landing-page constructor built as a technical test task. Admin assembles landings from a library of 7 block types, edits content, publishes, and the result is server-side rendered at a public URL.

---

## Quick start

```bash
git clone <repo>
cd <repo>

# 1. Install dependencies (bun workspaces installs all packages)
bun install

# 2. Start Postgres (same credentials as the API dev defaults)
docker compose -f docker-compose.landing-test.yml up -d

# 3. Start web + API — migrations and demo seed run once, then both apps start
bun run dev
```

No `.env` file is required for local work: the same database URL as Docker Compose is used by default. For production, set `DATABASE_URL` and use `SKIP_DB_BOOTSTRAP=1` (see `apps/api/.env.example`). Use `bun run dev` from the **repository root** so the DB is prepared before the API and web start.

After step 3:

- Admin UI: http://localhost:3000 (redirects to `/admin`)
- API: http://localhost:4000/api
- Swagger: http://localhost:4000/api/docs
- Demo landing: http://localhost:3000/landing/demo

---

## Tech stack

| Layer        | Technology                                                          |
| ------------ | ------------------------------------------------------------------- |
| Frontend     | Next.js 16, React 19.2, TypeScript 5.7 strict                       |
| Admin UI     | Tailwind CSS 4, shadcn/ui, Zustand, React Hook Form, TanStack Query |
| Public pages | CSS Modules, Next.js Server Components (SSR)                        |
| Backend      | NestJS 11, Prisma 6, PostgreSQL 16                                  |
| Validation   | Zod (single source of truth in `packages/shared`)                   |
| API docs     | Swagger at `/api/docs`                                              |
| Monorepo     | Bun workspaces + Turborepo 2                                        |
| Tests        | Vitest (unit), Playwright (e2e)                                     |

---

## Repo layout

```
landing-builder/
├── apps/
│   ├── web/              # Next.js 16 frontend
│   │   ├── src/app/admin/       # Admin UI (list, create, editor)
│   │   ├── src/app/landing/     # Public SSR rendering
│   │   ├── src/blocks/          # Block renderers (CSS Modules)
│   │   └── src/editors/         # Block editor forms (RHF + Zod)
│   └── api/              # NestJS 11 backend
│       ├── src/landings/        # CRUD + publish/unpublish
│       └── prisma/              # Schema, migrations, seed
├── packages/
│   └── shared/           # Zod schemas, TS types (used by both apps)
├── docs/                 # Architecture, API contract, ADRs, stack
└── .claude/              # Claude Code configuration (agents, settings)
```

---

## How it works

**Admin flow:** The user opens `/admin`, creates a landing (title + auto-generated slug), then enters the editor. The editor has three panels: a block library on the left, a live canvas in the center, and a block editor panel on the right. Clicking `+ Hero` adds a hero block with default props. Clicking the gear icon opens the editor form — changes appear live on the canvas. Arrows reorder blocks. Save sends a `PATCH` to the API. Publish requires at least one block and sets `status=PUBLISHED`.

**Public render:** The page at `/landing/[slug]` is a Next.js Server Component. It fetches the landing from the API (`GET /api/landings/by-slug/:slug`) — returns 404 if the landing is in DRAFT state. The blocks array is rendered by `<BlockRenderer />`, which maps each block's `type` to its React component. The result is fully server-side rendered HTML.

**Validation:** Zod schemas in `packages/shared` are the single source of truth. The same schema validates the API request body (via `nestjs-zod`), the editor form fields (via `zodResolver`), and the DB read output (re-parsed on every read to catch drift).

---

## Useful commands

```bash
bun run dev              # From repo root: migrate + seed once, then web + api (use SKIP_DB_BOOTSTRAP=1 to skip)
bun run db:setup         # Migrations + seed only (optional; `bun run dev` already does this)
bun run db:reset         # Wipe DB and re-seed
bun run typecheck        # TypeScript check across all packages
bun run lint             # ESLint across all packages
bun run test             # Vitest unit tests
bun run build            # Production build
bun run format           # Prettier format
```

---

## Acceptance check

Run through this checklist to verify a correct setup:

- [ ] `bun install` completes without errors
- [ ] `docker compose -f docker-compose.landing-test.yml up -d` starts Postgres
- [ ] `bun run dev` (from the repo root) runs migrations + seed, then starts web (3000) and API (4000)
- [ ] `http://localhost:3000` redirects to `/admin`
- [ ] `http://localhost:3000/landing/demo` renders all 7 blocks
- [ ] Creating a new landing and adding blocks works end-to-end
- [ ] Publish → View opens the public landing in a new tab
- [ ] Unpublished slug returns 404
- [ ] `bun run typecheck` passes
- [ ] `bun run lint` passes
- [ ] `bun run test` passes
- [ ] Swagger is accessible at `http://localhost:4000/api/docs`

---

## Architecture

See [`docs/architecture.md`](docs/architecture.md) for a full diagram of data flows and module boundaries.

See [`docs/adr/`](docs/adr/) for architectural decision records explaining each major technology choice.
