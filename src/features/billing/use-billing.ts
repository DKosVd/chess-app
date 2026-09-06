import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { billingApi, type SubscriptionInfo } from '@/api/billing';
import type { Tier } from '@/api/auth';
import { BILLING_TRIAL_TOKEN, HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import { refreshUser, useAuthStore } from '@/features/auth/auth-store';
import { STR } from '@/ui/strings';


export type BillingViewStatus = 'NONE' | 'TRIALING' | 'ACTIVE';


const STATUS_QUERY_KEYS = ['billing', 'status'] as const;


export function useBilling() {
  const user = useAuthStore((s) => s.user);
  const userId = user?.id;
  const queryClient = useQueryClient();

  const statusQuery = useQuery({
    queryKey: [STATUS_QUERY_KEYS[0], STATUS_QUERY_KEYS[1], userId],
    queryFn: () => billingApi.status(),
    enabled: !!userId,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  const serverStatus: SubscriptionInfo | null = statusQuery.data ?? null;
  const tier: Tier = user?.tier ?? 'FREE';
  const isPro = tier === 'PRO';

  
  
  const subscription: BillingViewStatus =
    isPro || tier === 'LITE'
      ? (serverStatus?.status ?? 'ACTIVE')
      : (serverStatus?.status ?? 'NONE');

  
  const trialDaysLeft = useMemo(() => {
    if (serverStatus?.status !== 'TRIALING' || !serverStatus.trialEndsAt) return 0;
    return Math.max(0, Math.ceil((new Date(serverStatus.trialEndsAt).getTime() - Date.now()) / 86_400_000));
  }, [serverStatus]);

  
  
  
  const reconciledUserIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!userId || statusQuery.isLoading || tier !== 'LITE' || serverStatus) return;
    if (reconciledUserIdRef.current === userId) return;
    reconciledUserIdRef.current = userId;
    void refreshUser();
  }, [userId, statusQuery.isLoading, tier, serverStatus]);

  
  const applyGranted = useCallback(() => {
    useAuthStore.setState((state) =>
      state.user && state.user.id === userId && state.user.tier === 'FREE'
        ? { ...state, user: { ...state.user, tier: 'LITE' as Tier } }
        : state,
    );
    void queryClient.invalidateQueries({
      queryKey: [STATUS_QUERY_KEYS[0], STATUS_QUERY_KEYS[1], userId],
    });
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
    loading: statusQuery.isLoading,
    error: lastError ? mapError(lastError) : null,
    startTrial: useCallback(() => startTrial.mutate(), [startTrial]),
    confirmLite: useCallback(() => confirmLite.mutate(), [confirmLite]),
  };
}
