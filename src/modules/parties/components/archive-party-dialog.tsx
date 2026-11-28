import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

interface ArchivePartyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  partyName: string;
  pending: boolean;
  error: string | null;
  onConfirm: () => void;
}

export function ArchivePartyDialog({
  open,
  onOpenChange,
  partyName,
  pending,
  error,
  onConfirm,
}: ArchivePartyDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!pending) onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogTitle className="text-lg font-semibold text-heading">
          Archive {partyName}?
        </DialogTitle>
        <DialogDescription className="space-y-2 text-sm text-muted-foreground">
          <span className="block">
            The party will be marked archived and removed from active lists. Its record is kept and
            can be restored later.
          </span>
          <span className="block">This is not a permanent deletion.</span>
        </DialogDescription>
        {error ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        ) : null}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="button" variant="destructive" disabled={pending} onClick={onConfirm}>
            {pending ? <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" /> : null}
            Archive party
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
