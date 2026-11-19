'use client';

import type { ToastItem } from './toast-store';

import { X } from 'lucide-react';
import { useEffect, useSyncExternalStore } from 'react';

import { currentToasts, dismissToast, NO_TOASTS, subscribeToasts } from './toast-store';

function ToastRow({ item }: { item: ToastItem }) {
  useEffect(() => {
    const timer = setTimeout(dismissToast, 5000, item.id);
    return () => clearTimeout(timer);
  }, [item.id]);
  return (
    <li className="flex items-start gap-3 rounded-md bg-tooltip p-4 text-body-sm text-tooltip-foreground shadow-md">
      <span className="flex-1">{item.message}</span>
      <button type="button" onClick={() => dismissToast(item.id)} className="rounded-sm opacity-80 hover:opacity-100">
        <X aria-hidden className="size-4" />
        <span className="sr-only">Dismiss</span>
      </button>
    </li>
  );
}

export function Toaster() {
  const current = useSyncExternalStore(subscribeToasts, currentToasts, () => NO_TOASTS);
  return (
    <ol aria-live="polite" aria-label="Notifications" className="pointer-events-none fixed bottom-4 right-4 z-toast flex w-[min(24rem,calc(100%-2rem))] flex-col gap-2 [&>li]:pointer-events-auto">
      {current.map(item => <ToastRow key={item.id} item={item} />)}
    </ol>
  );
}
