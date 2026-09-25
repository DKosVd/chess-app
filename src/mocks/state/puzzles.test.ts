import { afterEach, describe, expect, it } from 'vitest';
import {
  PUZZLE_SEED_GAMES,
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
    expect(puzzleProfile(USER).puzzles.games).toBe(PUZZLE_SEED_GAMES + 1);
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
    
    expect(puzzleProfile(USER).puzzles.games).toBe(PUZZLE_SEED_GAMES + 1);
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
    expect(puzzleProfile(USER).puzzles.games).toBe(PUZZLE_SEED_GAMES);
  });

  it('сдача опускает рейтинг пазлов', () => {
    
    const result = completePuzzle(USER, MIX_FIRST, false);

    
    expect(result).toMatchObject({ applied: true, ratingDelta: -12 });
    expect(puzzleRating(USER)).toBe(PUZZLE_START_RATING - 12);
  });

  it('рейтинг по мотивам: попытка двигает строку того тега, что зачла', () => {
    
    const before = puzzleProfile(USER).puzzles.tags.find((row) => row.tag === 'mateIn1');
    if (!before) throw new Error('В сиде нет строки mateIn1');

    
    const result = completePuzzle(USER, MIX_FIRST, true);
    const after = puzzleProfile(USER).puzzles.tags.find((row) => row.tag === 'mateIn1');

    
    expect(result).toMatchObject({
      ratingKind: 'theme',
      ratingTag: 'mateIn1',
      tagRatingDelta: 12,
    });
    expect(result?.tagRating).toBe(after?.rating);
    expect(after?.rating).toBe(before.rating + 12);
    expect(after?.games).toBe(before.games + 1);
  });

  it('строки разбивки включают историю сида: у каждой есть рейтинг и партии', () => {
    
    const { tags } = puzzleProfile(USER).puzzles;

    
    const fork = tags.find((row) => row.tag === 'fork');
    expect(fork).toMatchObject({ kind: 'theme', rating: 1405, games: 5 });
    expect(tags.every((row) => row.rating > 0 && row.games > 0)).toBe(true);
  });

  it('рейтинг пути в next — рейтинг категории, а не сложность задачи', () => {
    
    const byTheme = nextPuzzle(USER, 'mix', { theme: 'mateIn1' });
    const endgame = nextPuzzle(USER, 'endgame');

    
    expect(byTheme?.puzzleRating).toBe(1470);
    expect(byTheme?.ratingTag).toBe('mateIn1');
    expect(endgame?.puzzleRating).toBe(2311);
  });

  it('витрина каталога отдаёт рейтинг на токене, где есть партии', () => {
    
    const { themes } = puzzleCatalog();

    
    const fork = themes.find((entry) => entry.key === 'fork');
    expect(fork?.rating).toBe(1405);
    expect(fork?.games).toBe(5);
    expect(themes.find((entry) => entry.key === 'zugzwang')?.rating).toBeUndefined();
  });

  it('сдача опускает мотив, но не общий счётчик партий', () => {
    
    const before = puzzleProfile(USER).puzzles.tags.find((row) => row.tag === 'mateIn1');
    if (!before) throw new Error('В сиде нет строки mateIn1');

    
    completePuzzle(USER, MIX_FIRST, false);

    
    const { puzzles } = puzzleProfile(USER);
    expect(puzzles.games).toBe(PUZZLE_SEED_GAMES + 1);
    expect(puzzles.tags.find((row) => row.tag === 'mateIn1')?.rating).toBe(before.rating - 12);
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
