import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { SubscriptionInfo } from '@/api/billing';


interface SubscriptionStoreState {
  
  userId: string | null;
  subscription: SubscriptionInfo | null;
  
  attachUser: (userId: string) => void;
  
  grant: (userId: string, sub: SubscriptionInfo) => void;
  
  clear: () => void;
}

export const useSubscriptionStore = create<SubscriptionStoreState>()(
  devtools(
    (set) => ({
      userId: null,
      subscription: null,

      attachUser: (userId) =>
        set((state) => (state.userId === userId ? state : { userId, subscription: null })),

      grant: (userId, sub) => set({ userId, subscription: sub }),

      clear: () => set({ userId: null, subscription: null }),
    }),
    { name: 'subscription-store', enabled: import.meta.env.DEV },
  ),
);
