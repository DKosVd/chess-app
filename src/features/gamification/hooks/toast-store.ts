import { create } from 'zustand';

export type ToastKind = 'level' | 'achievement' | 'purchase';

export interface GamificationToast {
  id: number;
  kind: ToastKind;
  title: string;
  description?: string;
}

interface ToastState {
  toasts: GamificationToast[];
  push: (toast: Omit<GamificationToast, 'id'>) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;


export const useGamificationToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (toast) => set((state) => ({ toasts: [...state.toasts, { ...toast, id: nextId++ }] })),
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));


export function resetGamificationToastStore(): void {
  useGamificationToastStore.setState({ toasts: [] });
}
