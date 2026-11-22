import { describe, expect, it } from 'vitest';
import type { DailyPlanBlock } from '@/api/daily-plan';
import type { Position } from '@/api/session';
import {
  PLAN_PATH_OFFSET,
  PLAN_PATH_STEP,
  PLAN_PATH_TOP,
  planPathNodes,
  planPathOffset,
  planPathPoints,
  planTrailPath,
} from '@/features/plan/utils/plan-path';


const card = (id: string): Position => ({ id }) as Position;

function block(over: Partial<DailyPlanBlock> = {}): DailyPlanBlock {
  return {
    topic: 'Тактика',
    themeId: 'theme-1',
    themeCode: 'tactics',
    positionIds: [],
    positions: [],
    coreCount: 0,
    done: 0,
    completedPositionIds: [],
    ...over,
  };
}

describe('Задачи на маршруте дня', () => {
  it('идут по темам, внутри темы — в порядке сервера, с общим номером', () => {
    const nodes = planPathNodes([
      block({ themeId: 't1', positions: [card('a'), card('b')] }),
      block({ themeId: 't2', positions: [card('c')] }),
    ]);

    expect(nodes.map((node) => node.position.id)).toEqual(['a', 'b', 'c']);
    expect(nodes.map((node) => node.number)).toEqual([1, 2, 3]);
    expect(nodes.map((node) => node.themeIndex)).toEqual([0, 0, 1]);
    expect(nodes.map((node) => node.localIndex)).toEqual([0, 1, 0]);
  });

  it('текущая — первая незакрытая, закрытые остаются галочками', () => {
    const nodes = planPathNodes([
      block({ positions: [card('a'), card('b'), card('c')], completedPositionIds: ['a'] }),
    ]);

    expect(nodes.map((node) => node.done)).toEqual([true, false, false]);
    expect(nodes.map((node) => node.current)).toEqual([false, true, false]);
  });

  it('закрытая тема не даёт текущей задачи, а `null`-списки не ломают маршрут', () => {
    const nodes = planPathNodes([
      block({ positions: [card('a')], completedPositionIds: ['a'] }),
      block({ positions: null, completedPositionIds: null }),
    ]);

    expect(nodes).toHaveLength(1);
    expect(nodes[0]?.current).toBe(false);
  });

  it('день без тем — пустой маршрут', () => {
    expect(planPathNodes(null)).toEqual([]);
    expect(planPathNodes([])).toEqual([]);
  });
});

describe('Геометрия маршрута', () => {
  it('узлы качаются вокруг центра, а не уходят в одну сторону', () => {
    expect(planPathOffset(0)).toBe(0);
    expect(planPathOffset(1)).toBe(PLAN_PATH_OFFSET);
    expect(planPathOffset(2)).toBe(0);
    expect(planPathOffset(3)).toBe(-PLAN_PATH_OFFSET);
    expect(planPathOffset(4)).toBe(0);
  });

  it('точки идут сверху вниз с одинаковым шагом', () => {
    const points = planPathPoints(3);

    expect(points.map((point) => point.y)).toEqual([
      PLAN_PATH_TOP,
      PLAN_PATH_TOP + PLAN_PATH_STEP,
      PLAN_PATH_TOP + 2 * PLAN_PATH_STEP,
    ]);
    expect(points.map((point) => point.x)).toEqual([50, 50 + PLAN_PATH_OFFSET, 50]);
  });

  it('одна точка не рисует тропу, несколько — сглаженную кривую', () => {
    expect(planTrailPath([])).toBe('');
    expect(planTrailPath([{ x: 50, y: 10 }])).toBe('');

    const points = planPathPoints(2);
    const trail = planTrailPath(points);
    expect(trail).toMatch(new RegExp(`^M ${points[0]?.x} ${points[0]?.y} C `));
    expect(trail).toContain(`${points[1]?.x} ${((points[0]?.y ?? 0) + (points[1]?.y ?? 0)) / 2}`);
  });
});
