import { describe, expect, it } from 'vitest';
import { MATE_SCORE_CP, formatEvaluation } from './format-eval';



describe('Формат оценки: пешки', () => {
  it.each([
    [0, '0.00'],
    [25, '+0.25'],
    [120, '+1.20'],
    [-120, '-1.20'],
    [MATE_SCORE_CP - 1, '+99.99'],
    [-MATE_SCORE_CP + 1, '-99.99'],
  ])('%i сантипешек — «%s»', (centipawns, expected) => {
    
    expect(formatEvaluation(centipawns)).toBe(expected);
  });
});

describe('Формат оценки: мат', () => {
  it('мат показываем знаком с решёткой, а не числом', () => {
    
    expect(formatEvaluation(MATE_SCORE_CP)).toBe('+#');
    expect(formatEvaluation(-MATE_SCORE_CP)).toBe('-#');
    expect(formatEvaluation(MATE_SCORE_CP * 2)).toBe('+#');
  });
});
