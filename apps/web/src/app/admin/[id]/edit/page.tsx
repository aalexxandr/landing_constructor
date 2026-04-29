'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useEditorStore } from '@/editor/store';
import { useLanding } from '@/lib/queries';
import { BlockLibrary } from '@/editor/BlockLibrary';
import { Canvas } from '@/editor/Canvas';
import { BlockEditorPanel } from '@/editor/BlockEditorPanel';
import { EditorTopBar } from '@/editor/EditorTopBar';

export default function EditPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { data: landing, isLoading, isError } = useLanding(id);
  const load = useEditorStore((s) => s.load);

  useEffect(() => {
    if (landing) load(landing);
  }, [landing, load]);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (useEditorStore.getState().isDirty()) {
        e.preventDefault();
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => {
      window.removeEventListener('beforeunload', handler);
    };
  }, []);

  if (isLoading) {
    return <div className="h-screen flex items-center justify-center text-gray-400">Loading…</div>;
  }

  if (isError || !landing) {
    return (
      <div className="h-screen flex items-center justify-center text-red-500">
        Failed to load landing
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <EditorTopBar landingId={id} />
      <div className="flex flex-1 overflow-hidden">
        <BlockLibrary />
        <Canvas />
        <BlockEditorPanel />
      </div>
    </div>
  );
}
