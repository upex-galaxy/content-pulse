'use client';

import type { ComponentProps, MouseEvent, ReactNode } from 'react';

import { Slot } from '@radix-ui/react-slot';
import { createContext, use, useEffect, useId, useMemo, useRef, useState } from 'react';

import { cn } from '../cn';

interface PopoverState {
  open: boolean
  setOpen: (open: boolean) => void
  contentId: string
  rootRef: React.RefObject<HTMLDivElement | null>
}

const PopoverContext = createContext<PopoverState | null>(null);

function usePopover(): PopoverState {
  const state = use(PopoverContext);
  if (!state) {
    throw new Error('Popover parts must be rendered inside <Popover>');
  }
  return state;
}

export function Popover({ children, className }: { children: ReactNode, className?: string }) {
  const [open, setOpen] = useState(false);
  const contentId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const value = useMemo(() => ({ open, setOpen, contentId, rootRef }), [open, contentId]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        rootRef.current?.querySelector<HTMLElement>('[aria-controls]')?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <PopoverContext value={value}>
      <div
        ref={rootRef}
        className={cn('relative inline-flex', className)}
        onBlur={(event) => {
          if (open && !event.currentTarget.contains(event.relatedTarget)) {
            setOpen(false);
          }
        }}
      >
        {children}
      </div>
    </PopoverContext>
  );
}

export function PopoverTrigger({ asChild = false, onClick, ...props }: ComponentProps<'button'> & { asChild?: boolean }) {
  const { open, setOpen, contentId } = usePopover();
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      type={asChild ? undefined : 'button'}
      aria-expanded={open}
      aria-controls={contentId}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        setOpen(!open);
      }}
      {...props}
    />
  );
}

export function PopoverContent({ className, align = 'start', ...props }: ComponentProps<'div'> & { align?: 'start' | 'end' }) {
  const { open, contentId } = usePopover();
  if (!open) {
    return null;
  }
  return (
    <div
      id={contentId}
      className={cn('absolute top-full z-popover mt-1.5 w-72 max-w-[calc(100vw-2rem)] rounded-md border border-border bg-popover p-3 text-popover-foreground shadow-md', align === 'start' ? 'left-0' : 'right-0', className)}
      {...props}
    />
  );
}
