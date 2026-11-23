import { describe, expect, it } from 'vitest';
import type { DailyPlanBlock } from '@/api/daily-plan';
import type { Position } from '@/api/session';
import {
  PLAN_PATH_CATEGORY_GAP,
  PLAN_PATH_FINISH_GAP,
  PLAN_PATH_OFFSET,
  PLAN_PATH_SECTION_GAP,
  PLAN_PATH_STEP,
  PLAN_PATH_TOP,
  planCategoryOffset,
  planPathLayout,
  planPathNodes,
  planProgressSegments,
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

describe('Категории на карте', () => {
  it('каждая категория — вывеска и свои задачи под ней', () => {
    const layout = planPathLayout([
      block({ themeId: 't1', topic: 'Тактика', positions: [card('a'), card('b')] }),
      block({ themeId: 't2', topic: 'Эндшпиль', positions: [card('c')] }),
    ]);

    expect(layout.sections.map((section) => section.block.topic)).toEqual(['Тактика', 'Эндшпиль']);
    expect(layout.sections[0]?.signY).toBe(PLAN_PATH_TOP);
    expect(layout.sections[0]?.nodes.map((node) => node.position.id)).toEqual(['a', 'b']);
    expect(layout.sections[0]?.nodes[0]?.y).toBe(PLAN_PATH_TOP + PLAN_PATH_CATEGORY_GAP);
    expect(layout.sections[1]?.signY).toBe(
      PLAN_PATH_TOP + PLAN_PATH_CATEGORY_GAP + PLAN_PATH_STEP + PLAN_PATH_SECTION_GAP,
    );
    expect(layout.sections[1]?.nodes[0]?.themeIndex).toBe(1);
  });

  it('следующая категория не наезжает на последнюю задачу предыдущей', () => {
    const layout = planPathLayout([
      block({ themeId: 't1', positions: [card('a'), card('b')] }),
      block({ themeId: 't2', positions: [card('c')] }),
    ]);
    const lastNode = layout.sections[0]?.nodes.at(-1);
    const nextSign = layout.sections[1]?.signY ?? 0;
    const gap = Math.abs((lastNode?.y ?? 0) - nextSign);

    expect(gap).toBe(PLAN_PATH_SECTION_GAP);
    
    expect(gap).toBeGreaterThan(50);
  });

  it('пустая категория остаётся вывеской без узлов', () => {
    const layout = planPathLayout([
      block({ themeId: 'empty', topic: 'Без задач', positions: [] }),
      block({ themeId: 't2', topic: 'Тактика', positions: [card('a')] }),
    ]);

    expect(layout.sections[0]?.nodes).toEqual([]);
    expect(layout.sections[1]?.nodes).toHaveLength(1);
    expect(layout.sections[1]?.signY).toBeGreaterThan(layout.sections[0]?.signY ?? 0);
  });

  it('финиш стоит рядом с последней задачей, а не за отступом секции', () => {
    const layout = planPathLayout([block({ themeId: 't1', positions: [card('a')] })]);
    const lastNodeY = layout.sections[0]?.nodes[0]?.y ?? 0;

    expect(layout.finish.y - lastNodeY).toBe(PLAN_PATH_FINISH_GAP);
    expect(layout.finish.y).toBeGreaterThan(0);
    expect(layout.height).toBeGreaterThan(layout.finish.y);
  });
});

describe('Линия прогресса', () => {
  const layout = planPathLayout([
    block({ themeId: 't1', positions: [card('a'), card('b'), card('c')] }),
  ]);

  it('на старте линии нет: соединять нечего', () => {
    expect(planProgressSegments(layout, false)).toEqual([]);
  });

  it('соединяет только пройденные точки', () => {
    const halfDone = planPathLayout([
      block({
        themeId: 't1',
        positions: [card('a'), card('b'), card('c')],
        completedPositionIds: ['a', 'b'],
      }),
    ]);
    const segments = planProgressSegments(halfDone, false);

    expect(segments).toHaveLength(1);
    expect(segments[0]?.from.y).toBe(halfDone.sections[0]?.nodes[0]?.y);
    expect(segments[0]?.to.y).toBe(halfDone.sections[0]?.nodes[1]?.y);
  });

  it('в закрытом дне ведёт линию до финиша', () => {
    const closed = planPathLayout([
      block({
        themeId: 't1',
        positions: [card('a'), card('b'), card('c')],
        completedPositionIds: ['a', 'b', 'c'],
      }),
    ]);
    const segments = planProgressSegments(closed, true);

    expect(segments).toHaveLength(3);
    expect(segments.at(-1)?.to).toEqual(closed.finish);
  });
});

describe('Геометрия маршрута', () => {
  it('у каждой категории один бугор: точки поднимаются к середине и возвращаются', () => {
    
    expect(planCategoryOffset(0, 1, 1)).toBeCloseTo(PLAN_PATH_OFFSET, 10);
    
    expect(planCategoryOffset(1, 3, 1)).toBeCloseTo(PLAN_PATH_OFFSET, 10);
    expect(planCategoryOffset(0, 3, 1)).toBeGreaterThan(0);
    expect(planCategoryOffset(0, 3, 1)).toBeLessThan(planCategoryOffset(1, 3, 1));
    expect(planCategoryOffset(2, 3, 1)).toBeLessThan(planCategoryOffset(1, 3, 1));
    
    expect(planCategoryOffset(1, 3, -1)).toBeCloseTo(-PLAN_PATH_OFFSET, 10);
    expect(planCategoryOffset(0, 3, -1)).toBeLessThan(0);
    
    for (let index = 0; index <= 24; index += 1) {
      const count = index + 1;
      for (let local = 0; local < count; local += 1) {
        expect(Math.abs(planCategoryOffset(local, count, 1))).toBeLessThanOrEqual(PLAN_PATH_OFFSET);
      }
    }
  });

  it('соседние категории смотрят в разные стороны', () => {
    const layout = planPathLayout([
      block({ themeId: 't1', positions: [card('a'), card('b')] }),
      block({ themeId: 't2', positions: [card('c'), card('d')] }),
    ]);

    expect(layout.sections[0]?.nodes.every((node) => node.x > 50)).toBe(true);
    expect(layout.sections[1]?.nodes.every((node) => node.x < 50)).toBe(true);
  });

  it('точки идут сверху вниз: вывеска, задачи, следующая вывеска', () => {
    const layout = planPathLayout([
      block({ themeId: 't1', positions: [card('a'), card('b')] }),
      block({ themeId: 't2', positions: [card('c')] }),
    ]);
    const firstSign = layout.points[0];
    const firstTask = layout.points[1];
    const secondTask = layout.points[2];

    expect(firstSign).toEqual({ x: 50, y: PLAN_PATH_TOP });
    expect(firstTask?.y).toBe(PLAN_PATH_TOP + PLAN_PATH_CATEGORY_GAP);
    expect(secondTask?.y).toBe((firstTask?.y ?? 0) + PLAN_PATH_STEP);
    expect(layout.nodePointIndices).toHaveLength(3);
  });

  it('точки бугра идут плавно, без прыжков через всю карту', () => {
    const hump = planPathLayout([
      block({ themeId: 'hump', positions: [card('a'), card('b'), card('c'), card('d')] }),
    ]);
    const xs = hump.sections[0]?.nodes.map((node) => node.x) ?? [];

    expect(xs[0]).toBeGreaterThan(50);
    expect(xs[0]).toBeLessThan(xs[1] ?? 0);
    expect(xs[1]).toBeCloseTo(xs[2] ?? 0, 10);
    expect(xs[3] ?? 0).toBeLessThan(xs[2] ?? 0);
    for (let index = 1; index < xs.length; index += 1) {
      expect(Math.abs((xs[index] ?? 0) - (xs[index - 1] ?? 0))).toBeLessThanOrEqual(
        PLAN_PATH_OFFSET * 0.6,
      );
    }
    expect(hump.finish.x).toBe(50);
  });
});
