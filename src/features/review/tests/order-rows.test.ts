import { describe, expect, it } from 'vitest';
import type { ReviewItem, ReviewStatus } from '@/api/review';
import { orderReviewRows, reviewRowRank } from '@/features/review/utils/order-rows';




function row(id: string, reviewStatus: ReviewStatus | null): ReviewItem {
  return { positionId: id, reviewStatus, fen: '', topic: id } as ReviewItem;
}

describe('Ревью: порядок строк', () => {
  it('поднимает доступное к решению над остальными', () => {
    const ordered = orderReviewRows([
      row('освоенная', 'MASTERED'),
      row('ждёт', 'SCHEDULED'),
      row('пора', 'READY'),
    ]);

    expect(ordered.map((item) => item.topic)).toEqual(['пора', 'ждёт', 'освоенная']);
  });

  it('строки вне лестницы (дриллы, вне повторения) идут последними', () => {
    const ordered = orderReviewRows([
      row('дрилл', null),
      row('освоенная', 'MASTERED'),
      row('пора', 'READY'),
    ]);

    expect(ordered.map((item) => item.topic)).toEqual(['пора', 'освоенная', 'дрилл']);
  });

  it('внутри ступени порядок сервера сохраняется: стабильная сортировка', () => {
    const ordered = orderReviewRows([
      row('первая', 'READY'),
      row('освоенная', 'MASTERED'),
      row('вторая', 'READY'),
    ]);

    expect(ordered.map((item) => item.topic)).toEqual(['первая', 'вторая', 'освоенная']);
  });

  it('ступени идут по делу: READY → SCHEDULED → MASTERED → вне лестницы', () => {
    expect(reviewRowRank(row('a', 'READY'))).toBeLessThan(reviewRowRank(row('b', 'SCHEDULED')));
    expect(reviewRowRank(row('b', 'SCHEDULED'))).toBeLessThan(reviewRowRank(row('c', 'MASTERED')));
    expect(reviewRowRank(row('c', 'MASTERED'))).toBeLessThan(reviewRowRank(row('d', null)));
  });
});
