import { useMemo } from 'react';
import { useProgress } from '@/features/progress/use-progress';
import type { NavMetrics } from './constants';
import { STR } from '@/ui/strings';


export function useNavMetrics(userId: string | undefined): NavMetrics {
  const { data } = useProgress(userId);

  return useMemo<NavMetrics>(() => {
    const due = data?.dueReviewCount ?? 0;
    if (due <= 0) return {};

    return {
      review: { value: String(due), title: STR.navMetrics.due },
    };
  }, [data]);
}
