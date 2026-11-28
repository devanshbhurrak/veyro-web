import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { PARTY_STATUS_LABELS, type PartyStatus } from '@/modules/parties/types/party.types';

export function PartyStatusBadge({
  status,
  className,
}: {
  status: PartyStatus;
  className?: string;
}) {
  return (
    <Badge
      variant={status === 'active' ? 'default' : 'secondary'}
      className={cn(
        status === 'archived' && 'border-border bg-muted text-muted-foreground',
        status === 'inactive' && 'bg-amber-100 text-amber-900',
        className
      )}
    >
      {PARTY_STATUS_LABELS[status]}
    </Badge>
  );
}
