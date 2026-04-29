'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Edit, Trash2, Globe, EyeOff, ExternalLink } from 'lucide-react';
import type { LandingListItem } from '@workspace/shared';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { StatusBadge } from './StatusBadge';
import { useDeleteLanding, usePublishLanding, useUnpublishLanding } from '@/lib/queries';
import { useToast } from '@/components/ui/toast';

interface Props {
  landings: LandingListItem[];
}

export function LandingsTable({ landings }: Props) {
  const { toast } = useToast();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const deleteMutation = useDeleteLanding();
  const publishMutation = usePublishLanding();
  const unpublishMutation = useUnpublishLanding();

  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      await deleteMutation.mutateAsync(deletingId);
      toast('Deleted', 'success');
    } catch {
      toast('Failed to delete', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const togglePublish = async (landing: LandingListItem) => {
    try {
      if (landing.status === 'PUBLISHED') {
        await unpublishMutation.mutateAsync(landing.id);
        toast('Unpublished', 'success');
      } else {
        await publishMutation.mutateAsync(landing.id);
        toast('Published', 'success');
      }
    } catch (err: unknown) {
      const msg = getApiError(err) ?? 'Failed';
      toast(msg, 'error');
    }
  };

  if (landings.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <p className="text-lg font-medium mb-1">No landings yet</p>
        <p className="text-sm">Click "New Landing" to create your first one</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50 text-left">
              <th className="px-4 py-3 font-medium text-gray-600">Title</th>
              <th className="px-4 py-3 font-medium text-gray-600">Slug</th>
              <th className="px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="px-4 py-3 font-medium text-gray-600">Updated</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {landings.map((l) => (
              <tr key={l.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium text-gray-900">{l.title}</td>
                <td className="px-4 py-3 text-gray-500 font-mono text-xs">{l.slug}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={l.status} />
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">
                  {new Date(l.updatedAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 justify-end">
                    <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                      <Link href={`/admin/${l.id}/edit`} title="Edit">
                        <Edit className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      title={l.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                      onClick={() => void togglePublish(l)}
                      disabled={publishMutation.isPending || unpublishMutation.isPending}
                    >
                      {l.status === 'PUBLISHED' ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Globe className="h-3.5 w-3.5" />
                      )}
                    </Button>
                    {l.status === 'PUBLISHED' && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => window.open(`/landing/${l.slug}`, '_blank')}
                        title="View"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-red-500 hover:text-red-600"
                      title="Delete"
                      onClick={() => {
                        setDeletingId(l.id);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog
        open={!!deletingId}
        onOpenChange={(open) => {
          if (!open) setDeletingId(null);
        }}
      >
        <DialogContent
          onClose={() => {
            setDeletingId(null);
          }}
        >
          <DialogHeader>
            <DialogTitle>Delete landing?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">
            This will permanently delete the landing page. This action cannot be undone.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDeletingId(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => void confirmDelete()}
              disabled={deleteMutation.isPending}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function getApiError(err: unknown): string | null {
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
