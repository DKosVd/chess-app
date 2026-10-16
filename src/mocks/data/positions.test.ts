import { afterEach, describe, expect, it } from 'vitest';
import { solutionFromCard, type TaskLineSource } from '@/features/board/utils/solution';
import { DEMO_POSITIONS, DEMO_POSITION_VARIATIONS } from './positions';
import { getDailyPlan, resetPlanState } from '@/mocks/state/plan';
import { listReviews, resetReviewState } from '@/mocks/state/review';




const LITE = 'dd6146ad-4344-4893-b123-a5051e15102b';


function alternativeUcis(card: TaskLineSource): string[] {
  const line = solutionFromCard(card);
  if (!line) return [];
  return line.tree.rootChildren.flatMap((node) => node.acceptedAlternatives ?? []);
}

describe('Демо-данные: ветки PGN у задач', () => {
  afterEach(() => {
    resetPlanState();
    resetReviewState();
  });

  it('каждая объявленная ветка разбирается как альтернатива первого хода', () => {
    for (const [positionId, variation] of Object.entries(DEMO_POSITION_VARIATIONS)) {
      const position = DEMO_POSITIONS.find((candidate) => candidate.id === positionId);
      expect(position, `нет позиции ${positionId} из карты веток`).toBeDefined();
      expect(position?.pgn, `у ${positionId} нет PGN`).toContain(variation.trim());

      
      
      const line = solutionFromCard({ fen: position?.fen ?? '', pgn: position?.pgn });
      expect(line?.tree.rootChildren.length, `нет основной линии у ${positionId}`).toBe(1);
      expect(line?.tree.rootChildren[0]?.isDecisionPoint).toBe(true);
      expect(alternativeUcis({ fen: position?.fen ?? '', pgn: position?.pgn }).length).toBe(1);
    }
  });

  it('план дня раздаёт задачи с альтернативой — есть что проверить вживую', () => {
    const cards = getDailyPlan(LITE).blocks?.flatMap((block) => block.positions ?? []) ?? [];
    expect(cards.length).toBeGreaterThan(0);

    
    
    expect(cards[0]?.id).toBe('aaaaaaaa-bbbb-4ccc-8ddd-111111111111');
    expect(alternativeUcis(cards[0]!)).toEqual(['f7f8']);
    
    
    expect(alternativeUcis(cards[1]!)).toEqual(['d2d4']);
  });

  it('в очереди пересмотра есть позиции с альтернативой', () => {
    const ready = listReviews(LITE, 'READY').filter((item) => item.positionId !== null);
    expect(ready.length).toBeGreaterThan(0);

    const cards = new Map(DEMO_POSITIONS.map((position) => [position.id, position]));
    for (const item of ready) {
      const card = cards.get(item.positionId ?? '');
      expect(card, `очередь ссылается на неизвестную позицию ${item.positionId}`).toBeDefined();
      
      
      expect(
        alternativeUcis(card ?? { fen: '' }).length,
        `нет альтернативы у ${item.positionId}`,
      ).toBe(1);
    }
  });
});
