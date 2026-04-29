'use client';

import { useEffect } from 'react';
import { useForm, useWatch, useController } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { footerSchema, type FooterBlock } from '@workspace/shared';
import { FieldText } from './shared/FieldText';
import { FieldArray } from './shared/FieldArray';

type Props = FooterBlock['props'];

interface EditorProps {
  block: FooterBlock;
  onChange: (props: Props) => void;
}

export function FooterEditor({ block, onChange }: EditorProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useForm<Props>({
    resolver: zodResolver(footerSchema.shape.props),
    defaultValues: block.props,
  });

  const { field: linksField } = useController({ control, name: 'links' });
  const values = useWatch({ control });

  useEffect(() => {
    onChange(values as Props);
  }, [values, onChange]);

  return (
    <div className="flex flex-col gap-3 p-3">
      <FieldText label="Copyright text" error={errors.copyright} {...register('copyright')} />
      <FieldArray
        label="Footer links"
        value={linksField.value}
        onChange={(rows) => {
          linksField.onChange(rows);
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
