import { queryOptions } from '@tanstack/react-query';
import { billingApi } from '@/api/billing';


export const billingKeys = {
  all: ['billing'] as const,
  
  plans: (userId: string | undefined) => ['billing', 'plans', userId] as const,
};


export function billingPlansQueryOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: billingKeys.plans(userId),
    queryFn: () => billingApi.plans(),
    enabled: Boolean(userId),
    staleTime: 60_000,
  });
}
