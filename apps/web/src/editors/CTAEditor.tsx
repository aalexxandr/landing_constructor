'use client';

import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ctaSchema, type CtaBlock } from '@workspace/shared';
import { FieldText } from './shared/FieldText';
import { FieldTextarea } from './shared/FieldTextarea';

type Props = CtaBlock['props'];

interface EditorProps {
  block: CtaBlock;
  onChange: (props: Props) => void;
}

export function CTAEditor({ block, onChange }: EditorProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useForm<Props>({
    resolver: zodResolver(ctaSchema.shape.props),
    defaultValues: block.props,
  });

  const values = useWatch({ control });

  useEffect(() => {
    onChange(values as Props);
  }, [values, onChange]);

  return (
    <div className="flex flex-col gap-3 p-3">
      <FieldText label="Title" error={errors.title} {...register('title')} />
      <FieldTextarea
        label="Description (optional)"
        error={errors.description}
        {...register('description')}
      />
      <FieldText label="Button label" error={errors.buttonLabel} {...register('buttonLabel')} />
      <FieldText label="Button href" error={errors.buttonHref} {...register('buttonHref')} />
    </div>
  );
}
