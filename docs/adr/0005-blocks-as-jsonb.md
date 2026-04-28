# ADR 0005: Blocks stored as JSONB column on Landing, not as a separate table

## Status

Accepted

## Context

Block data is heterogeneous: a `hero` block has `title`, `subtitle`, `ctaLabel`; a `features` block has `title` and an array of `{ title, description }` items. Storing this in a normalized relational schema would require either:

- A single `blocks` table with many nullable columns (one per possible prop), or
- A separate table per block type (7 tables + 7 sets of JOIN queries).

Both approaches create significant complexity for a structure that is fundamentally a typed JSON blob.

The project is a monorepo demo with one `Landing` model and no plans for cross-block queries (e.g., "find all landings that have a hero block with title containing X").

## Decision

Store `blocks` as a `Json` column (maps to JSONB in Postgres) on the `Landing` model:

```prisma
model Landing {
  ...
  blocks Json @default("[]")
  ...
}
```

- On **write**: Zod validates the array via `CreateLandingDto` / `UpdateLandingDto` before saving.
- On **read**: The service parses `z.array(blockSchema).parse(landing.blocks)` before returning — catching any DB drift.
- The typed `Block[]` type is used throughout the application; the JSONB is treated as an opaque store.

## Consequences

- **Positive:** No migrations needed when adding a new block type's props (only Zod schema changes).
- **Positive:** Simple Prisma model — one table, no JOINs for block data.
- **Positive:** Postgres JSONB is indexable if we ever need to query block contents.
- **Positive:** The entire landing including all blocks is fetched in a single query.
- **Negative:** No relational integrity on block data — enforced by application-level Zod validation instead of DB constraints.
- **Negative:** Can't do efficient SQL queries across individual block props without JSONB operators.
- **Negative:** If blocks grow very large, a single row could become large (mitigated by the max 6-item arrays and the small number of block types).

## Alternatives considered

- **Separate `blocks` table with `landing_id` FK and `type`/`props` columns:** Normalized but requires LEFT JOIN on every landing read. With 7+ block types, either sparse columns or 7 separate tables. Rejected — adds complexity without benefit for this use case.
- **EAV (Entity-Attribute-Value) pattern:** Maximum flexibility but makes typed queries extremely hard. Rejected.
- **Separate `published_blocks` snapshot:** Discussed but rejected — see ADR 0007 for publish strategy.
