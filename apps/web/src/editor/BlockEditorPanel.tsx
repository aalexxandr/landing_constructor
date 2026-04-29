'use client';

import { useCallback } from 'react';
import { useEditorStore } from './store';
import { blockUiRegistry } from '@/blocks/registry';
import type { Block } from '@workspace/shared';

export function BlockEditorPanel() {
  const selectedBlockId = useEditorStore((s) => s.selectedBlockId);
  const blocks = useEditorStore((s) => s.current.blocks);
  const updateBlockProps = useEditorStore((s) => s.updateBlockProps);

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId);

  if (!selectedBlock) {
    return (
      <aside className="w-[320px] shrink-0 border-l border-gray-200 bg-white flex items-center justify-center">
        <p className="text-sm text-gray-400 text-center px-4">
          Click the ⚙ icon on a block to edit it
        </p>
      </aside>
    );
  }

  return (
    <aside className="w-[320px] shrink-0 border-l border-gray-200 bg-white overflow-y-auto">
      <div className="px-4 py-3 border-b border-gray-100">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Edit — {selectedBlock.type}
        </p>
      </div>
      <BlockEditorForm block={selectedBlock} updateBlockProps={updateBlockProps} />
    </aside>
  );
}

function BlockEditorForm({
  block,
  updateBlockProps,
}: {
  block: Block;
  updateBlockProps: (id: string, props: unknown) => void;
}) {
  const entry = blockUiRegistry[block.type];
  const { Editor } = entry;

  const onChange = useCallback(
    (props: unknown) => {
      updateBlockProps(block.id, props);
    },
    [block.id, updateBlockProps],
  );

  return <Editor block={block as never} onChange={onChange} />;
}
