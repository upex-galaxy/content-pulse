'use client';

import type { ComponentProps, MouseEvent, ReactNode } from 'react';

import { Slot } from '@radix-ui/react-slot';
import { X } from 'lucide-react';
import { createContext, use, useEffect, useId, useMemo, useRef, useState } from 'react';

import { cn } from '../cn';

interface DialogState {
  open: boolean
  setOpen: (open: boolean) => void
  titleId: string
  descriptionId: string
}

const DialogContext = createContext<DialogState | null>(null);

function useDialog(): DialogState {
  const state = use(DialogContext);
  if (!state) {
    throw new Error('Dialog parts must be rendered inside <Dialog>');
  }
  return state;
}

export interface DialogProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
}

export function Dialog({ open, defaultOpen = false, onOpenChange, children }: DialogProps) {
  const [inner, setInner] = useState(defaultOpen);
  const titleId = useId();
  const descriptionId = useId();
  const current = open ?? inner;
  const value = useMemo<DialogState>(() => ({
    open: current,
    setOpen: (next) => {
      setInner(next);
      onOpenChange?.(next);
    },
    titleId,
    descriptionId,
  }), [current, onOpenChange, titleId, descriptionId]);
  return <DialogContext value={value}>{children}</DialogContext>;
}

type TriggerProps = ComponentProps<'button'> & { asChild?: boolean };

export function DialogTrigger({ asChild = false, onClick, ...props }: TriggerProps) {
  const { open, setOpen } = useDialog();
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      type={asChild ? undefined : 'button'}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        setOpen(true);
      }}
      {...props}
    />
  );
}

export function DialogClose({ asChild = false, onClick, ...props }: TriggerProps) {
  const { setOpen } = useDialog();
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      type={asChild ? undefined : 'button'}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        setOpen(false);
      }}
      {...props}
    />
  );
}

function CloseButton() {
  return (
    <DialogClose className="absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-neutral hover:text-foreground">
      <X aria-hidden className="size-4" />
      <span className="sr-only">Close</span>
    </DialogClose>
  );
}

function DialogSurface({ className, children }: { className?: string, children: ReactNode }) {
  const { open, setOpen, titleId, descriptionId } = useDialog();
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) {
      return;
    }
    if (open && !dialog.open) {
      returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
    }
    else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClose={() => {
        setOpen(false);
        returnFocusRef.current?.focus();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          setOpen(false);
        }
      }}
      className={cn('bg-transparent p-0 text-card-foreground backdrop:bg-foreground/40', className)}
    >
      {open && children}
    </dialog>
  );
}

export function DialogContent({ className, children }: { className?: string, children: ReactNode }) {
  return (
    <DialogSurface className="w-[calc(100%-2rem)] max-w-lg">
      <div className={cn('relative grid gap-4 rounded-lg border border-border bg-card p-6 shadow-lg', className)}>
        {children}
        <CloseButton />
      </div>
    </DialogSurface>
  );
}

export function SheetContent({ className, side = 'right', children }: { className?: string, side?: 'left' | 'right', children: ReactNode }) {
  return (
    <DialogSurface className={cn('m-0 h-dvh max-h-none w-full', side === 'right' ? 'ml-auto max-w-drawer' : 'mr-auto max-w-72')}>
      <div className={cn('relative flex h-full flex-col gap-4 overflow-y-auto border-border bg-card p-6 shadow-lg', side === 'right' ? 'border-l' : 'border-r', className)}>
        {children}
        <CloseButton />
      </div>
    </DialogSurface>
  );
}

export function DialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex flex-col gap-1 pr-8', className)} {...props} />;
}

export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)} {...props} />;
}

export function DialogTitle({ className, ...props }: ComponentProps<'h2'>) {
  const { titleId } = useDialog();
  return <h2 id={titleId} className={cn('text-h2 text-foreground', className)} {...props} />;
}

export function DialogDescription({ className, ...props }: ComponentProps<'p'>) {
  const { descriptionId } = useDialog();
  return <p id={descriptionId} className={cn('text-body-sm text-muted-foreground', className)} {...props} />;
}
