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
  planPathLayout,
  planPathNodes,
  planPathOffset,
  planWavePeaks,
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
    expect(layout.sections[0]?.signY).toBe(layout.height - PLAN_PATH_TOP);
    expect(layout.sections[0]?.nodes.map((node) => node.position.id)).toEqual(['a', 'b']);
    expect(layout.sections[0]?.nodes[0]?.y).toBe(
      layout.height - (PLAN_PATH_TOP + PLAN_PATH_CATEGORY_GAP),
    );
    expect(layout.sections[1]?.signY).toBe(
      layout.height -
        (PLAN_PATH_TOP + PLAN_PATH_CATEGORY_GAP + PLAN_PATH_STEP + PLAN_PATH_SECTION_GAP),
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
    expect(layout.sections[1]?.signY).toBeLessThan(layout.sections[0]?.signY ?? 0);
  });

  it('финиш стоит рядом с последней задачей, а не за отступом секции', () => {
    const layout = planPathLayout([block({ themeId: 't1', positions: [card('a')] })]);
    const lastNodeY = layout.sections[0]?.nodes[0]?.y ?? 0;

    expect(lastNodeY - layout.finish.y).toBe(PLAN_PATH_FINISH_GAP);
    expect(layout.finish.y).toBeGreaterThan(0);
    expect(layout.height).toBeGreaterThan(layout.finish.y);
  });
});

describe('Геометрия маршрута', () => {
  it('узлы идут по синусоиде маленькими шагами, а не через всю карту', () => {
    expect(planPathOffset(0)).toBe(0);
    expect(planPathOffset(3)).toBeCloseTo(PLAN_PATH_OFFSET, 10);
    expect(planPathOffset(6)).toBeCloseTo(0, 10);
    expect(planPathOffset(9)).toBeCloseTo(-PLAN_PATH_OFFSET, 10);
    expect(planPathOffset(12)).toBeCloseTo(0, 10);
    
    expect(planPathOffset(1)).toBeGreaterThan(0);
    expect(planPathOffset(1)).toBeLessThan(planPathOffset(2));
    expect(planPathOffset(2)).toBeLessThan(planPathOffset(3));
    expect(planPathOffset(4)).toBeLessThan(planPathOffset(3));
    expect(planPathOffset(5)).toBeLessThan(planPathOffset(4));
    expect(planPathOffset(7)).toBeLessThan(0);
    expect(planPathOffset(7)).toBeGreaterThan(planPathOffset(8));
    expect(planPathOffset(8)).toBeGreaterThan(planPathOffset(9));
    
    for (let index = 0; index <= 24; index += 1) {
      expect(Math.abs(planPathOffset(index))).toBeLessThanOrEqual(PLAN_PATH_OFFSET);
    }
  });

  it('точки идут снизу вверх: вывеска, задачи, следующая вывеска', () => {
    const layout = planPathLayout([
      block({ themeId: 't1', positions: [card('a'), card('b')] }),
      block({ themeId: 't2', positions: [card('c')] }),
    ]);
    const firstSign = layout.points[0];
    const firstTask = layout.points[1];
    const secondTask = layout.points[2];

    expect(firstSign).toEqual({ x: 50, y: layout.height - PLAN_PATH_TOP });
    expect(firstTask?.y).toBe(layout.height - (PLAN_PATH_TOP + PLAN_PATH_CATEGORY_GAP));
    expect(secondTask?.y).toBe((firstTask?.y ?? 0) - PLAN_PATH_STEP);
    expect(layout.nodePointIndices).toHaveLength(3);
  });

  it('соседние точки идут по волне без прыжков, финиш — в центре', () => {
    const wave = planPathLayout([
      block({ themeId: 'wave', positions: [card('a'), card('b'), card('c'), card('d')] }),
    ]);
    const xs = wave.sections[0]?.nodes.map((node) => node.x) ?? [];

    expect(xs[0]).toBe(50);
    for (let index = 1; index < xs.length; index += 1) {
      expect(xs[index] ?? 0).toBeGreaterThan(xs[index - 1] ?? 0);
      expect((xs[index] ?? 0) - (xs[index - 1] ?? 0)).toBeLessThanOrEqual(PLAN_PATH_OFFSET * 0.6);
    }
    expect(wave.finish.x).toBe(50);
  });

  it('фигуры стоят на четырёх экстремумах: два справа, два слева', () => {
    expect(planWavePeaks(400, 400)).toEqual([]);

    const peaks = planWavePeaks(400, 80);
    expect(peaks).toHaveLength(4);
    expect(peaks.map((peak) => peak.side)).toEqual(['right', 'left', 'right', 'left']);
    expect(peaks[0]?.x).toBeCloseTo(50 + PLAN_PATH_OFFSET, 10);
    expect(peaks[1]?.x).toBeCloseTo(50 - PLAN_PATH_OFFSET, 10);
    expect(peaks[0]?.y).toBeCloseTo(400 - 0.125 * 320, 10);
  });
});
