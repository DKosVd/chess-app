import { useQuery } from '@tanstack/react-query';
import type { BillingPlan } from '@/api/billing';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { billingPlansQueryOptions } from '@/features/billing/api/queries';


export function useSubscriptionPlans() {
  const userId = useAuthStore((state) => state.user?.id);
  const query = useQuery(billingPlansQueryOptions(userId));

  return {
    plans: query.data?.items ?? ([] as BillingPlan[]),
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: () => {
      void query.refetch();
    },
  };
}
