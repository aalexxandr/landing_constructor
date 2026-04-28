# Tech Stack

This document lists all dependencies with a one-line rationale. Do not swap any of these without creating an ADR first.

---

## Frontend (`apps/web`)

| Package                       | Version | Why                                                                                 |
| ----------------------------- | ------- | ----------------------------------------------------------------------------------- |
| `next`                        | 16      | App Router, Turbopack stable by default, async params; SSR for public landing pages |
| `react`                       | 19.2    | Required by Next.js 16; View Transitions, `useEffectEvent()`                        |
| `typescript`                  | 5.7+    | Strict mode; `noUncheckedIndexedAccess`; full type safety end-to-end                |
| `tailwindcss`                 | 4       | Utility-first CSS for admin UI; keeps admin styles decoupled from block styles      |
| `@radix-ui/*` (via shadcn/ui) | latest  | Accessible headless primitives for admin UI (Dialog, Popover, etc.)                 |
| `zustand`                     | 5       | Minimal, hook-based editor state; no boilerplate; plays well with React 19          |
| `react-hook-form`             | 7       | Performant uncontrolled forms for block editors; integrates with Zod via resolver   |
| `@hookform/resolvers`         | 3       | `zodResolver` bridge between RHF and Zod schemas                                    |
| `@tanstack/react-query`       | 5       | Server state management (list, load, save landings); devtools; cache invalidation   |
| `axios`                       | 1       | HTTP client; consistent error handling; interceptors for base URL                   |
| `zod`                         | 3       | Imported from `@workspace/shared`; single source of truth for block contracts       |
| `lucide-react`                | latest  | Icon library; consistent with shadcn/ui design system                               |
| `lodash.isequal`              | 4       | Deep equality check for dirty tracking in Zustand store                             |
| `uuid`                        | 9       | Generate block IDs (`v4`) client-side                                               |

---

## Backend (`apps/api`)

| Package                    | Version | Why                                                                              |
| -------------------------- | ------- | -------------------------------------------------------------------------------- |
| `@nestjs/core`             | 11      | Structured modules, DI, decorators; makes large apps maintainable                |
| `@nestjs/common`           | 11      | Pipes, filters, interceptors, guards                                             |
| `@nestjs/platform-fastify` | 11      | Faster than Express; or `platform-express` — either works                        |
| `@nestjs/swagger`          | 8       | Auto-generates OpenAPI spec from decorators; `/api/docs`                         |
| `prisma`                   | 6       | Type-safe ORM; migrations; `Json` field maps directly to JSONB                   |
| `@prisma/client`           | 6       | Generated client with full TypeScript types                                      |
| `nestjs-zod`               | 4       | `createZodDto` — derives NestJS DTO classes from Zod schemas without duplication |
| `zod`                      | 3       | Block + Landing schemas from `@workspace/shared`                                 |
| `pino`                     | 9       | Structured JSON logging; production-ready                                        |
| `nestjs-pino`              | 4       | Integrates pino as NestJS `Logger`; request logging                              |
| `@nestjs/cors`             | 11      | CORS middleware; allows `localhost:3000`                                         |
| `helmet`                   | 8       | Sets security-related HTTP headers                                               |

---

## Shared (`packages/shared`)

| Package | Version | Why                                                                  |
| ------- | ------- | -------------------------------------------------------------------- |
| `zod`   | 3       | The only runtime dependency; all block and landing schemas live here |

---

## Tooling (root)

| Package       | Version | Why                                                                                                               |
| ------------- | ------- | ----------------------------------------------------------------------------------------------------------------- |
| `bun`         | 1.1+    | Package manager and runtime; replaces npm; fast installs, native workspace support                                |
| `turbo`       | 2       | Monorepo task orchestration; parallel dev, build, lint, test with caching; detects bun via `packageManager` field |
| `prettier`    | 3       | Consistent code formatting; runs in pre-commit via lint-staged                                                    |
| `eslint`      | 9       | Flat config; custom rule enforces CSS Modules / Tailwind boundary                                                 |
| `husky`       | 9       | Git hooks management; runs lint-staged on pre-commit via `bunx lint-staged`                                       |
| `lint-staged` | 15      | Runs prettier + eslint only on staged files; keeps commits fast                                                   |
| `typescript`  | 5.7+    | Shared `tsconfig.base.json`; all packages extend it                                                               |

---

## Testing

| Package            | Version | Why                                                                  |
| ------------------ | ------- | -------------------------------------------------------------------- |
| `vitest`           | 2       | Unit tests for schemas (shared) and services (api); fast, ESM-native |
| `@playwright/test` | 1       | E2E test for the full create → publish → render flow                 |

---

## Infrastructure

| Tool                                    | Why                                                                       |
| --------------------------------------- | ------------------------------------------------------------------------- |
| Docker Compose                          | Runs Postgres 16-alpine locally; single `docker-compose.landing-test.yml` |
| `@modelcontextprotocol/server-postgres` | MCP server for direct DB queries from Claude Code                         |
