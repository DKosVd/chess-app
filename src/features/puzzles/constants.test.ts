import { describe, expect, it } from 'vitest';
import { PUZZLE_ANGLES, formatRatingDelta, parsePuzzleAngle, puzzleRunHref } from './constants';


describe('Константы блока пазлов', () => {
  it('порядок углов: mix первым (акцентная кнопка), endgame вторым', () => {
    
    expect(PUZZLE_ANGLES).toEqual(['mix', 'endgame']);
  });

  it('угол из пути читается в любом регистре', () => {
    expect(parsePuzzleAngle('endgame')).toBe('endgame');
    expect(parsePuzzleAngle('ENDGAME')).toBe('endgame');
  });

  it('чужой угол и пустой параметр — не угол (страница возьмёт угол по умолчанию)', () => {
    expect(parsePuzzleAngle('blitz')).toBeNull();
    expect(parsePuzzleAngle('')).toBeNull();
    expect(parsePuzzleAngle(undefined)).toBeNull();
  });

  it('ссылка прогона подставляет угол в путь', () => {
    expect(puzzleRunHref('mix')).toBe('/puzzles/mix');
    expect(puzzleRunHref('endgame')).toBe('/puzzles/endgame');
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
