'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { slugSchema } from '@workspace/shared';
import { suggestSlug } from '@/lib/slug';
import { useCreateLanding } from '@/lib/queries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(120),
  slug: slugSchema,
});
type FormValues = z.infer<typeof schema>;

export default function NewLandingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [slugTouched, setSlugTouched] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', slug: '' },
  });

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue('title', val);
    if (!slugTouched) {
      setValue('slug', suggestSlug(val));
    }
  };

  const createMutation = useCreateLanding();

  const onSubmit = async (data: FormValues) => {
    try {
      const landing = await createMutation.mutateAsync({ ...data, blocks: [] });
      router.push(`/admin/${landing.id}/edit`);
    } catch (err: unknown) {
      const msg = getApiError(err) ?? 'Failed to create';
      toast(msg, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 w-full max-w-md p-8">
        <h1 className="text-xl font-bold mb-6">New Landing</h1>
        <form
          onSubmit={(e) => {
            void handleSubmit(onSubmit)(e);
          }}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Title</label>
            <Input
              {...register('title')}
              onChange={handleTitleChange}
              placeholder="My Amazing Product"
              autoFocus
            />
            {errors.title && <p className="text-xs text-red-500">{errors.title.message}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Slug</label>
            <Input
              {...register('slug')}
              onChange={(e) => {
                setValue('slug', e.target.value);
                setSlugTouched(true);
              }}
              placeholder="my-amazing-product"
            />
            {errors.slug && <p className="text-xs text-red-500">{errors.slug.message}</p>}
            <p className="text-xs text-gray-400">
              Public URL: /landing/<strong>{watch('slug') || '…'}</strong>
            </p>
          </div>

          <div className="flex gap-3 justify-end mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                router.push('/admin');
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating…' : 'Create'}
            </Button>
          </div>
        </form>
      </div>
    </div>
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
