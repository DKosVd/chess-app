import { useMemo } from 'react';
import { useProgress } from '@/features/progress/hooks/use-progress';
import type { NavMetrics } from '@/features/access/constants';
import { STR } from '@/ui/strings';


export function useNavMetrics(userId: string | undefined): NavMetrics {
  const { data } = useProgress(userId);

  return useMemo<NavMetrics>(() => {
    
    
    const queue = (data?.readyCount ?? 0) + (data?.scheduledCount ?? 0);
    if (queue <= 0) return {};

    return {
      review: { value: String(queue), title: STR.navMetrics.due },
    };
  }, [data]);
}
