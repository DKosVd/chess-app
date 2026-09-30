import { useMemo } from 'react';
import type { LearningQueueItem } from '@/api/progress';
import { useProgress } from '@/features/progress/use-progress';
import { reviewBadge, type ReviewBadge } from '@/features/review/review-badge';
import { QUEUE_PREVIEW } from './constants';
import { byDifficulty, playNowItems, waitingItems } from './learning-queue';


export interface LearningQueueRow {
  item: LearningQueueItem;
  badge: ReviewBadge;
}

export interface LearningQueueView {
  
  playNowCount: number;
  
  waitingCount: number;
  
  preview: LearningQueueRow[];
  
  total: number;
  isLoading: boolean;
  isError: boolean;
  
  retry: () => void;
}


export function useLearningQueue(userId: string | undefined): LearningQueueView {
  const { data, isLoading, isError, refetch } = useProgress(userId);

  return useMemo(() => {
    const queue = data?.learningQueue ?? [];
    return {
      playNowCount: playNowItems(queue).length,
      waitingCount: waitingItems(queue).length,
      preview: byDifficulty(queue)
        .slice(0, QUEUE_PREVIEW)
        .map((item) => ({ item, badge: reviewBadge(item) })),
      total: queue.length,
      isLoading,
      isError,
      retry: refetch,
    };
  }, [data, isLoading, isError, refetch]);
}
