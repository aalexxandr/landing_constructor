# ADR 0003: CSS Modules for blocks, Tailwind for admin

## Status

Accepted

## Context

The project has two visually distinct surfaces:

1. **Admin UI** (`/admin/**`) — internal tool, uses shadcn/ui components, needs rapid utility-class iteration.
2. **Public landing pages** (`/landing/[slug]`) — user-facing output, must look clean without admin styles leaking in.

The requirement is explicit: block styles must be isolated from admin styles. If a user's landing page somehow inherits Tailwind `bg-gray-100` or spacing utilities from the admin, it breaks the product.

Additionally, block renderer components must work in both the admin editor (Client Component) and the public page (Server Component). This means they cannot import from client-only libraries, including some Tailwind tooling.

## Decision

- **`apps/web/src/blocks/**`** — CSS Modules only. Every block has a `<Name>.module.css`. No Tailwind utilities, no `@apply`calls, no inline`className` with utility strings.
- **Everything outside `src/blocks/`** — Tailwind + shadcn/ui only. No `*.module.css` imports.

This boundary is enforced by an ESLint rule in `eslint.config.js` that restricts `*.module.css` imports outside `src/blocks/` and restricts Tailwind usage inside `src/blocks/`.

## Consequences

- **Positive:** Block styles are completely isolated. The admin's Tailwind reset and utilities cannot affect `<Hero>` or `<Footer>` at runtime.
- **Positive:** Block components have no build-time dependency on the Tailwind compiler, making them portable.
- **Positive:** Next.js CSS Modules scopes class names at compile time (e.g., `.hero__title` → `.Hero_hero__title__abc12`), so there are no class name collisions even if two blocks happen to use similar names.
- **Negative:** Two different styling paradigms in the same codebase increases cognitive overhead when onboarding new developers.
- **Negative:** CSS Modules require more boilerplate (separate `.module.css` file per component) compared to Tailwind co-located classes.
- **Negative:** Can't use Tailwind responsive utilities in blocks — must write media queries manually.

## Alternatives considered

- **Tailwind everywhere:** Simple and consistent, but styles bleed between admin and landing pages. Rejected.
- **CSS-in-JS (styled-components / Emotion):** Works for isolation but adds runtime overhead and doesn't play well with Next.js Server Components. Rejected.
- **CSS Modules everywhere:** Would work, but makes the admin UI significantly slower to build (no utility classes). Rejected.
- **Shadow DOM:** Overkill and has serious SSR limitations. Rejected.
