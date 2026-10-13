import { describe, expect, it } from 'vitest';
import type { ReviewItem } from '@/api/review';
import { fenHref } from '@/features/analysis/constants';
import { STR } from '@/ui/strings';
import { reviewPositionHref, reviewRowTarget } from '@/features/review/constants';



const POSITION_ID = 'aaaaaaaa-bbbb-4ccc-8ddd-111111111111';
const FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4';


function item(over: Partial<ReviewItem> = {}): ReviewItem {
  return { positionId: POSITION_ID, drillKind: null, fen: FEN, ...over } as ReviewItem;
}

describe('Ревью: цель строки списка', () => {
  it('позиция ведёт в задачу пересмотра', () => {
    const target = reviewRowTarget(item());

    expect(target?.href).toBe(reviewPositionHref(POSITION_ID));
    expect(target?.label).toBe(STR.review.openTask);
  });

  it('drill-строка (нет positionId) ведёт в разбор по своему FEN', () => {
    const target = reviewRowTarget(item({ positionId: null, drillKind: 'QUIET' }));

    expect(target?.href).toBe(fenHref(FEN));
    expect(target?.label).toBe(STR.review.openAnalysis);
  });

  it('без FEN перехода нет: пустая ссылка хуже, чем её отсутствие', () => {
    expect(reviewRowTarget(item({ positionId: null, drillKind: null, fen: '' }))).toBeNull();
  });
});
