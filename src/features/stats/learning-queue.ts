import type { LearningQueueItem } from '@/api/progress';




export function playNowItems(queue: readonly LearningQueueItem[]): LearningQueueItem[] {
  return queue.filter((item) => item.playNow);
}


export function waitingItems(queue: readonly LearningQueueItem[]): LearningQueueItem[] {
  return queue.filter((item) => !item.playNow);
}


export function byDifficulty(queue: readonly LearningQueueItem[]): LearningQueueItem[] {
  return [...queue].sort(
    (a, b) =>
      b.failures - a.failures ||
      b.hintsUsed - a.hintsUsed ||
      a.positionId.localeCompare(b.positionId),
  );
}


export function struggleCount(item: LearningQueueItem): number {
  return item.failures + item.hintsUsed;
}
