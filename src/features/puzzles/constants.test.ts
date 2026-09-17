import { describe, expect, it } from 'vitest';
import { PUZZLE_ANGLES, formatRatingDelta } from './constants';


describe('Константы блока пазлов', () => {
  it('порядок углов: mix первым (акцентная кнопка), endgame вторым', () => {
    
    expect(PUZZLE_ANGLES).toEqual(['mix', 'endgame']);
  });

  it('рост рейтинга показывается со знаком плюс', () => {
    expect(formatRatingDelta(12)).toBe('+12');
  });

  it('падение рейтинга показывается типографским минусом', () => {
    
    expect(formatRatingDelta(-8)).toBe('\u22128');
  });

  it('нулевой и отсутствующий шаг показываются нулём, а не «-0»', () => {
    expect(formatRatingDelta(0)).toBe('0');
    expect(formatRatingDelta(null)).toBe('0');
    expect(formatRatingDelta(undefined)).toBe('0');
  });
});
