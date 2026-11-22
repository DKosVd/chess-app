import { describe, expect, it } from 'vitest';
import type { DailyPlanBlock } from '@/api/daily-plan';
import type { Position } from '@/api/session';
import {
  PLAN_PATH_CATEGORY_GAP,
  PLAN_PATH_OFFSET,
  PLAN_PATH_SECTION_GAP,
  PLAN_PATH_STEP,
  PLAN_PATH_TOP,
  planPathLayout,
  planPathNodes,
  planPathOffset,
  planWavePath,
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

  it('пустая категория остаётся вывеской без узлов', () => {
    const layout = planPathLayout([
      block({ themeId: 'empty', topic: 'Без задач', positions: [] }),
      block({ themeId: 't2', topic: 'Тактика', positions: [card('a')] }),
    ]);

    expect(layout.sections[0]?.nodes).toEqual([]);
    expect(layout.sections[1]?.nodes).toHaveLength(1);
    expect(layout.sections[1]?.signY).toBeLessThan(layout.sections[0]?.signY ?? 0);
  });

  it('финиш стоит выше последней категории', () => {
    const layout = planPathLayout([block({ themeId: 't1', positions: [card('a')] })]);
    expect(layout.finish.y).toBeLessThan(layout.sections[0]?.nodes[0]?.y ?? 0);
    expect(layout.finish.y).toBeGreaterThan(0);
    expect(layout.height).toBeGreaterThan(layout.finish.y);
  });
});

describe('Геометрия маршрута', () => {
  it('узлы идут по двум полным синусоидам: вправо, центр, влево, центр', () => {
    expect(planPathOffset(0)).toBe(0);
    expect(planPathOffset(0.125)).toBeCloseTo(PLAN_PATH_OFFSET, 10);
    expect(planPathOffset(0.25)).toBeCloseTo(0, 10);
    expect(planPathOffset(0.375)).toBeCloseTo(-PLAN_PATH_OFFSET, 10);
    expect(planPathOffset(0.625)).toBeCloseTo(PLAN_PATH_OFFSET, 10);
    expect(planPathOffset(0.875)).toBeCloseTo(-PLAN_PATH_OFFSET, 10);
    expect(planPathOffset(1)).toBeCloseTo(0, 10);
    
    expect(planPathOffset(0.05)).toBeGreaterThan(0);
    expect(planPathOffset(0.05)).toBeLessThan(planPathOffset(0.125));
    expect(planPathOffset(0.2)).toBeGreaterThan(0);
    expect(planPathOffset(0.2)).toBeLessThan(planPathOffset(0.125));
    expect(planPathOffset(0.3)).toBeLessThan(0);
    expect(planPathOffset(0.3)).toBeGreaterThan(planPathOffset(0.375));
    expect(planPathOffset(0.45)).toBeLessThan(0);
    expect(planPathOffset(0.45)).toBeGreaterThan(planPathOffset(0.375));
    expect(planPathOffset(0.55)).toBeGreaterThan(0);
    expect(planPathOffset(0.55)).toBeLessThan(planPathOffset(0.625));
    expect(planPathOffset(0.7)).toBeGreaterThan(0);
    expect(planPathOffset(0.7)).toBeLessThan(planPathOffset(0.625));
    expect(planPathOffset(0.8)).toBeLessThan(0);
    expect(planPathOffset(0.8)).toBeGreaterThan(planPathOffset(0.875));
    expect(planPathOffset(0.95)).toBeLessThan(0);
    expect(planPathOffset(0.95)).toBeGreaterThan(planPathOffset(0.875));
    
    for (let progress = 0; progress <= 1; progress += 0.05) {
      expect(Math.abs(planPathOffset(progress))).toBeLessThanOrEqual(PLAN_PATH_OFFSET);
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

  it('даже две задачи показывают обе половины волны, финиш — в центре', () => {
    const wave = planPathLayout([block({ themeId: 'wave', positions: [card('a'), card('b')] })]);
    const [first, second] = wave.sections[0]?.nodes ?? [];

    expect(first?.x).toBeLessThan(50);
    expect(second?.x).toBeGreaterThan(50);
    expect(wave.finish.x).toBe(50);
  });

  it('линия — непрерывная волна от старта до финиша, а не ломаная по узлам', () => {
    expect(planWavePath(400, 400)).toBe('');

    const path = planWavePath(400, 80);
    const xs = [...path.matchAll(/[ML] ([\d.]+) /g)].map((match) => Number(match[1]));

    expect(path).toMatch(/^M 50\.00 400\.00/);
    expect(path).toMatch(/80\.00$/);
    expect(Math.min(...xs)).toBeLessThan(50);
    expect(Math.max(...xs)).toBeGreaterThan(50);
  });

  it('на разделителе категории линия обрывается и начинается снова', () => {
    const path = planWavePath(400, 80, 400, 80, [240]);
    const ys = [...path.matchAll(/[ML] [\d.]+ ([\d.]+)/g)].map((match) => Number(match[1]));

    expect(path.split('M')).toHaveLength(3);
    expect(ys.some((y) => y > 222 && y < 258)).toBe(false);
    expect(path).toMatch(/^M 50\.00 400\.00/);
    expect(path).toMatch(/80\.00$/);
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
