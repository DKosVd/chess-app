import { describe, expect, it } from 'vitest';
import type { LearningQueueItem } from '@/api/progress';
import { nextScheduledDate } from '@/features/progress/utils/next-review';


function item(
  reviewStatus: 'READY' | 'SCHEDULED',
  nextReviewAt: string | null = null,
): LearningQueueItem {
  return {
    positionId: `p-${reviewStatus}-${nextReviewAt}`,
    reviewStatus,
    nextReviewAt,
    failures: 0,
    independentSolves: 0,
    hintsUsed: 0,
  };
}

describe('Ближайший срок повторения', () => {
  it('берёт самую раннюю дату среди отложенных строк, а не первую в списке', () => {
    
    const queue = [
      item('SCHEDULED', '2026-10-14T09:00:00Z'),
      item('SCHEDULED', '2026-10-11T09:00:00Z'),
      item('SCHEDULED', '2026-10-20T09:00:00Z'),
    ];

    
    expect(nextScheduledDate(queue)).toBe('2026-10-11');
  });

  it('не считает сроком строки «пора решать»: у них дата уже наступила', () => {
    
    const queue = [
      item('READY', '2026-10-01T09:00:00Z'),
      item('SCHEDULED', '2026-10-12T09:00:00Z'),
    ];

    
    expect(nextScheduledDate(queue)).toBe('2026-10-12');
  });

  it('строка без срока не мешает остальным и не даёт дату сама', () => {
    
    const queue = [item('SCHEDULED'), item('SCHEDULED', '2026-10-13T09:00:00Z')];

    
    expect(nextScheduledDate(queue)).toBe('2026-10-13');
    expect(nextScheduledDate([item('SCHEDULED')])).toBeNull();
  });

  it('пустая очередь — срока нет', () => {
    
    expect(nextScheduledDate([])).toBeNull();
  });
});
