import { describe, expect, it } from 'vitest';
import type { EvalCategoryId } from '@/features/drills/constants';
import { evalCategoryOf, evalScore } from '@/features/drills/utils/eval';




const CATEGORY_BOUNDARIES: ReadonlyArray<[number, EvalCategoryId]> = [
  [Number.NEGATIVE_INFINITY, 'losing'],
  [-201, 'losing'],
  [-200, 'bigOpp'],
  [-91, 'bigOpp'],
  [-90, 'slightOpp'],
  [-36, 'slightOpp'],
  [-35, 'equal'],
  [0, 'equal'],
  [35, 'equal'],
  [36, 'slight'],
  [90, 'slight'],
  [91, 'bigEdge'],
  [200, 'bigEdge'],
  [201, 'winning'],
  [Number.POSITIVE_INFINITY, 'winning'],
];

describe('EVAL: категория оценки', () => {
  it.each(CATEGORY_BOUNDARIES)('оценка %i cp — категория %s', (centipawns, expected) => {
    
    
    const category = evalCategoryOf(centipawns);

    
    expect(category.id).toBe(expected);
  });

  it('не падает на нечисловой оценке: отдаёт первую категорию шкалы', () => {
    
    
    expect(evalCategoryOf(Number.NaN).id).toBe('losing');
  });
});

describe('EVAL: балл за ответ', () => {
  it('даёт полный балл за попадание, половинный — за соседнюю категорию, 0.1 — через одну', () => {
    
    
    expect(evalScore('equal', 'equal')).toBe(1);
    expect(evalScore('slight', 'equal')).toBe(0.5);
    expect(evalScore('bigOpp', 'equal')).toBe(0.1);
    expect(evalScore('losing', 'equal')).toBe(0);
  });

  it('считает расстояние симметрично', () => {
    
    expect(evalScore('winning', 'bigEdge')).toBe(evalScore('bigEdge', 'winning'));
    expect(evalScore('losing', 'winning')).toBe(0);
  });
});
