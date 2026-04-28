# ADR 0002: Zod as the single source of truth for block contracts

## Status

Accepted

## Context

Block data flows through multiple layers:

1. Admin form validation (React Hook Form, frontend)
2. API request body validation (NestJS DTO, backend)
3. Database write validation (before INSERT/UPDATE)
4. Database read validation (after SELECT, to catch DB drift)
5. TypeScript types consumed by block renderer components

Each layer could define its own schema/type independently, but that would create duplication and drift risk: a field added to the Zod schema but missed in the class-validator DTO, or a TS type that goes out of sync with what the API actually accepts.

## Decision

All block contracts and landing schemas live in `packages/shared/src/` as **Zod schemas**. All other layers derive from them:

- **TypeScript types:** `type Block = z.infer<typeof blockSchema>` — no separate interface files.
- **NestJS DTOs:** `class CreateLandingDto extends createZodDto(createLandingSchema) {}` via `nestjs-zod`.
- **RHF form validation:** `useForm({ resolver: zodResolver(blockSchema.shape.props) })`.
- **DB read validation:** `z.array(blockSchema).parse(landing.blocks)` in the service layer.

## Consequences

- **Positive:** Adding a new field to a block requires exactly one change (the Zod schema in `packages/shared`). TypeScript will flag every place that needs updating.
- **Positive:** The API, the form, and the DB validation are guaranteed to be in sync — they use the same schema instance.
- **Positive:** Zod's `.parse()` on DB reads catches schema drift (e.g., old data with a removed field) at read time, not at render time.
- **Negative:** Both `apps/web` and `apps/api` depend on `packages/shared`, which means `shared` must build before either app. Handled by Turborepo's `dependsOn: ["^build"]`.
- **Negative:** Zod is a runtime dependency in `packages/shared`, which means the frontend bundle includes it. Acceptable given it's already used in RHF resolvers.

## Alternatives considered

- **Class-validator on API, separate Zod on frontend:** Two schemas to maintain, easy to drift. Rejected.
- **JSON Schema as source:** Less ergonomic TypeScript type inference. Rejected.
- **TypeScript interfaces only (no runtime validation):** No runtime safety at API boundary or DB read. Rejected — the spec explicitly requires validation.
