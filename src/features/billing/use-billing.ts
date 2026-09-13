import { useCallback, useEffect, useMemo } from 'react';
import { useMutation } from '@tanstack/react-query';
import type { SubscriptionInfo } from '@/api/billing';
import type { Tier } from '@/api/auth';
import { BILLING_TRIAL_TOKEN, HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import { useAuthStore } from '@/features/auth/auth-store';
import { useProfileStore } from '@/features/profile/profile-store';
import { billingApi } from '@/api/billing';
import { useSubscriptionStore } from './subscription-store';
import { STR } from '@/ui/strings';


export type BillingViewStatus = 'NONE' | 'TRIALING' | 'ACTIVE';


export function useBilling() {
  const user = useAuthStore((s) => s.user);
  const userId = user?.id ?? null;
  const subscriptionInfo = useSubscriptionStore((s) => s.subscription);
  const attachUser = useSubscriptionStore((s) => s.attachUser);
  const grant = useSubscriptionStore((s) => s.grant);
  const clearSub = useSubscriptionStore((s) => s.clear);

  const tier: Tier = useProfileStore((s) => s.profile?.tier ?? 'FREE');
  const isPro = tier === 'PRO';

  
  useEffect(() => {
    if (userId) attachUser(userId);
    else clearSub();
  }, [userId, attachUser, clearSub]);

  
  const serverStatus: SubscriptionInfo | null = tier === 'FREE' ? null : subscriptionInfo;

  
  const subscription: BillingViewStatus =
    isPro || tier === 'LITE' ? (serverStatus?.status ?? 'ACTIVE') : 'NONE';

  
  const trialDaysLeft = useMemo(() => {
    if (serverStatus?.status !== 'TRIALING' || !serverStatus.trialEndsAt) return 0;
    return Math.max(
      0,
      Math.ceil((new Date(serverStatus.trialEndsAt).getTime() - Date.now()) / 86_400_000),
    );
  }, [serverStatus]);

  
  const applyGranted = useCallback(
    (info: SubscriptionInfo) => {
      if (!userId) return;
      
      useProfileStore.getState().setTier('LITE');
      grant(userId, info);
    },
    [userId, grant],
  );

  const mapError = useCallback((err: unknown): string => {
    if (err instanceof ApiError) {
      if (err.status === HTTP_STATUS.BAD_REQUEST) return STR.billing.errors.invalidToken;
      if (err.status === HTTP_STATUS.CONFLICT) return STR.billing.errors.conflict;
    }
    return STR.billing.errors.default;
  }, []);

  const startTrial = useMutation({
    mutationFn: () => billingApi.trial(BILLING_TRIAL_TOKEN),
    onSuccess: applyGranted,
  });

  const confirmLite = useMutation({
    mutationFn: () => billingApi.confirmLite(),
    onSuccess: applyGranted,
  });

  const lastError = startTrial.error ?? confirmLite.error;

  return {
    user,
    tier,
    subscription,
    trialDaysLeft,
    busy: startTrial.isPending || confirmLite.isPending,
    loading: false,
    error: lastError ? mapError(lastError) : null,
    startTrial: useCallback(() => startTrial.mutate(), [startTrial]),
    confirmLite: useCallback(() => confirmLite.mutate(), [confirmLite]),
  };
}
