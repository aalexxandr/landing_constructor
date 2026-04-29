import type { FieldError } from 'react-hook-form';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface Props {
  label: string;
  error?: FieldError;
  className?: string;
  [key: string]: unknown;
}

export function FieldTextarea({ label, error, className, ...textareaProps }: Props) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label className="text-xs font-medium text-gray-700">{label}</label>
      <Textarea {...textareaProps} />
      {error && <p className="text-xs text-red-500">{error.message}</p>}
    </div>
  );
}
