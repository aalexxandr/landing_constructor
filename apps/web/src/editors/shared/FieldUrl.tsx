import type { FieldError } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface Props {
  label: string;
  error?: FieldError;
  className?: string;
  [key: string]: unknown;
}

export function FieldUrl({ label, error, className, ...inputProps }: Props) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label className="text-xs font-medium text-gray-700">{label}</label>
      <Input type="url" placeholder="https://" {...inputProps} />
      {error && <p className="text-xs text-red-500">{error.message}</p>}
    </div>
  );
}
