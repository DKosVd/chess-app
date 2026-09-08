import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { SubscriptionInfo } from '@/api/billing';


const CACHE_PREFIX = 'ctp.subscription.v1.';

function readCache(userId: string): SubscriptionInfo | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + userId);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<SubscriptionInfo>;
    if (p.status !== 'TRIALING' && p.status !== 'ACTIVE') return null;
    return {
      status: p.status,
      tier: 'LITE',
      trialEndsAt: typeof p.trialEndsAt === 'string' ? p.trialEndsAt : null,
    };
  } catch {
    return null;
  }
}

function writeCache(userId: string, sub: SubscriptionInfo): void {
  try {
    localStorage.setItem(
      CACHE_PREFIX + userId,
      JSON.stringify({ status: sub.status, trialEndsAt: sub.trialEndsAt }),
    );
  } catch {
    
  }
}

interface SubscriptionStoreState {
  userId: string | null;
  subscription: SubscriptionInfo | null;
  
  hydrate: (userId: string) => void;
  
  grant: (userId: string, sub: SubscriptionInfo) => void;
  
  clear: () => void;
}

export const useSubscriptionStore = create<SubscriptionStoreState>()(
  devtools(
    (set) => ({
      userId: null,
      subscription: null,

      hydrate: (userId) =>
        set((state) =>
          state.userId === userId ? state : { userId, subscription: readCache(userId) },
        ),

      grant: (userId, sub) => {
        writeCache(userId, sub);
        set({ userId, subscription: sub });
      },

      clear: () => set({ userId: null, subscription: null }),
    }),
    { name: 'subscription-store', enabled: import.meta.env.DEV },
  ),
);
