import { beforeEach, describe, expect, it } from 'vitest';
import { getDailyPlan, recordPlanAttempt, resetPlanState } from './plan';


describe('демо-план дня', () => {
  beforeEach(() => {
    resetPlanState();
  });

  it('раздаёт по четыре задачи каждой категории', () => {
    
    const plan = getDailyPlan('user-1');

    
    expect(plan.blocks).toHaveLength(5);
    expect(plan.blocks?.map((block) => block.themeCode)).toEqual([
      'tactics',
      'calculation',
      'strategy',
      'defense',
      'endgame',
    ]);
    for (const block of plan.blocks ?? []) {
      expect(block.positions).toHaveLength(4);
      expect(block.positionIds).toHaveLength(4);
      expect(block.coreCount).toBe(4);
    }
    expect(plan.plannedCount).toBe(20);
    expect(plan.visiblePositionIds).toHaveLength(20);
    expect(new Set(plan.visiblePositionIds).size).toBe(20);
  });

  it('закрывает только карточку своей категории', () => {
    
    const plan = getDailyPlan('user-1');
    const [first, second] = plan.blocks ?? [];
    const target = first?.positions?.[0];
    const peer = second?.positions?.[0];
    if (!target || !peer) throw new Error('В демо-плане нет карточек');

    
    const next = recordPlanAttempt('user-1', {
      positionId: target.id,
      result: 'SOLVED',
      hadError: false,
      hintPieceUsed: false,
      hintMoveUsed: false,
      wrongMoves: [],
      attemptCount: 1,
      timeSpentSeconds: 5,
    });

    
    expect(target.id).not.toBe(peer.id);
    expect(next.blocks?.[0]?.done).toBe(1);
    expect(next.blocks?.[1]?.done).toBe(0);
    expect(next.completedPositionIds).toEqual([target.id]);
  });
});
