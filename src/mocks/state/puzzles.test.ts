import { afterEach, describe, expect, it } from 'vitest';
import {
  PUZZLE_START_RATING,
  completePuzzle,
  nextPuzzle,
  puzzleCatalog,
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
    expect(puzzleProfile(USER).puzzles.games).toBe(1);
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
    expect(puzzleProfile(USER).puzzles.games).toBe(1);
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
    expect(puzzleProfile(USER).puzzles.games).toBe(0);
  });

  it('сдача опускает рейтинг пазлов', () => {
    
    const result = completePuzzle(USER, MIX_FIRST, false);

    
    expect(result).toMatchObject({ applied: true, ratingDelta: -12 });
    expect(puzzleRating(USER)).toBe(PUZZLE_START_RATING - 12);
  });

  it('рейтинг по мотивам: строка темы и строка дебюта на сыгранный пазл', () => {
    
    completePuzzle(USER, MIX_FIRST, true);

    
    const { puzzles } = puzzleProfile(USER);

    
    expect(puzzles.tags.map((row) => [row.kind, row.tag, row.rating, row.games])).toEqual([
      ['opening', 'Italian_Game', PUZZLE_START_RATING + 12, 1],
      ['theme', 'mateIn1', PUZZLE_START_RATING + 12, 1],
    ]);
    expect(puzzles.rating).toBe(PUZZLE_START_RATING + 12);
  });

  it('сдача опускает мотив, но не общий счётчик партий', () => {
    
    completePuzzle(USER, MIX_FIRST, false);

    
    const { puzzles } = puzzleProfile(USER);
    expect(puzzles.games).toBe(1);
    expect(puzzles.tags[0]?.rating).toBe(PUZZLE_START_RATING - 12);
  });

  it('фильтр темы собирает свой пул и свой sticky-курсор', () => {
    
    const byTheme = nextPuzzle(USER, 'mix', { theme: 'mateIn1' });
    const again = nextPuzzle(USER, 'mix', { theme: 'mateIn1' });

    
    expect(byTheme?.puzzleId).toBe(MIX_FIRST);
    expect(byTheme?.angle).toBe('t:mateIn1');
    expect(byTheme?.theme).toBe('mateIn1');
    expect(again?.puzzleId).toBe(MIX_FIRST);
    expect(nextPuzzle(USER, 'mix')?.angle).toBe('mix');
  });

  it('фильтр дебюта сужает пул, а чужой фильтр отдаёт null (404)', () => {
    
    const byOpening = nextPuzzle(USER, 'mix', { opening: 'Italian_Game' });

    
    expect(byOpening?.puzzleId).toBe(MIX_FIRST);
    expect(byOpening?.angle).toBe('o:Italian_Game');
    expect(byOpening?.opening).toBe('Italian_Game');
    expect(nextPuzzle(USER, 'mix', { theme: 'fork' })).toBeNull();
  });

  it('витрина каталога: токены с числом задач, `q` фильтрует подстрокой', () => {
    
    const all = puzzleCatalog();
    const searched = puzzleCatalog('sicil');

    
    expect(all.themes.length).toBeGreaterThan(10);
    expect(all.themes[0]?.count).toBeGreaterThan(all.themes[1]?.count ?? 0);
    expect(searched.openings.map((entry) => entry.key)).toEqual(['Sicilian_Defense']);
    expect(searched.themes).toEqual([]);
  });
});
