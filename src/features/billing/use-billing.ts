import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { SubscriptionInfo } from '@/api/billing';
import type { Tier } from '@/api/auth';
import { BILLING_TRIAL_TOKEN, HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import { refreshUser, useAuthStore } from '@/features/auth/auth-store';
import { useProfile } from '@/features/profile/use-profile';
import { profileKeys } from '@/features/profile/queries';
import { billingApi } from '@/api/billing';
import { STR } from '@/ui/strings';


export type BillingViewStatus = 'NONE' | 'TRIALING' | 'ACTIVE';


export function useBilling() {
  const user = useAuthStore((s) => s.user);
  const userId = user?.id;
  const queryClient = useQueryClient();
  const { profile, isLoading } = useProfile();

  const serverStatus: SubscriptionInfo | null = profile?.subscription ?? null;
  const tier: Tier = user?.tier ?? 'FREE';
  const isPro = tier === 'PRO';

  
  const subscription: BillingViewStatus =
    isPro || tier === 'LITE'
      ? (serverStatus?.status ?? 'ACTIVE')
      : (serverStatus?.status ?? 'NONE');

  
  const trialDaysLeft = useMemo(() => {
    if (serverStatus?.status !== 'TRIALING' || !serverStatus.trialEndsAt) return 0;
    return Math.max(
      0,
      Math.ceil((new Date(serverStatus.trialEndsAt).getTime() - Date.now()) / 86_400_000),
    );
  }, [serverStatus]);

  
  
  const reconciledRef = useRef<string | null>(null);
  useEffect(() => {
    if (!userId || isLoading || tier !== 'LITE' || serverStatus) return;
    if (reconciledRef.current === userId) return;
    reconciledRef.current = userId;
    void refreshUser();
  }, [userId, isLoading, tier, serverStatus]);

  
  const applyGranted = useCallback(() => {
    useAuthStore.setState((state) =>
      state.user && state.user.id === userId && state.user.tier === 'FREE'
        ? { ...state, user: { ...state.user, tier: 'LITE' as Tier } }
        : state,
    );
    void queryClient.invalidateQueries({ queryKey: profileKeys.detail(userId) });
  }, [userId, queryClient]);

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
    subscription,
    trialDaysLeft,
    busy: startTrial.isPending || confirmLite.isPending,
    loading: isLoading,
    error: lastError ? mapError(lastError) : null,
    startTrial: useCallback(() => startTrial.mutate(), [startTrial]),
    confirmLite: useCallback(() => confirmLite.mutate(), [confirmLite]),
  };
}
