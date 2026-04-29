'use client';

import { useEffect } from 'react';
import { useForm, useWatch, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { headerSchema, type HeaderBlock } from '@workspace/shared';
import { FieldText } from './shared/FieldText';
import { FieldArray } from './shared/FieldArray';

type Props = HeaderBlock['props'];

interface EditorProps {
  block: HeaderBlock;
  onChange: (props: Props) => void;
}

export function HeaderEditor({ block, onChange }: EditorProps) {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useForm<Props>({
    resolver: zodResolver(headerSchema.shape.props),
    defaultValues: block.props,
  });

  const { fields } = useFieldArray({ control, name: 'navItems' });

  const values = useWatch({ control });

  useEffect(() => {
    onChange(values as Props);
  }, [values, onChange]);

  return (
    <div className="flex flex-col gap-3 p-3">
      <FieldText label="Logo text" error={errors.logoText} {...register('logoText')} />
      <FieldText label="CTA label" error={errors.ctaLabel} {...register('ctaLabel')} />
      <FieldText label="CTA href" error={errors.ctaHref} {...register('ctaHref')} />
      <FieldArray
        label="Nav items"
        value={fields.map(({ label, href }) => ({ label, href }))}
        onChange={(rows) => {
          setValue('navItems', rows as Props['navItems'], { shouldDirty: true });
        }}
        columns={[
          { key: 'label', label: 'Label' },
          { key: 'href', label: 'Href', placeholder: '#' },
        ]}
        maxRows={6}
      />
    </div>
  );
}
