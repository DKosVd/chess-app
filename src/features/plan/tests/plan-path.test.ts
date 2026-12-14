import { describe, expect, it } from 'vitest';
import type { DailyPlanBlock } from '@/api/daily-plan';
import type { Position } from '@/api/session';
import {
  PLAN_PATH_NODE_HALF,
  PLAN_PATH_SECTION_GAP,
  PLAN_PATH_SIGN_GAP,
  PLAN_PATH_SLOT_X,
  PLAN_PATH_SLOPE,
  PLAN_PATH_TOP,
  planPathLayout,
  planPathNodes,
  planPathSlot,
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


const ten = (themeId = 't1', topic = 'Тактика'): DailyPlanBlock =>
  block({
    themeId,
    topic,
    positions: Array.from({ length: 10 }, (_, index) => card(`${themeId}-${index}`)),
  });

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

  it('текущая — первая незакрытая, закрытые остаются пройденными', () => {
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

describe('Сетка маршрута', () => {
  it('четыре плитки в ряд, каждой следующей — ниже на шаг наклона', () => {
    expect(planPathSlot(0)).toEqual({ x: PLAN_PATH_SLOT_X[0], y: 0 });
    expect(planPathSlot(3)).toEqual({ x: PLAN_PATH_SLOT_X[3], y: 3 * PLAN_PATH_SLOPE });
  });

  it('новый ряд начинается снова слева и ниже предыдущего', () => {
    const fourth = planPathSlot(3);
    const fifth = planPathSlot(4);

    expect(fifth.x).toBe(PLAN_PATH_SLOT_X[0]);
    expect(fifth.y).toBeGreaterThan(fourth.y);
  });

  it('плитки не наезжают друг на друга между рядами', () => {
    const lastOfRow = planPathSlot(3);
    const firstOfNext = planPathSlot(4);

    
    
    expect(firstOfNext.y - lastOfRow.y).toBeGreaterThanOrEqual(PLAN_PATH_SLOPE * 2);
  });
});

describe('Категории на карте', () => {
  it('каждая категория — вывеска, свои задачи и флажок в конце участка', () => {
    const layout = planPathLayout([
      block({ themeId: 't1', topic: 'Тактика', positions: [card('a'), card('b')] }),
      block({ themeId: 't2', topic: 'Эндшпиль', positions: [card('c')] }),
    ]);

    expect(layout.sections.map((section) => section.block.topic)).toEqual(['Тактика', 'Эндшпиль']);
    expect(layout.sections[0]?.signY).toBe(PLAN_PATH_TOP);
    expect(layout.sections[0]?.nodes.map((node) => node.position.id)).toEqual(['a', 'b']);
    expect(layout.sections[0]?.nodes[0]?.y).toBe(PLAN_PATH_TOP + PLAN_PATH_SIGN_GAP);
    expect(layout.sections[0]?.flag).not.toBeNull();
    expect(layout.sections[1]?.flag).not.toBeNull();
  });

  it('флажок стоит в следующей свободной ячейке ряда', () => {
    const layout = planPathLayout([block({ positions: [card('a'), card('b')] })]);
    const flag = layout.sections[0]?.flag;
    const third = planPathSlot(2);

    expect(flag?.x).toBe(third.x);
    expect(flag?.y).toBe(PLAN_PATH_TOP + PLAN_PATH_SIGN_GAP + third.y);
  });

  it('участки идут змейкой: нечётный — справа налево', () => {
    
    const layout = planPathLayout([ten('t1', 'Тактика'), ten('t2', 'Эндшпиль')]);
    const first = layout.sections[0]?.nodes ?? [];
    const second = layout.sections[1]?.nodes ?? [];

    
    
    expect(first[0]?.x).toBe(PLAN_PATH_SLOT_X[0]);
    expect(first[1]?.x).toBe(PLAN_PATH_SLOT_X[1]);
    expect(second[0]?.x).toBe(PLAN_PATH_SLOT_X[PLAN_PATH_SLOT_X.length - 1]);
    expect(second[1]?.x).toBe(PLAN_PATH_SLOT_X[PLAN_PATH_SLOT_X.length - 2]);
  });

  it('следующая категория не наезжает на последнюю плитку предыдущей', () => {
    const layout = planPathLayout([ten(), ten('t2', 'Эндшпиль')]);
    const lastNode = layout.sections[0]?.nodes.at(-1);
    const flag = layout.sections[0]?.flag;
    const nextSign = layout.sections[1]?.signY ?? 0;

    
    
    expect(nextSign - (flag?.y ?? 0)).toBeGreaterThanOrEqual(
      PLAN_PATH_NODE_HALF + PLAN_PATH_SECTION_GAP,
    );
    expect(nextSign - (lastNode?.y ?? 0)).toBeGreaterThan(50);
  });

  it('пустая категория остаётся вывеской без узлов и без флажка', () => {
    const layout = planPathLayout([
      block({ themeId: 'empty', topic: 'Без задач', positions: [] }),
      block({ themeId: 't2', topic: 'Тактика', positions: [card('a')] }),
    ]);

    expect(layout.sections[0]?.nodes).toEqual([]);
    expect(layout.sections[0]?.flag).toBeNull();
    expect(layout.sections[1]?.nodes).toHaveLength(1);
    expect(layout.sections[1]?.signY).toBeGreaterThan(layout.sections[0]?.signY ?? 0);
  });

  it('финиш — последний флажок дня, карта выше него', () => {
    const layout = planPathLayout([block({ themeId: 't1', positions: [card('a')] })]);

    expect(layout.finish).toEqual(layout.sections[0]?.flag);
    expect(layout.height).toBeGreaterThan(layout.finish.y);
  });

  it('точки идут сверху вниз: вывеска, задачи, следующая вывеска', () => {
    const layout = planPathLayout([ten(), ten('t2', 'Эндшпиль')]);
    const [firstSign, firstTask, secondTask] = layout.points;

    expect(firstSign).toEqual({ x: 50, y: PLAN_PATH_TOP });
    expect(firstTask?.y).toBe(PLAN_PATH_TOP + PLAN_PATH_SIGN_GAP);
    expect(secondTask?.y).toBeGreaterThan(firstTask?.y ?? 0);
    expect(layout.nodePointIndices).toHaveLength(20);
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

  it('в закрытом дне ведёт линию до флажка', () => {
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
