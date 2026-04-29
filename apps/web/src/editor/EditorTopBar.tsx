'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { useEditorStore } from './store';
import { SlugSettings } from './SlugSettings';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { useUpdateLanding, usePublishLanding, useUnpublishLanding } from '@/lib/queries';

interface Props {
  landingId: string;
}

export function EditorTopBar({ landingId }: Props) {
  const router = useRouter();
  const { toast } = useToast();

  const title = useEditorStore((s) => s.current.title);
  const slug = useEditorStore((s) => s.current.slug);
  const status = useEditorStore((s) => s.status);
  const setTitle = useEditorStore((s) => s.setTitle);
  const markSaved = useEditorStore((s) => s.markSaved);
  const current = useEditorStore((s) => s.current);
  const isDirty = useEditorStore((s) => s.isDirty);

  const dirty = isDirty();

  const updateMutation = useUpdateLanding(landingId);
  const publishMutation = usePublishLanding();
  const unpublishMutation = useUnpublishLanding();

  const save = async () => {
    try {
      const updated = await updateMutation.mutateAsync({
        title: current.title,
        slug: current.slug,
        blocks: current.blocks,
      });
      markSaved(updated);
      toast('Saved', 'success');
    } catch (err: unknown) {
      const msg = extractApiError(err) ?? 'Failed to save';
      toast(msg, 'error');
    }
  };

  const handlePublish = async () => {
    if (dirty) await save();
    try {
      await publishMutation.mutateAsync(landingId);
      markSaved();
      toast('Published', 'success');
    } catch (err: unknown) {
      toast(extractApiError(err) ?? 'Failed to publish', 'error');
    }
  };

  const handleUnpublish = async () => {
    try {
      await unpublishMutation.mutateAsync(landingId);
      markSaved();
      toast('Unpublished', 'success');
    } catch {
      toast('Failed to unpublish', 'error');
    }
  };

  const isBusy =
    updateMutation.isPending || publishMutation.isPending || unpublishMutation.isPending;

  return (
    <header className="h-12 border-b border-gray-200 bg-white flex items-center gap-3 px-4 shrink-0">
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7"
        onClick={() => {
          router.push('/admin');
        }}
      >
        <ArrowLeft className="h-4 w-4" />
      </Button>

      <div className="flex items-center gap-1 min-w-0 flex-1">
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
          }}
          className="font-semibold text-sm bg-transparent border-none outline-none truncate max-w-[240px]"
          onBlur={(e) => {
            setTitle(e.target.value);
          }}
        />
        <SlugSettings />
        <span className="text-xs text-gray-400 ml-1 hidden sm:block">/{slug}</span>
      </div>

      {dirty && (
        <span className="text-xs text-amber-500 font-medium hidden sm:block">● Unsaved</span>
      )}

      <div className="flex items-center gap-2 shrink-0">
        <Button variant="outline" size="sm" onClick={() => void save()} disabled={!dirty || isBusy}>
          Save
        </Button>

        {status === 'DRAFT' ? (
          <Button
            size="sm"
            onClick={() => void handlePublish()}
            disabled={current.blocks.length === 0 || isBusy}
          >
            Publish
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void handleUnpublish()}
            disabled={isBusy}
          >
            Unpublish
          </Button>
        )}

        {status === 'PUBLISHED' && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => window.open(`/landing/${slug}`, '_blank')}
            title="View published page"
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
        )}
      </div>
    </header>
  );
}

function extractApiError(err: unknown): string | null {
  if (
    err &&
    typeof err === 'object' &&
    'response' in err &&
    err.response &&
    typeof err.response === 'object' &&
    'data' in err.response &&
    err.response.data &&
    typeof err.response.data === 'object' &&
    'message' in err.response.data
  ) {
    return String(err.response.data.message);
  }
  return null;
}
