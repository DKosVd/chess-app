import { useCallback } from 'react';
import type { Tier } from '@/api/auth';
import { useSubscriptionStore } from '@/features/billing/hooks/subscription-store';
import { useProfileStore, type ProfileStatus } from '@/features/profile/hooks/profile-store';
import {
  canAccess as accessFor,
  effectiveTier,
  isPremiumVisible,
  limitOf,
  planOf,
  type AccessPlan,
} from '@/features/access/utils/access';
import type { AccessFeature, AccessLimit } from '@/features/access/constants';
import { useSubs } from './use-subs';


export type AccessStatus = ProfileStatus;

export interface Access {
  status: AccessStatus;
  
  tier: Tier | null;
  plan: AccessPlan;
  canAccess: (feature: AccessFeature) => boolean;
  
  limit: (limit: AccessLimit) => number;
  canSeePremium: (premium: boolean) => boolean;
  
  retry: () => void;
}

export function useAccess(): Access {
  const status = useProfileStore((s) => s.status);
  const tier = useProfileStore((s) => s.profile?.tier ?? null);
  const subscription = useSubscriptionStore((s) => s.subscription);
  const subs = useSubs();
  const usable: Tier | null = effectiveTier(tier, subs);

  const canAccess = useCallback(
    (feature: AccessFeature): boolean => accessFor(usable, feature),
    [usable],
  );
  const limit = useCallback((key: AccessLimit): number => limitOf(usable, key), [usable]);
  const canSeePremium = useCallback(
    (premium: boolean): boolean => isPremiumVisible(usable, premium),
    [usable],
  );
  const retry = useCallback(() => {
    void useProfileStore.getState().loadProfile();
  }, []);

  return {
    status,
    tier,
    plan: planOf(tier, subs, subscription),
    canAccess,
    limit,
    canSeePremium,
    retry,
  };
}
