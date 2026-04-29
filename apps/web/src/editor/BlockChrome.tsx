'use client';

import { useState } from 'react';
import { ChevronUp, ChevronDown, Settings, Trash2 } from 'lucide-react';
import { useEditorStore } from './store';
import { Button } from '@/components/ui/button';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';

interface Props {
  blockId: string;
  isFirst: boolean;
  isLast: boolean;
  isSelected: boolean;
  children: React.ReactNode;
}

export function BlockChrome({ blockId, isFirst, isLast, isSelected, children }: Props) {
  const moveBlockUp = useEditorStore((s) => s.moveBlockUp);
  const moveBlockDown = useEditorStore((s) => s.moveBlockDown);
  const removeBlock = useEditorStore((s) => s.removeBlock);
  const selectBlock = useEditorStore((s) => s.selectBlock);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <div
      className={`relative group border-2 transition-colors ${
        isSelected ? 'border-indigo-400' : 'border-transparent hover:border-gray-200'
      }`}
      onClick={(e) => {
        e.stopPropagation();
        selectBlock(blockId);
      }}
    >
      {/* toolbar */}
      <div className="absolute top-2 right-2 z-10 hidden group-hover:flex items-center gap-1 bg-white border border-gray-200 rounded-md shadow-sm px-1 py-0.5">
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          disabled={isFirst}
          onClick={(e) => {
            e.stopPropagation();
            moveBlockUp(blockId);
          }}
          title="Move up"
        >
          <ChevronUp className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          disabled={isLast}
          onClick={(e) => {
            e.stopPropagation();
            moveBlockDown(blockId);
          }}
          title="Move down"
        >
          <ChevronDown className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={(e) => {
            e.stopPropagation();
            selectBlock(blockId);
          }}
          title="Edit"
        >
          <Settings className="h-3.5 w-3.5" />
        </Button>

        <Popover open={deleteOpen} onOpenChange={setDeleteOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-red-500 hover:text-red-600"
              onClick={(e) => {
                e.stopPropagation();
              }}
              title="Delete"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <p className="text-sm font-medium mb-2">Delete this block?</p>
            <p className="text-xs text-gray-500 mb-3">This action cannot be undone.</p>
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setDeleteOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  removeBlock(blockId);
                  setDeleteOpen(false);
                }}
              >
                Delete
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {children}
    </div>
  );
}
