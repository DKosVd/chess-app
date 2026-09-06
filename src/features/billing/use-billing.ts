import { useCallback, useState } from 'react';
import { billingApi, type SubscriptionInfo } from '@/api/billing';
import type { Tier } from '@/api/auth';
import { BILLING_TRIAL_DAYS, BILLING_TRIAL_TOKEN, HTTP_STATUS } from '@/constants';
import { ApiError, USE_MOCKS } from '@/lib/api';
import { useAuthStore } from '@/features/auth/auth-store';
import { useBillingStore, writeBillingLocal, type LocalSubscription } from './billing-store';
import { STR } from '@/ui/strings';


export function useBilling() {
  const user = useAuthStore((s) => s.user);
  const subscription = useBillingStore((s) => s.subscription);
  const trialEndsAt = useBillingStore((s) => s.trialEndsAt);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  
  const trialDaysLeft = trialEndsAt
    ? Math.max(0, Math.ceil((new Date(trialEndsAt).getTime() - Date.now()) / 86_400_000))
    : BILLING_TRIAL_DAYS;

  
  const applyInfo = useCallback(
    (info: SubscriptionInfo) => {
      if (!user) return;
      const local: LocalSubscription = {
        subscription: info.status,
        trialEndsAt: info.trialEndsAt,
      };
      writeBillingLocal(user.id, local);
      useBillingStore.setState(local);
      
      
      
      
      if (USE_MOCKS) {
        useAuthStore.setState((state) =>
          state.user && state.user.id === user.id && state.user.tier === 'FREE'
            ? { ...state, user: { ...state.user, tier: 'LITE' as Tier } }
            : state,
        );
      }
    },
    [user],
  );

  const mapError = useCallback((err: unknown): string => {
    if (err instanceof ApiError) {
      if (err.status === HTTP_STATUS.BAD_REQUEST) return STR.billing.errors.invalidToken;
      if (err.status === HTTP_STATUS.CONFLICT) return STR.billing.errors.conflict;
    }
    return STR.billing.errors.default;
  }, []);

  const startTrial = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const info = await billingApi.trial(BILLING_TRIAL_TOKEN);
      applyInfo(info);
    } catch (err) {
      setError(mapError(err));
    } finally {
      setBusy(false);
    }
  }, [applyInfo, mapError]);

  const confirmLite = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const info = await billingApi.confirmLite();
      applyInfo(info);
    } catch (err) {
      setError(mapError(err));
    } finally {
      setBusy(false);
    }
  }, [applyInfo, mapError]);

  return {
    user,
    subscription,
    trialDaysLeft,
    busy,
    error,
    startTrial,
    confirmLite,
  };
}
