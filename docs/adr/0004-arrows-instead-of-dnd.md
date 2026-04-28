# ADR 0004: Arrows instead of drag-and-drop for block reordering

## Status

Accepted

## Context

The editor needs a way for the admin to reorder blocks. The most common UX for this is drag-and-drop (DnD). However, the project spec explicitly rules out DnD and requires ↑ ↓ arrow buttons instead.

## Decision

Implement block reordering via two icon buttons on each `BlockChrome` wrapper:

- `↑` (MoveUp) — calls `editorStore.moveBlockUp(id)`. Disabled when the block is at index 0.
- `↓` (MoveDown) — calls `editorStore.moveBlockDown(id)`. Disabled when the block is at the last index.

Store implementation (in `src/editor/store.ts`):

```ts
moveBlockUp: (id) => set((s) => {
  const i = s.current.blocks.findIndex((b) => b.id === id);
  if (i <= 0) return s;
  const blocks = [...s.current.blocks];
  [blocks[i - 1], blocks[i]] = [blocks[i], blocks[i - 1]];
  return { current: { ...s.current, blocks } };
}),
```

## Consequences

- **Positive:** Zero additional dependencies — no DnD library needed.
- **Positive:** Works on touch devices and keyboard without special accessibility handling.
- **Positive:** Simpler implementation = fewer bugs, easier to test.
- **Positive:** The disabled state on boundary blocks gives clear affordance.
- **Negative:** Less ergonomic than DnD for large numbers of blocks (many clicks to move a block far).
- **Negative:** Unfamiliar UX compared to modern page builders (Webflow, Framer, etc.).

## Alternatives considered

- **`@dnd-kit/core`:** Production-grade DnD for React, accessibility-first. Would be the right choice if DnD were required. Rejected per spec.
- **`react-beautiful-dnd`:** Older but widely used. Same reason — rejected per spec.
- **HTML5 drag-and-drop API:** Poor touch support, complex implementation. Rejected.
