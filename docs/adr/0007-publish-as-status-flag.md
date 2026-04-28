# ADR 0007: Publishing as a status flag, not a separate table

## Status

Accepted

## Context

Landings need to be either publicly visible or hidden. When published, a landing should be accessible at `/landing/[slug]`; when unpublished (draft), the same URL returns 404.

Several approaches exist:

1. A `status` enum column on `Landing` (`DRAFT` | `PUBLISHED`).
2. A separate `published_landings` table that stores a snapshot of the published version.
3. A `published_at` timestamp column (null = draft, non-null = published).

The spec also explicitly rules out versioning and undo/redo — there is no requirement to keep the published version frozen while the draft evolves.

## Decision

Use a **`status` enum column** on the `Landing` model:

```prisma
enum LandingStatus {
  DRAFT
  PUBLISHED
}

model Landing {
  ...
  status LandingStatus @default(DRAFT)
  ...
  @@index([status])
}
```

- `POST /api/landings/:id/publish` sets `status = PUBLISHED`. Requires `blocks.length >= 1`.
- `POST /api/landings/:id/unpublish` sets `status = DRAFT`.
- `GET /api/landings/by-slug/:slug` returns 404 if `status != PUBLISHED`.

Edits to a published landing (via `PATCH`) immediately affect the public page — there is no draft/published divergence.

## Consequences

- **Positive:** Minimal schema complexity — one extra column, one index.
- **Positive:** No duplication of block data between a "draft" and "published" copy.
- **Positive:** Simple state machine: `DRAFT ↔ PUBLISHED`. Easy to reason about.
- **Positive:** The `@@index([status])` covers the common query pattern (list published landings).
- **Negative:** No version history — saving while published immediately changes the public page. This is acceptable per spec (no versioning required).
- **Negative:** No way to stage changes privately before going live (edit DRAFT, then publish atomically). Would require a separate draft/published row per landing, which is explicitly out of scope.

## Alternatives considered

- **Separate `published_landings` table (snapshot on publish):** Supports editing without affecting the live page, but duplicates block data and requires sync logic. Rejected — versioning is out of scope.
- **`published_at` timestamp:** Functionally equivalent to a boolean flag but less expressive. Doesn't support additional future states (e.g., `ARCHIVED`). Rejected in favor of the more extensible enum.
- **Soft delete + published flag together:** Adds more complexity. Rejected — YAGNI for a demo project.
