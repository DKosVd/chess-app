import { queryOptions } from '@tanstack/react-query';
import { diagnosticApi } from '@/api/diagnostic';


export const diagnosticKeys = {
  all: ['diagnostic'] as const,
  result: (userId: string | undefined) => ['diagnostic', 'result', userId] as const,
};


export function diagnosticResultQueryOptions(enabled: boolean, userId: string | undefined) {
  return queryOptions({
    queryKey: diagnosticKeys.result(userId),
    queryFn: () => diagnosticApi.result(),
    enabled: Boolean(enabled && userId),
    staleTime: 0,
    retry: false,
  });
}
