# Architecture

## High-level diagram

```mermaid
graph TD
    Browser["Browser"]

    subgraph web ["apps/web — Next.js 16"]
        AdminSPA["Admin SPA\n/admin/**\n(Client Components)"]
        PublicSSR["Public Landing\n/landing/[slug]\n(Server Component)"]
        BlockRenderer["BlockRenderer\n(shared React components)"]
    end

    subgraph api ["apps/api — NestJS 11"]
        Controller["LandingsController"]
        Service["LandingsService"]
        Filter["HttpExceptionFilter"]
        Swagger["/api/docs (Swagger)"]
    end

    subgraph db ["Infrastructure"]
        Prisma["Prisma 6 ORM"]
        Postgres["PostgreSQL 16\nlandings table\nblocks: JSONB"]
    end

    subgraph shared ["packages/shared"]
        ZodSchemas["Zod Schemas\n(block contracts,\nLanding schema)"]
        Types["Derived TS Types"]
    end

    Browser -->|"CRUD /api/landings"| AdminSPA
    Browser -->|"GET /landing/[slug]"| PublicSSR
    AdminSPA -->|"axios + react-query"| Controller
    PublicSSR -->|"fetch (server-side)"| Controller
    Controller --> Filter
    Controller --> Service
    Service --> Prisma
    Prisma --> Postgres
    PublicSSR --> BlockRenderer
    AdminSPA --> BlockRenderer
    ZodSchemas -->|"imported by"| Service
    ZodSchemas -->|"imported by"| AdminSPA
    ZodSchemas --> Types
```

## Data flow: Create → Edit → Save → Publish → Render

```mermaid
sequenceDiagram
    participant User
    participant AdminSPA as "Admin SPA"
    participant API as "NestJS API"
    participant DB as "Postgres"
    participant PublicPage as "Public /landing/[slug]"

    User->>AdminSPA: Fill title + slug, click Create
    AdminSPA->>API: POST /api/landings
    API->>DB: INSERT INTO landings
    DB-->>API: {id, slug, status: DRAFT, blocks: []}
    API-->>AdminSPA: LandingResponse
    AdminSPA->>AdminSPA: redirect to /admin/[id]/edit

    User->>AdminSPA: Add blocks, edit content
    AdminSPA->>AdminSPA: Zustand store updates (live preview)

    User->>AdminSPA: Click Save
    AdminSPA->>API: PATCH /api/landings/:id {title, slug, blocks}
    API->>API: Zod validates blocks array
    API->>DB: UPDATE landings SET blocks = ...
    DB-->>API: updated record
    API-->>AdminSPA: LandingResponse
    AdminSPA->>AdminSPA: markSaved() — dirty = false

    User->>AdminSPA: Click Publish
    AdminSPA->>API: POST /api/landings/:id/publish
    API->>API: check blocks.length >= 1
    API->>DB: UPDATE SET status = PUBLISHED
    DB-->>API: ok
    API-->>AdminSPA: LandingResponse {status: PUBLISHED}

    User->>PublicPage: GET /landing/[slug]
    PublicPage->>API: GET /api/landings/by-slug/:slug
    API->>DB: SELECT WHERE slug = ? AND status = PUBLISHED
    DB-->>API: landing with blocks
    API->>API: z.array(blockSchema).parse(blocks)
    API-->>PublicPage: LandingResponse
    PublicPage->>PublicPage: SSR render via BlockRenderer
    PublicPage-->>User: HTML page
```

## Validation layers (Zod fires at every boundary)

```mermaid
graph LR
    subgraph Frontend
        RHF["React Hook Form\nzodResolver(blockSchema.shape.props)\nLive form validation"]
        StoreUpdate["Zustand store.updateBlockProps\n(typed Block, no raw cast)"]
    end

    subgraph API_Layer ["NestJS API"]
        DTO["DTO via createZodDto()\nvalidates request body on write"]
        ServiceRead["Service read path\nz.array(blockSchema).parse(dbResult.blocks)\nCatches DB drift"]
    end

    subgraph SharedSchemas ["packages/shared (single source)"]
        BlockSchemas["7 block schemas\n+ union + registry"]
        LandingSchema["Landing schema\n+ createLanding + updateLanding"]
    end

    BlockSchemas --> RHF
    BlockSchemas --> DTO
    BlockSchemas --> ServiceRead
    LandingSchema --> DTO
    RHF --> StoreUpdate
```

## Module structure

```
apps/web/src/
├── app/              # Next.js routes
│   ├── admin/        # Client components (Zustand + react-query)
│   └── landing/      # Server component (SSR, fetch from API)
├── blocks/           # Pure presentational components (CSS Modules)
├── editors/          # RHF forms for editing block props (Tailwind)
├── editor/           # Editor UI shell: Canvas, BlockLibrary, store
├── components/ui/    # shadcn/ui copies
└── lib/              # api.ts (axios), queries.ts (react-query), utils

apps/api/src/
├── landings/         # LandingsModule: controller + service + DTOs
├── prisma/           # PrismaModule + PrismaService
└── common/
    ├── filters/      # HttpExceptionFilter (uniform error envelope)
    ├── pipes/        # ZodValidationPipe
    └── interceptors/ # LoggingInterceptor
```

## Key architectural decisions

All decisions are documented as ADRs in `docs/adr/`. Summary:

| #    | Decision                                   | Rationale                                                |
| ---- | ------------------------------------------ | -------------------------------------------------------- |
| 0001 | npm workspaces + Turborepo                 | Monorepo with shared types without pnpm requirement      |
| 0002 | Zod as single source of truth              | One schema → TS types + API validation + form validation |
| 0003 | CSS Modules for blocks, Tailwind for admin | Style isolation between admin and public landing pages   |
| 0004 | Arrows instead of drag-and-drop            | Simpler implementation, no DnD library needed            |
| 0005 | Blocks as JSONB on Landing model           | Heterogeneous schema avoids sparse relational tables     |
| 0006 | NestJS on backend                          | Structured modules, DI, decorators, Swagger integration  |
| 0007 | Publish as status flag                     | Simple state machine, no separate published table        |
