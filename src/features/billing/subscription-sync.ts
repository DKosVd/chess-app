import { useAuthStore } from '@/features/auth/auth-store';
import type { Tier } from '@/api/auth';
import { USE_MOCKS } from '@/lib/api';
import {
  NONE_SUBSCRIPTION,
  readBillingLocal,
  useBillingStore,
  writeBillingLocal,
  type LocalSubscription,
} from './billing-store';


export function syncBillingWithTier(user: { id: string; tier: Tier }): void {
  if (!USE_MOCKS) {
    
    const sub: LocalSubscription =
      user.tier === 'FREE'
        ? { subscription: 'NONE', trialEndsAt: null }
        : { subscription: 'ACTIVE', trialEndsAt: null };
    useBillingStore.setState(sub);
    return;
  }

  
  const local = readBillingLocal(user.id) ?? {
    subscription: user.tier === 'FREE' ? 'NONE' : 'ACTIVE',
    trialEndsAt: null,
  };

  if (user.tier !== 'FREE' && local.subscription === 'NONE') {
    local.subscription = 'ACTIVE';
  }
  if (user.tier === 'PRO') {
    local.subscription = 'ACTIVE';
  }

  writeBillingLocal(user.id, local);
  useBillingStore.setState(local);

  
  if (local.subscription !== 'NONE' && user.tier === 'FREE') {
    useAuthStore.setState((state) =>
      state.user ? { ...state, user: { ...state.user, tier: 'LITE' as Tier } } : state,
    );
  }
}


export { NONE_SUBSCRIPTION };
export type { LocalSubscription };
