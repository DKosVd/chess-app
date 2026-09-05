import { useQuery } from '@tanstack/react-query';
import { progressApi, type ProgressSnapshot } from '@/api/progress';


export function useProgress(userId: string | undefined) {
  return useQuery<ProgressSnapshot>({
    queryKey: ['progress', userId],
    queryFn: progressApi.get,
    enabled: Boolean(userId),
    staleTime: 30_000,
  });
}
