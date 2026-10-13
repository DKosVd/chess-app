import { describe, expect, it } from 'vitest';
import type { EvalCategoryId } from '@/features/drills/constants';
import {
  clampEvalPa,
  evalCategoryOf,
  evalCategoryOfWhitePa,
  evalScore,
  formatEvalPa,
  parseEvalInput,
  whitePaToMoverCp,
} from '@/features/drills/utils/eval';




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

describe('EVAL: ввод оценки глазами белых', () => {
  it('переворачивает кадр белых в кадр стороны хода', () => {
    
    expect(whitePaToMoverCp(1.5, 'w')).toBe(150);
    expect(whitePaToMoverCp(1.5, 'b')).toBe(-150);
    expect(whitePaToMoverCp(-0.35, 'b')).toBe(35);
  });

  it('подбирает категорию по числу, введённому глазами белых', () => {
    
    
    expect(evalCategoryOfWhitePa(2.5, 'b').id).toBe('losing');
    expect(evalCategoryOfWhitePa(0.5, 'w').id).toBe('slight');
    expect(evalCategoryOfWhitePa(0, 'b').id).toBe('equal');
  });

  it('разбирает ввод в разных записях и не принимает не-числа', () => {
    
    expect(parseEvalInput('+1.5')).toBe(1.5);
    expect(parseEvalInput('1,5')).toBe(1.5);
    expect(parseEvalInput('−2')).toBe(-2);
    expect(parseEvalInput(' 0 ')).toBe(0);
    expect(parseEvalInput('')).toBeNull();
    expect(parseEvalInput('abc')).toBeNull();
    expect(parseEvalInput('1.234')).toBeNull();
    expect(parseEvalInput('--2')).toBeNull();
  });

  it('ограничивает ввод пределом ±99 пешек', () => {
    
    expect(parseEvalInput('150')).toBe(99);
    expect(parseEvalInput('-150')).toBe(-99);
    expect(clampEvalPa(-200)).toBe(-99);
  });

  it('показывает число в пешках в едином формате', () => {
    
    expect(formatEvalPa(1.2)).toBe('+1.20');
    expect(formatEvalPa(-0.5)).toBe('-0.50');
    expect(formatEvalPa(0)).toBe('0.00');
  });
});
