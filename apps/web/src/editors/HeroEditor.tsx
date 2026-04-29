'use client';

import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { heroSchema, type HeroBlock } from '@workspace/shared';
import { FieldText } from './shared/FieldText';
import { FieldTextarea } from './shared/FieldTextarea';
import { FieldUrl } from './shared/FieldUrl';

type Props = HeroBlock['props'];

interface EditorProps {
  block: HeroBlock;
  onChange: (props: Props) => void;
}

export function HeroEditor({ block, onChange }: EditorProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useForm<Props>({
    resolver: zodResolver(heroSchema.shape.props),
    defaultValues: block.props,
  });

  const values = useWatch({ control });

  useEffect(() => {
    onChange(values as Props);
  }, [values, onChange]);

  return (
    <div className="flex flex-col gap-3 p-3">
      <FieldText label="Title" error={errors.title} {...register('title')} />
      <FieldTextarea label="Subtitle" error={errors.subtitle} {...register('subtitle')} />
      <FieldText label="CTA label" error={errors.ctaLabel} {...register('ctaLabel')} />
      <FieldText label="CTA href" error={errors.ctaHref} {...register('ctaHref')} />
      <FieldUrl label="Image URL" error={errors.imageUrl} {...register('imageUrl')} />
    </div>
  );
}
