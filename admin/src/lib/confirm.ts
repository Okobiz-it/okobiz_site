"use client";

export type ConfirmVariant = "danger" | "warning" | "info" | "success";

export interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmVariant;
}

interface PendingConfirm extends ConfirmOptions {
  id: string;
  resolve: (value: boolean) => void;
}

type ConfirmListener = (pending: PendingConfirm | null) => void;

let currentConfirm: PendingConfirm | null = null;
const listeners: Set<ConfirmListener> = new Set();

function emit() {
  listeners.forEach((listener) => listener(currentConfirm));
}

export function confirmAction(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    if (currentConfirm) {
      currentConfirm.resolve(false);
    }
    currentConfirm = {
      ...options,
      id: `confirm-${Date.now()}`,
      resolve,
    };
    emit();
  });
}

export function resolveConfirm(result: boolean) {
  if (!currentConfirm) return;
  const target = currentConfirm;
  currentConfirm = null;
  emit();
  target.resolve(result);
}

export function subscribeConfirm(listener: ConfirmListener) {
  listeners.add(listener);
  listener(currentConfirm);
  return () => {
    listeners.delete(listener);
  };
}
