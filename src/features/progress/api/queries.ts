import { queryOptions } from '@tanstack/react-query';
import { progressApi } from '@/api/progress';


export const progressKeys = {
  all: ['progress'] as const,
  detail: (userId: string | undefined) => ['progress', userId] as const,
};


export function progressQueryOptions(userId: string | undefined) {
  return queryOptions({
    queryKey: progressKeys.detail(userId),
    queryFn: progressApi.get,
    enabled: Boolean(userId),
    staleTime: 30_000,
  });
}
