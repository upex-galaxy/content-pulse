export interface ToastItem {
  id: number
  message: string
}

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

export const NO_TOASTS: ToastItem[] = [];

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

export function dismissToast(id: number): void {
  items = items.filter(item => item.id !== id);
  emit();
}

export function toast(message: string): void {
  items = [...items.slice(-2), { id: nextId++, message }];
  emit();
}

export function subscribeToasts(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function currentToasts(): ToastItem[] {
  return items;
}
