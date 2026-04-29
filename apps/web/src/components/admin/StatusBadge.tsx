import type { LandingStatus } from '@workspace/shared';
import { Badge } from '@/components/ui/badge';

export function StatusBadge({ status }: { status: LandingStatus }) {
  return (
    <Badge variant={status === 'PUBLISHED' ? 'success' : 'secondary'}>
      {status === 'PUBLISHED' ? 'Published' : 'Draft'}
    </Badge>
  );
}
