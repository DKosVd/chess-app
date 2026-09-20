import { describe, expect, it } from 'vitest';
import type { LearningQueueItem } from '@/api/progress';
import { byDifficulty, playNowItems, struggleCount, waitingItems } from './learning-queue';



function item(
  over: Partial<LearningQueueItem> & Pick<LearningQueueItem, 'positionId'>,
): LearningQueueItem {
  return {
    reviewStatus: 'DUE',
    playNow: false,
    nextReviewAt: null,
    failures: 0,
    independentSolves: 0,
    hintsUsed: 0,
    ...over,
  };
}

describe('Очередь повторения: разбор состава', () => {
  it('делит очередь на «пора играть» и «ждёт срока» по флагу сервера', () => {
    
    const queue = [
      item({ positionId: 'a', playNow: true }),
      item({ positionId: 'b', playNow: false }),
      item({ positionId: 'c', reviewStatus: 'LEARNING', playNow: true }),
    ];

    
    expect(playNowItems(queue).map((i) => i.positionId)).toEqual(['a', 'c']);
    expect(waitingItems(queue).map((i) => i.positionId)).toEqual(['b']);
  });

  it('сначала разбираем то, где больше ошибок, потом — подсказок', () => {
    
    const queue = [
      item({ positionId: 'a', failures: 1 }),
      item({ positionId: 'c', failures: 3, hintsUsed: 1 }),
      item({ positionId: 'b', failures: 3, hintsUsed: 2 }),
    ];

    
    expect(byDifficulty(queue).map((i) => i.positionId)).toEqual(['b', 'c', 'a']);
  });

  it('при равных счётчиках порядок стабильный — по id', () => {
    const queue = [item({ positionId: 'c' }), item({ positionId: 'a' }), item({ positionId: 'b' })];

    expect(byDifficulty(queue).map((i) => i.positionId)).toEqual(['a', 'b', 'c']);
    
    expect(queue.map((i) => i.positionId)).toEqual(['c', 'a', 'b']);
  });

  it('«не далась» считает ошибки и ходы с подсказкой вместе', () => {
    expect(struggleCount(item({ positionId: 'a', failures: 2, hintsUsed: 3 }))).toBe(5);
    expect(struggleCount(item({ positionId: 'a' }))).toBe(0);
  });

  it('пустая очередь — пустые части, а не ошибка', () => {
    expect(playNowItems([])).toEqual([]);
    expect(waitingItems([])).toEqual([]);
    expect(byDifficulty([])).toEqual([]);
  });
});
