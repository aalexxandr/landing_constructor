'use client';

import { useEffect } from 'react';
import { useForm, useWatch, useController } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { featuresSchema, type FeaturesBlock } from '@workspace/shared';
import { FieldText } from './shared/FieldText';
import { FieldArray } from './shared/FieldArray';

type Props = FeaturesBlock['props'];

interface EditorProps {
  block: FeaturesBlock;
  onChange: (props: Props) => void;
}

export function FeaturesEditor({ block, onChange }: EditorProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useForm<Props>({
    resolver: zodResolver(featuresSchema.shape.props),
    defaultValues: block.props,
  });

  const { field: itemsField } = useController({ control, name: 'items' });
  const values = useWatch({ control });

  useEffect(() => {
    onChange(values as Props);
  }, [values, onChange]);

  return (
    <div className="flex flex-col gap-3 p-3">
      <FieldText label="Section title (optional)" error={errors.title} {...register('title')} />
      <FieldArray
        label="Feature items"
        value={itemsField.value}
        onChange={(rows) => {
          itemsField.onChange(rows);
        }}
        columns={[
          { key: 'title', label: 'Title' },
          { key: 'description', label: 'Description' },
        ]}
        maxRows={6}
      />
      {errors.items && <p className="text-xs text-red-500">{errors.items.message}</p>}
    </div>
  );
}
