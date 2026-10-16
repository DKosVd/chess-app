import { describe, expect, it } from 'vitest';
import type { ReviewItem } from '@/api/review';
import { fenHref } from '@/features/analysis/constants';
import { STR } from '@/ui/strings';
import { reviewDrillHref, reviewPositionHref, reviewRowTarget } from '@/features/review/constants';



const POSITION_ID = 'aaaaaaaa-bbbb-4ccc-8ddd-111111111111';
const DRILL_ITEM_ID = '69973e3a-5b49-44b7-bd42-9fc01931ee9f';
const FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4';


function item(over: Partial<ReviewItem> = {}): ReviewItem {
  return {
    positionId: POSITION_ID,
    drillKind: null,
    drillItemId: null,
    fen: FEN,
    ...over,
  } as ReviewItem;
}

describe('Ревью: цель строки списка', () => {
  it('позиция ведёт в задачу пересмотра', () => {
    const target = reviewRowTarget(item());

    expect(target?.href).toBe(reviewPositionHref(POSITION_ID));
    expect(target?.label).toBe(STR.review.openTask);
  });

  it('drill-строка ведёт в повтор своей карточки, а не в разбор', () => {
    const target = reviewRowTarget(
      item({ positionId: null, drillKind: 'QUIET', drillItemId: DRILL_ITEM_ID }),
    );

    expect(target?.href).toBe(reviewDrillHref(DRILL_ITEM_ID));
    expect(target?.label).toBe(STR.review.repeatDrill);
  });

  it('запись без карточки и без позиции — разбор по своему FEN', () => {
    const target = reviewRowTarget(item({ positionId: null, drillKind: null }));

    expect(target?.href).toBe(fenHref(FEN));
    expect(target?.label).toBe(STR.review.openAnalysis);
  });

  it('без FEN перехода нет: пустая ссылка хуже, чем её отсутствие', () => {
    expect(reviewRowTarget(item({ positionId: null, drillKind: null, fen: '' }))).toBeNull();
  });
});
