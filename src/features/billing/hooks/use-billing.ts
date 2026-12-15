import { useCallback, useEffect, useMemo } from 'react';
import { useMutation } from '@tanstack/react-query';
import type { SubscriptionInfo } from '@/api/billing';
import type { Tier } from '@/api/auth';
import { BILLING_TRIAL_TOKEN, HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import { useAccess } from '@/features/access/hooks/use-access';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import { billingApi } from '@/api/billing';
import { useSubscriptionStore } from '@/features/billing/hooks/subscription-store';
import { LEGAL } from '@/ui/legal';
import { STR } from '@/ui/strings';


export type BillingViewStatus = 'NONE' | 'TRIALING' | 'ACTIVE';


export function useBilling() {
  const user = useAuthStore((s) => s.user);
  const userId = user?.id ?? null;
  const attachUser = useSubscriptionStore((s) => s.attachUser);
  const grant = useSubscriptionStore((s) => s.grant);
  const clearSub = useSubscriptionStore((s) => s.clear);

  
  const { plan } = useAccess();
  const tier: Tier = plan.tier ?? 'FREE';
  const isPro = plan.isPro;
  const serverStatus: SubscriptionInfo | null = plan.serverStatus;
  const subscription: BillingViewStatus = plan.subscriptionStatus;

  
  useEffect(() => {
    if (userId) attachUser(userId);
    else clearSub();
  }, [userId, attachUser, clearSub]);

  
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
    
    
    mutationFn: () =>
      billingApi.trial(BILLING_TRIAL_TOKEN, {
        offerAccepted: true,
        personalDataConsent: true,
        consentRevision: LEGAL.revision,
      }),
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
    isPro,
    subscription,
    trialDaysLeft,
    busy: startTrial.isPending || confirmLite.isPending,
    loading: false,
    error: lastError ? mapError(lastError) : null,
    startTrial: useCallback(() => startTrial.mutate(), [startTrial]),
    confirmLite: useCallback(() => confirmLite.mutate(), [confirmLite]),
  };
}
