'use client';

import { useEditorStore } from './store';
import { BlockChrome } from './BlockChrome';
import { BlockView } from '@/blocks/BlockView';

export function Canvas() {
  const blocks = useEditorStore((s) => s.current.blocks);
  const selectedBlockId = useEditorStore((s) => s.selectedBlockId);
  const selectBlock = useEditorStore((s) => s.selectBlock);

  if (blocks.length === 0) {
    return (
      <main
        className="flex-1 overflow-y-auto bg-white flex items-center justify-center"
        onClick={() => {
          selectBlock(null);
        }}
      >
        <div className="text-center text-gray-400">
          <p className="text-lg font-medium mb-1">No blocks yet</p>
          <p className="text-sm">Click a block type in the left panel to add it</p>
        </div>
      </main>
    );
  }

  return (
    <main
      className="flex-1 overflow-y-auto bg-white"
      onClick={() => {
        selectBlock(null);
      }}
    >
      {blocks.map((block, index) => (
        <BlockChrome
          key={block.id}
          blockId={block.id}
          isFirst={index === 0}
          isLast={index === blocks.length - 1}
          isSelected={block.id === selectedBlockId}
        >
          <BlockView block={block} />
        </BlockChrome>
      ))}
    </main>
  );
}
