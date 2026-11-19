import { Modal } from '@platform/kit/overlays';
import { Button } from '@platform/ui/button';

export interface ResetModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function ResetModal({ open, onOpenChange, onConfirm }: ResetModalProps) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Reset all local data?"
      description="This removes everything Content Pulse keeps in this browser. It cannot be undone."
      footer={(
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)} data-testid="settings-reset-cancel">Cancel</Button>
          <Button variant="destructive" onClick={onConfirm} data-testid="settings-reset-confirm">Reset all local data</Button>
        </>
      )}
    >
      <ul data-testid="settings-reset-list" className="list-disc pl-5 text-body-sm text-foreground">
        <li>Your settings, back to their defaults</li>
        <li>Your alert rules, back to the default rules</li>
        <li>The read state of every alert</li>
      </ul>
    </Modal>
  );
}
