import { afterEach, describe, expect, it } from 'vitest';
import {
  PUZZLE_START_RATING,
  completePuzzle,
  nextPuzzle,
  puzzleProfile,
  puzzleRating,
  resetPuzzleState,
} from './puzzles';



const USER = 'user-puzzles-test';
const MIX_FIRST = 'ciPYw';
const ENDGAME_ONLY = 'Zx9Kp';

afterEach(() => resetPuzzleState());

describe('Состояние пазлов (мок-сервер)', () => {
  it('без complete тот же угол отдаёт тот же пазл (sticky)', () => {
    
    const first = nextPuzzle(USER, 'mix');
    const second = nextPuzzle(USER, 'mix');

    
    expect(first?.puzzleId).toBe(MIX_FIRST);
    expect(second?.puzzleId).toBe(first?.puzzleId);
  });

  it('mix видит эндшпильные пазлы, endgame — только их', () => {
    
    completePuzzle(USER, ENDGAME_ONLY, true);

    
    expect(nextPuzzle(USER, 'endgame')).toBeNull();
    expect(nextPuzzle(USER, 'mix')?.puzzleId).toBe(MIX_FIRST);
    expect(puzzleProfile(USER).puzzleGames).toBe(1);
    expect(puzzleRating(USER)).toBe(PUZZLE_START_RATING + 12);
  });

  it('закрытый пазл не отдаётся снова, а повторный complete идемпотентен', () => {
    
    completePuzzle(USER, MIX_FIRST, true);
    const ratingAfterFirst = puzzleRating(USER);

    
    const again = completePuzzle(USER, MIX_FIRST, false);

    
    expect(again).toMatchObject({
      applied: false,
      win: false,
      puzzleId: MIX_FIRST,
      ratingDelta: null,
      puzzleRating: ratingAfterFirst,
    });
    expect(puzzleProfile(USER).puzzleGames).toBe(1);
    expect(nextPuzzle(USER, 'mix')?.puzzleId).not.toBe(MIX_FIRST);
  });

  it('сдача опускает рейтинг пазлов', () => {
    
    const result = completePuzzle(USER, MIX_FIRST, false);

    
    expect(result).toMatchObject({ applied: true, ratingDelta: -12 });
    expect(puzzleRating(USER)).toBe(PUZZLE_START_RATING - 12);
  });

  it('исчерпанный пул угла отдаёт null (сервер отвечает 404)', () => {
    
    completePuzzle(USER, ENDGAME_ONLY, true);

    
    expect(nextPuzzle(USER, 'endgame')).toBeNull();
  });

  it('неизвестный пазл не двигает рейтинг (404)', () => {
    
    const result = completePuzzle(USER, 'unknown-puzzle', true);

    
    expect(result).toBeNull();
    expect(puzzleRating(USER)).toBe(PUZZLE_START_RATING);
    expect(puzzleProfile(USER).puzzleGames).toBe(0);
  });
});
