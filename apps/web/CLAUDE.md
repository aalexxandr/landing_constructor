# apps/web — Claude guide

Next.js 16 App Router. Two surfaces in one app: admin (`/admin/**`) and the public landing render (`/landing/[slug]`).

## Hard rules (web-specific)

1. **Server vs Client.**
   - `app/landing/[slug]/page.tsx` MUST be a server component (SSR). It fetches via `fetch` from the API and passes `blocks` to `<BlockRenderer />`.
   - `app/admin/**` is mostly client (interactive editor, react-query). Mark client components with `"use client"` at the top.
   - Block renderers (`src/blocks/**/*.tsx`) MUST work in BOTH server and client contexts. Do not import client-only libraries (zustand, react-hook-form, browser APIs) into them.
2. **Async params (Next.js 16 breaking change).** `params` and `searchParams` in pages/layouts are now `Promise`s. Always `await` them:

   ```tsx
   // CORRECT — Next.js 16
   export default async function LandingPage({ params }: { params: Promise<{ slug: string }> }) {
     const { slug } = await params;
   }

   // WRONG — synchronous access was removed in Next.js 16
   export default function Page({ params }: { params: { slug: string } }) {
     const slug = params.slug; // runtime error in Next.js 16
   }
   ```

   This applies to: `app/landing/[slug]/page.tsx`, `app/admin/[id]/edit/page.tsx`, and any future dynamic routes.

3. **Styling boundary.**
   - `src/blocks/**` → CSS Modules only (`*.module.css`). No Tailwind classes here. Use semantic class names.
   - `src/editor/**`, `src/editors/**`, `src/components/**`, `src/app/admin/**` → Tailwind + shadcn/ui only. No CSS Modules here.
   - This boundary is enforced by ESLint rule (`no-restricted-imports`-style + a custom check, see `eslint.config.js`).
4. **Block files structure.** Each block in `src/blocks/<Name>/` has exactly:
   - `<Name>.tsx` — pure presentational component, props match the Zod schema's `props` field.
   - `<Name>.module.css` — styles, BEM-ish names.
   - `index.ts` — re-export.
     No state, no side effects, no `"use client"`.
5. **Editors structure.** Each editor in `src/editors/<Name>Editor.tsx`:
   - Receives `block` and an `onChange(props)` prop.
   - Uses `useForm` with `zodResolver(<schema>.shape.props)`.
   - Subscribes to `watch` and calls `onChange` on every change (with debounce optional, but not required).
6. **State management.**
   - Editor state → Zustand store in `src/editor/store.ts`.
   - Server state → react-query (`src/lib/queries.ts`).
   - Don't mix: don't put server data in zustand, don't keep editor UI state in react-query.
7. **API calls.** Always through `src/lib/api.ts` (axios instance) and react-query hooks in `src/lib/queries.ts`. Don't `fetch` directly from components except in server components.
8. **shadcn/ui.** Components are copied into `src/components/ui/`. Don't import shadcn from `node_modules` — they live in our tree.

## Procedure: add a new block

See `/docs/block-conventions.md`. Short version:

1. Create schema + defaults in `packages/shared/src/blocks/<type>.ts`.
2. Add to `packages/shared/src/blocks/union.ts` and `registry.ts`.
3. Create `apps/web/src/blocks/<Name>/<Name>.tsx` + `.module.css`.
4. Create `apps/web/src/editors/<Name>Editor.tsx`.
5. Register in `apps/web/src/blocks/registry.ts`.
6. Run `bun run typecheck` — all `BlockType`-dependent unions must remain exhaustive.
7. Add a sample block to seed if appropriate.

## Don't

- Don't import from `@workspace/shared` deep paths — use the package root: `import { ... } from '@workspace/shared'`.
- Don't put `"use client"` in block renderers or in `packages/shared`.
- Don't add CSS frameworks to `src/blocks/`.
- Don't add globals to `app/globals.css` beyond Tailwind directives + minimal reset.
- Don't use `next lint` — it was removed in Next.js 16. The lint script runs `eslint .` directly.
