'use client';

import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { imageSchema, type ImageBlock } from '@workspace/shared';
import { FieldText } from './shared/FieldText';
import { FieldUrl } from './shared/FieldUrl';

type Props = ImageBlock['props'];

interface EditorProps {
  block: ImageBlock;
  onChange: (props: Props) => void;
}

export function ImageEditor({ block, onChange }: EditorProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useForm<Props>({
    resolver: zodResolver(imageSchema.shape.props),
    defaultValues: block.props,
  });

  const values = useWatch({ control });

  useEffect(() => {
    onChange(values as Props);
  }, [values, onChange]);

  return (
    <div className="flex flex-col gap-3 p-3">
      <FieldUrl label="Image URL" error={errors.src} {...register('src')} />
      <FieldText label="Alt text" error={errors.alt} {...register('alt')} />
      <FieldText label="Caption (optional)" error={errors.caption} {...register('caption')} />
    </div>
  );
}
