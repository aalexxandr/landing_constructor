'use client';

import { create } from 'zustand';
import isEqual from 'lodash.isequal';
import type { Block, BlockType, Landing } from '@workspace/shared';
import { blockRegistry } from '@workspace/shared';
import { uuid } from '@/lib/id';

type EditorSnapshot = Pick<Landing, 'title' | 'slug' | 'blocks'>;

interface EditorState {
  landingId: string | null;
  status: Landing['status'];
  initial: EditorSnapshot | null;
  current: EditorSnapshot;
  selectedBlockId: string | null;

  isDirty: () => boolean;
  load: (landing: Landing) => void;
  setTitle: (t: string) => void;
  setSlug: (s: string) => void;
  addBlock: (type: BlockType) => void;
  removeBlock: (id: string) => void;
  moveBlockUp: (id: string) => void;
  moveBlockDown: (id: string) => void;
  updateBlockProps: (id: string, props: unknown) => void;
  selectBlock: (id: string | null) => void;
  markSaved: (landing?: Landing) => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  landingId: null,
  status: 'DRAFT',
  initial: null,
  current: { title: '', slug: '', blocks: [] },
  selectedBlockId: null,

  isDirty: () => {
    const { initial, current } = get();
    return initial !== null && !isEqual(initial, current);
  },

  load: (landing) => {
    set({
      landingId: landing.id,
      status: landing.status,
      initial: { title: landing.title, slug: landing.slug, blocks: landing.blocks },
      current: { title: landing.title, slug: landing.slug, blocks: landing.blocks },
      selectedBlockId: null,
    });
  },

  setTitle: (title) => {
    set((s) => ({ current: { ...s.current, title } }));
  },
  setSlug: (slug) => {
    set((s) => ({ current: { ...s.current, slug } }));
  },

  addBlock: (type) => {
    const def = blockRegistry[type];
    const block = { id: uuid(), type, props: structuredClone(def.defaults) } as Block;
    set((s) => ({ current: { ...s.current, blocks: [...s.current.blocks, block] } }));
  },

  removeBlock: (id) => {
    set((s) => ({
      current: { ...s.current, blocks: s.current.blocks.filter((b) => b.id !== id) },
      selectedBlockId: s.selectedBlockId === id ? null : s.selectedBlockId,
    }));
  },

  moveBlockUp: (id) => {
    set((s) => {
      const i = s.current.blocks.findIndex((b) => b.id === id);
      if (i <= 0) return s;
      const next = [...s.current.blocks];
      const cur = next[i];
      const prev = next[i - 1];
      if (cur === undefined || prev === undefined) return s;
      next[i - 1] = cur;
      next[i] = prev;
      return { current: { ...s.current, blocks: next } };
    });
  },

  moveBlockDown: (id) => {
    set((s) => {
      const i = s.current.blocks.findIndex((b) => b.id === id);
      if (i === -1 || i >= s.current.blocks.length - 1) return s;
      const next = [...s.current.blocks];
      const cur = next[i];
      const below = next[i + 1];
      if (cur === undefined || below === undefined) return s;
      next[i] = below;
      next[i + 1] = cur;
      return { current: { ...s.current, blocks: next } };
    });
  },

  updateBlockProps: (id, props) => {
    set((s) => ({
      current: {
        ...s.current,
        blocks: s.current.blocks.map((b) => (b.id === id ? ({ ...b, props } as Block) : b)),
      },
    }));
  },

  selectBlock: (id) => {
    set({ selectedBlockId: id });
  },

  markSaved: (landing) => {
    set((s) => ({
      initial: structuredClone(s.current),
      ...(landing && { status: landing.status }),
    }));
  },
}));
