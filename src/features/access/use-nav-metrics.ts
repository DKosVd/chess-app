import { useMemo } from 'react';
import { useProgress } from '@/features/progress/use-progress';
import type { NavMetrics } from './constants';
import { STR } from '@/ui/strings';


export function useNavMetrics(userId: string | undefined): NavMetrics {
  const { data } = useProgress(userId);

  return useMemo<NavMetrics>(() => {
    if (!data) return {};

    const due = data.dueReviewCount;
    return {
      home: {
        value: String(data.streak),
        title: STR.navMetrics.streak,
        tone: data.streak > 0 ? 'pencil' : 'ink',
      },
      review: {
        value: String(due),
        title: STR.navMetrics.due,
        tone: due > 0 ? 'pencil' : 'ink',
      },
      stats: {
        value: String(Math.round(data.trainingRating)),
        title: STR.navMetrics.rating,
      },
    };
  }, [data]);
}
