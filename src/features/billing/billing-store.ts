import { create } from 'zustand';




export type SubscriptionStatus = 'NONE' | 'TRIALING' | 'ACTIVE';

export interface LocalSubscription {
  subscription: SubscriptionStatus;
  
  trialEndsAt: string | null;
}

interface BillingStoreState extends LocalSubscription {
  
  setSubscription: (subscription: LocalSubscription) => void;
  
  resetSubscription: () => void;
}

export const NONE_SUBSCRIPTION: LocalSubscription = {
  subscription: 'NONE',
  trialEndsAt: null,
};

export const useBillingStore = create<BillingStoreState>()((set) => ({
  ...NONE_SUBSCRIPTION,
  setSubscription: (subscription) => set(subscription),
  resetSubscription: () => set(NONE_SUBSCRIPTION),
}));

export function billingLocalKey(userId: string): string {
  return `ctp.billing.v1.${userId}`;
}


export function readBillingLocal(userId: string): LocalSubscription | null {
  try {
    const raw = localStorage.getItem(billingLocalKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalSubscription>;
    if (
      parsed.subscription !== 'TRIALING' &&
      parsed.subscription !== 'ACTIVE' &&
      parsed.subscription !== 'NONE'
    ) {
      return null;
    }
    return {
      subscription: parsed.subscription,
      trialEndsAt: typeof parsed.trialEndsAt === 'string' ? parsed.trialEndsAt : null,
    };
  } catch {
    return null;
  }
}

export function writeBillingLocal(userId: string, subscription: LocalSubscription): void {
  try {
    localStorage.setItem(billingLocalKey(userId), JSON.stringify(subscription));
  } catch {
    
  }
}

export function clearBillingLocal(userId: string): void {
  try {
    localStorage.removeItem(billingLocalKey(userId));
  } catch {
    
  }
}
