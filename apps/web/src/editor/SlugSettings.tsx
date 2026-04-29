'use client';

import { useState } from 'react';
import { Settings } from 'lucide-react';
import { useEditorStore } from './store';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { validateSlug } from '@/lib/slug';

export function SlugSettings() {
  const [open, setOpen] = useState(false);
  const slug = useEditorStore((s) => s.current.slug);
  const setSlug = useEditorStore((s) => s.setSlug);
  const [draft, setDraft] = useState(slug);
  const error = validateSlug(draft);

  const apply = () => {
    if (!error) {
      setSlug(draft);
      setOpen(false);
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v) setDraft(slug);
      }}
    >
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="h-7 w-7" title="Edit slug">
          <Settings className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start">
        <p className="text-xs font-medium mb-2">Landing slug</p>
        <Input
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') apply();
          }}
          className="text-sm mb-1"
        />
        {error && <p className="text-xs text-red-500 mb-2">{error}</p>}
        <div className="flex gap-2 justify-end mt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setOpen(false);
            }}
          >
            Cancel
          </Button>
          <Button size="sm" disabled={!!error} onClick={apply}>
            Apply
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
