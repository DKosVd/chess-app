import type { LearningQueueItem } from '@/api/progress';


export function nextScheduledDate(items: readonly LearningQueueItem[]): string | null {
  const dates: string[] = [];
  for (const item of items) {
    if (item.reviewStatus !== 'SCHEDULED' || !item.nextReviewAt) continue;
    
    dates.push(item.nextReviewAt.slice(0, 10));
  }
  return dates.sort()[0] ?? null;
}
