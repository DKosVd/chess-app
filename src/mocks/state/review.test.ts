import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PositionResult, SessionAttempt } from '@/api/session';
import {
  listReviews,
  resetReviewState,
  reviewCounts,
  submitReviewAttempt,
  toggleFavorite,
} from './review';




const LITE = 'dd6146ad-4344-4893-b123-a5051e15102b';

const READY_POSITION = 'aaaaaaaa-bbbb-4ccc-8ddd-111111111111';
const WAITING_POSITION = 'aaaaaaaa-bbbb-4ccc-8ddd-333333333333';
const MASTERED_POSITION = 'aaaaaaaa-bbbb-4ccc-8ddd-444444444444';

const OUTSIDE_SRS_POSITION = 'aaaaaaaa-bbbb-4ccc-8ddd-666666666666';

const SEED_COUNTS = { readyCount: 2, scheduledCount: 1 };

function attempt(positionId: string, result: PositionResult): SessionAttempt {
  return {
    positionId,
    result,
    hadError: result !== 'SOLVED',
    hintPieceUsed: false,
    hintMoveUsed: false,
    wrongMoves: [],
    attemptCount: 1,
    timeSpentSeconds: 5,
  };
}

function row(positionId: string, filter: Parameters<typeof listReviews>[1] = 'ALL') {
  const found = listReviews(LITE, filter).find((item) => item.positionId === positionId);
  if (!found) throw new Error(`Нет строки ${positionId} в фильтре ${filter}`);
  return found;
}


function daysUntil(iso: string | null): number {
  return Math.round(((iso ? new Date(iso).getTime() : 0) - Date.now()) / 86_400_000);
}

describe('Мок SRS: лестница повторения', () => {
  beforeEach(() => {
    
    
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-07T10:00:00Z'));
    resetReviewState();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('сид согласован со счётчиками: две позиции пора решать, одна ждёт срока', () => {
    expect(reviewCounts(LITE)).toEqual(SEED_COUNTS);
  });

  it('первое независимое решение ставит позицию в SCHEDULED на неделю', () => {
    
    submitReviewAttempt(LITE, attempt(READY_POSITION, 'SOLVED'));

    
    const solved = row(READY_POSITION);
    expect(solved.reviewStatus).toBe('SCHEDULED');
    expect(daysUntil(solved.nextReviewAt)).toBe(7);
    expect(reviewCounts(LITE)).toEqual({ readyCount: 1, scheduledCount: 2 });
  });

  it('ошибка даёт короткий шаг в два дня, а не роняет лестницу', () => {
    
    submitReviewAttempt(LITE, attempt(READY_POSITION, 'SOLVED_AFTER_ERROR'));

    
    expect(daysUntil(row(READY_POSITION).nextReviewAt)).toBe(2);
  });

  it('провал оставляет позицию созревшей: её решают сейчас', () => {
    
    submitReviewAttempt(LITE, attempt(READY_POSITION, 'FAILED'));

    
    expect(row(READY_POSITION, 'READY').reviewStatus).toBe('READY');
    expect(reviewCounts(LITE)).toEqual(SEED_COUNTS);
  });

  it('досрочная попытка пишет историю, но не двигает статус и дату', () => {
    
    const before = row(WAITING_POSITION);

    
    submitReviewAttempt(LITE, attempt(WAITING_POSITION, 'SOLVED'));

    
    const after = row(WAITING_POSITION);
    expect(after.timesSeen).toBe(before.timesSeen + 1);
    expect(after.nextReviewAt).toBe(before.nextReviewAt);
    expect(reviewCounts(LITE)).toEqual(SEED_COUNTS);
  });

  it('когда срок наступил, решение ведёт по лестнице дальше — второй шаг длиннее', () => {
    
    vi.setSystemTime(new Date('2026-10-09T10:00:00Z'));
    expect(row(WAITING_POSITION, 'READY').reviewStatus).toBe('READY');

    
    submitReviewAttempt(LITE, attempt(WAITING_POSITION, 'SOLVED'));

    
    expect(daysUntil(row(WAITING_POSITION).nextReviewAt)).toBe(14);
  });

  it('освоенное решение не возвращает в лестницу', () => {
    
    submitReviewAttempt(LITE, attempt(MASTERED_POSITION, 'SOLVED'));

    
    const mastered = row(MASTERED_POSITION);
    expect(mastered.reviewStatus).toBe('MASTERED');
    expect(mastered.nextReviewAt).toBeNull();
    expect(reviewCounts(LITE)).toEqual(SEED_COUNTS);
  });

  it('избранное вне лестницы видно в журнале и в «Избранном», но не в очереди', () => {
    
    expect(listReviews(LITE, 'READY').some((i) => i.positionId === OUTSIDE_SRS_POSITION)).toBe(
      false,
    );

    
    toggleFavorite(LITE, OUTSIDE_SRS_POSITION);

    
    expect(row(OUTSIDE_SRS_POSITION).reviewStatus).toBeNull();
    expect(row(OUTSIDE_SRS_POSITION, 'FAVORITES').savedByUser).toBe(true);
    expect(listReviews(LITE, 'READY').some((i) => i.positionId === OUTSIDE_SRS_POSITION)).toBe(
      false,
    );
    expect(reviewCounts(LITE)).toEqual(SEED_COUNTS);
  });

  it('журнал шире очереди: в нём и лестница, и освоенное, и избранное', () => {
    
    expect(listReviews(LITE, 'READY')).toHaveLength(2);
    expect(listReviews(LITE, 'ALL').length).toBeGreaterThan(2);

    
    expect(listReviews(LITE, 'ALL').some((i) => i.positionId === MASTERED_POSITION)).toBe(true);
    expect(listReviews(LITE, 'READY').some((i) => i.positionId === MASTERED_POSITION)).toBe(false);
  });
});
