import { queryOptions } from '@tanstack/react-query';
import { billingApi, type BillingPlanList } from '@/api/billing';
import { FALLBACK_BILLING_PLANS } from '@/features/billing/constants';


export const billingKeys = {
  all: ['billing'] as const,
  
  plans: (userId: string | undefined, isPro: boolean) =>
    ['billing', 'plans', userId, isPro] as const,
};


export function billingPlansQueryOptions(userId: string | undefined, isPro: boolean) {
  return queryOptions({
    queryKey: billingKeys.plans(userId, isPro),
    queryFn: async (): Promise<BillingPlanList> => {
      try {
        return await billingApi.plans();
      } catch {
        return { items: isPro ? [] : [...FALLBACK_BILLING_PLANS] };
      }
    },
    enabled: Boolean(userId),
    staleTime: 60_000,
  });
}
