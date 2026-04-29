'use client';

import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { textSchema, type TextBlock } from '@workspace/shared';
import { FieldTextarea } from './shared/FieldTextarea';

type Props = TextBlock['props'];

interface EditorProps {
  block: TextBlock;
  onChange: (props: Props) => void;
}

export function TextEditor({ block, onChange }: EditorProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useForm<Props>({
    resolver: zodResolver(textSchema.shape.props),
    defaultValues: block.props,
  });

  const values = useWatch({ control });

  useEffect(() => {
    onChange(values as Props);
  }, [values, onChange]);

  return (
    <div className="flex flex-col gap-3 p-3">
      <FieldTextarea label="Content" rows={8} error={errors.content} {...register('content')} />
    </div>
  );
}
