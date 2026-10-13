import { create } from 'zustand';
import type { AccessFeature } from '@/features/access/constants';


export interface PaidGateState {
  
  feature: AccessFeature | null;
  
  ask: (feature: AccessFeature) => void;
  close: () => void;
}

export const usePaidGateStore = create<PaidGateState>((set) => ({
  feature: null,
  ask: (feature) => set({ feature }),
  close: () => set({ feature: null }),
}));
