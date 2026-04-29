'use client';

import { Plus } from 'lucide-react';
import { blockRegistry, blockTypes } from '@workspace/shared';
import { useEditorStore } from './store';
import { Button } from '@/components/ui/button';

export function BlockLibrary() {
  const addBlock = useEditorStore((s) => s.addBlock);

  return (
    <aside className="w-[220px] shrink-0 border-r border-gray-200 bg-white flex flex-col overflow-y-auto">
      <div className="px-4 py-3 border-b border-gray-100">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Blocks</p>
      </div>
      <div className="flex flex-col gap-1 p-3">
        {blockTypes.map((type) => (
          <Button
            key={type}
            variant="outline"
            size="sm"
            className="justify-start text-xs"
            onClick={() => {
              addBlock(type);
            }}
          >
            <Plus className="h-3 w-3 mr-1.5" />
            {blockRegistry[type].label}
          </Button>
        ))}
      </div>
    </aside>
  );
}
