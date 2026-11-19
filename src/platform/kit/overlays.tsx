'use client';

import type { ReactNode } from 'react';

import { Button } from '../ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, SheetContent } from '../ui/dialog';

export interface OverlayProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children?: ReactNode
}

export function Drawer({ open, onOpenChange, title, description, children }: OverlayProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : <DialogDescription className="sr-only">{title}</DialogDescription>}
        </DialogHeader>
        {children}
      </SheetContent>
    </Dialog>
  );
}

export interface ModalProps extends OverlayProps {
  footer?: ReactNode
}

export function Modal({ open, onOpenChange, title, description, children, footer }: ModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : <DialogDescription className="sr-only">{title}</DialogDescription>}
        </DialogHeader>
        {children}
        {footer != null && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  );
}

export interface ConfirmModalProps extends OverlayProps {
  confirmLabel: string
  onConfirm: () => void
  destructive?: boolean
}

export function ConfirmModal({ confirmLabel, onConfirm, destructive = false, ...props }: ConfirmModalProps) {
  return (
    <Modal
      {...props}
      footer={(
        <>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <Button
            variant={destructive ? 'destructive' : 'primary'}
            onClick={() => {
              onConfirm();
              props.onOpenChange(false);
            }}
          >
            {confirmLabel}
          </Button>
        </>
      )}
    />
  );
}
