# Block Conventions

**This is the primary reference for Claude when working with blocks.**

---

## Block contract

Every block is a discriminated union member with shape:

```ts
{
  id: string;   // UUID, generated on addBlock
  type: string; // literal, unique per block type
  props: { ... } // type-specific, defined by Zod schema
}
```

The full union is `Block = z.infer<typeof blockSchema>` from `packages/shared/src/blocks/union.ts`.

---

## Currently registered blocks

| Type       | Label    | File                                     |
| ---------- | -------- | ---------------------------------------- |
| `header`   | Header   | `packages/shared/src/blocks/header.ts`   |
| `hero`     | Hero     | `packages/shared/src/blocks/hero.ts`     |
| `text`     | Text     | `packages/shared/src/blocks/text.ts`     |
| `image`    | Image    | `packages/shared/src/blocks/image.ts`    |
| `features` | Features | `packages/shared/src/blocks/features.ts` |
| `cta`      | CTA      | `packages/shared/src/blocks/cta.ts`      |
| `footer`   | Footer   | `packages/shared/src/blocks/footer.ts`   |

---

## Procedure: add a new block

Follow these steps in order. Do not skip any. After step 10, all TypeScript exhaustiveness checks must pass.

```
0. Decide on a type slug (lowercase, no hyphens): e.g. "testimonials".

1. packages/shared/src/blocks/testimonials.ts:
   - export `testimonialsSchema` (baseBlockSchema.extend with type literal + props)
   - export `TestimonialsBlock` type (z.infer<typeof testimonialsSchema>)
   - export `testimonialsDefaultProps` (satisfies TestimonialsBlock['props'])

2. packages/shared/src/blocks/union.ts:
   - import testimonialsSchema
   - add to z.discriminatedUnion('type', [..., testimonialsSchema])

3. packages/shared/src/blocks/registry.ts:
   - import { testimonialsSchema, testimonialsDefaultProps } from './testimonials'
   - add entry: testimonials: { schema: testimonialsSchema, defaults: testimonialsDefaultProps, label: 'Testimonials' }

4. packages/shared/src/index.ts:
   - add re-export: export * from './blocks/testimonials'
   (only if the file doesn't use wildcard re-exports from the blocks directory)

5. apps/web/src/blocks/Testimonials/Testimonials.tsx
   - Pure presentational React component
   - No "use client" directive
   - Props interface: { props: TestimonialsBlock['props'] }
   - Must work in both SSR and client contexts
   - Import styles from './Testimonials.module.css'

6. apps/web/src/blocks/Testimonials/Testimonials.module.css
   - Styles for the block
   - BEM-ish class names: .testimonials, .testimonials__item, etc.
   - NO Tailwind utilities — CSS Modules only in this directory

7. apps/web/src/blocks/Testimonials/index.ts
   - export { Testimonials } from './Testimonials'

8. apps/web/src/editors/TestimonialsEditor.tsx
   - "use client" at top (it's an interactive form)
   - Props: { block: TestimonialsBlock; onChange: (props: TestimonialsBlock['props']) => void }
   - useForm with zodResolver(testimonialsSchema.shape.props)
   - watch subscription → calls onChange on every change
   - Use FieldText / FieldTextarea / FieldArray shared components from src/editors/shared/
   - Tailwind classes for layout (not CSS Modules)

9. apps/web/src/blocks/registry.ts:
   - import { Testimonials } from './Testimonials'
   - import { TestimonialsEditor } from '@/editors/TestimonialsEditor'
   - add: testimonials: { Component: Testimonials, Editor: TestimonialsEditor }

10. Run `bun run typecheck` from root.
    TypeScript will flag any switch/union that is non-exhaustive over BlockType.
    Fix all errors before proceeding.

11. (Optional) Add a sample testimonials block to apps/api/prisma/seed.ts demo landing.

12. Update the "Currently registered blocks" table in this file (docs/block-conventions.md).
```

---

## Component requirements

### Block renderer (`<Name>.tsx`)

- Pure functional component, no state, no side effects.
- No `"use client"` — must be usable in Next.js Server Components.
- Props signature: `{ props: <BlockType>['props'] }`.
- No Tailwind, no inline styles — only CSS Modules.
- Semantic HTML where possible (`<header>`, `<section>`, `<footer>`, etc.).

### Block editor (`<Name>Editor.tsx`)

- `"use client"` at the top.
- Must use `react-hook-form` with `zodResolver`.
- Schema: use `<blockSchema>.shape.props` — validates only the `props` object, not the full block.
- Live preview: subscribe to `watch` and call `onChange(data)` on every form value change.
- Error display: show field errors from `formState.errors` inline.
- Prefer shared field components:
  - `<FieldText>` — single-line input + label + error
  - `<FieldTextarea>` — multiline input + label + error
  - `<FieldUrl>` — URL input with http/https hint
  - `<FieldArray>` — dynamic list of sub-fields (e.g. nav items, feature items)

---

## CSS Modules conventions

Use BEM-ish naming inside module files:

```css
/* Block root */
.hero { ... }

/* Elements */
.hero__title { ... }
.hero__subtitle { ... }
.hero__cta { ... }

/* Modifiers (rare) */
.hero__cta--secondary { ... }
```

Do not use Tailwind `@apply` inside CSS Modules — defeats the isolation purpose.

---

## Registry pattern

There are **two separate registries** that must always be in sync:

### `packages/shared/src/blocks/registry.ts` (schema registry)

Used by: API (DTO validation), tests, `blockTypes` array.

```ts
export const blockRegistry = {
  <type>: { schema, defaults, label }
} as const;
```

### `apps/web/src/blocks/registry.ts` (UI registry)

Used by: `BlockRenderer`, `BlockLibrary`, `BlockEditorPanel`.

```ts
export const blockUiRegistry = {
  <type>: { Component, Editor }
} as const;
```

If a type exists in one registry but not the other, Claude should flag it as a blocker.
