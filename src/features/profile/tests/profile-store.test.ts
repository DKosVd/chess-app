import { beforeEach, describe, expect, it, vi } from 'vitest';
import { profileApi, type ProfileResponse } from '@/api/profile';
import { useProfileStore } from '@/features/profile/hooks/profile-store';




function profileWith(over: Partial<ProfileResponse> = {}): ProfileResponse {
  return {
    tier: 'LITE',
    trainingRating: 1500,
    ratingDeviation: 350,
    ratingVolatility: 0.06,
    ratedPositionsCount: 12,
    ratingGroupId: null,
    groupCode: 'B',
    boardSettings: { boardTheme: 1, pieceSet: 1, flipBoard: false, showCoordinates: true },
    categories: [],
    themes: [],
    trackedThemeIds: [],
    drills: [{ kind: 'INTUITION', attempted: 4, correct: 3, percentCorrect: 75 }],
    puzzles: { rating: 1500, ratingDeviation: 350, games: 0, tags: [] },
    ...over,
  } as ProfileResponse;
}

describe('Профиль: снимок сессии', () => {
  beforeEach(() => {
    useProfileStore.setState({ profile: null, status: 'loading' });
  });

  it('снимок приходит целиком и стирается при выходе', () => {
    
    useProfileStore.getState().setProfile(profileWith());

    
    expect(useProfileStore.getState().profile).toMatchObject({
      tier: 'LITE',
      trainingRating: 1500,
    });

    
    useProfileStore.getState().clear();

    
    expect(useProfileStore.getState().profile).toBeNull();
  });

  it('без профиля мутации ничего не создают', () => {
    
    const empty = useProfileStore.getState();

    
    useProfileStore.getState().setTier('PRO');
    useProfileStore.getState().patchBoardSettings({
      boardTheme: 2,
      pieceSet: 1,
      flipBoard: true,
      showCoordinates: false,
    });
    useProfileStore.getState().patchDrillStats('QUIET', {
      attempted: 3,
      correct: 2,
      percentCorrect: 67,
    });
    useProfileStore.getState().patchPuzzleRating(1520);
    useProfileStore.getState().patchPuzzleTagRating('theme', 'mateIn1', 1482);
    useProfileStore.getState().patchTrackedThemes(['aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1']);
    useProfileStore.getState().patchPuzzleMixStrategy('ROUND_ROBIN');

    
    expect(useProfileStore.getState().profile).toBeNull();
    
    expect(useProfileStore.getState().setTier).toBe(empty.setTier);
  });

  it('тир и настройки доски зеркалят ответ сервера', () => {
    
    useProfileStore.getState().setProfile(profileWith());

    
    useProfileStore.getState().setTier('PRO');
    useProfileStore.getState().patchBoardSettings({
      boardTheme: 3,
      pieceSet: 2,
      flipBoard: true,
      showCoordinates: false,
    });

    
    expect(useProfileStore.getState().profile).toMatchObject({
      tier: 'PRO',
      trainingRating: 1500,
      boardSettings: { boardTheme: 3, pieceSet: 2, flipBoard: true, showCoordinates: false },
    });
  });

  it('выбор стратегии микса правит только своё поле', () => {
    
    useProfileStore.getState().setProfile(profileWith());

    
    useProfileStore.getState().patchPuzzleMixStrategy('ROUND_ROBIN');

    
    expect(useProfileStore.getState().profile).toMatchObject({
      puzzleMixStrategy: 'ROUND_ROBIN',
      trainingRating: 1500,
      boardSettings: { boardTheme: 1, pieceSet: 1, flipBoard: false, showCoordinates: true },
    });
  });

  it('попытка дрилла обновляет статистику вида и не трогает соседей', () => {
    
    useProfileStore.getState().setProfile(profileWith());

    
    useProfileStore.getState().patchDrillStats('INTUITION', {
      attempted: 6,
      correct: 4,
      percentCorrect: 67,
    });

    
    expect(useProfileStore.getState().profile?.drills).toEqual([
      { kind: 'INTUITION', attempted: 6, correct: 4, percentCorrect: 67 },
    ]);
  });

  it('попытка пазла обновляет puzzle-рейтинг и считает партию', () => {
    
    useProfileStore
      .getState()
      .setProfile(
        profileWith({ puzzles: { rating: 1500, ratingDeviation: 350, games: 3, tags: [] } }),
      );

    
    useProfileStore.getState().patchPuzzleRating(1512);

    
    expect(useProfileStore.getState().profile).toMatchObject({
      puzzles: { rating: 1512, ratingDeviation: 350, games: 4 },
      trainingRating: 1500,
    });
  });

  it('попытка пазла правит рейтинг своей категории, не создавая строк', () => {
    
    useProfileStore.getState().setProfile(
      profileWith({
        puzzles: {
          rating: 1500,
          ratingDeviation: 350,
          games: 3,
          tags: [
            {
              kind: 'theme',
              tag: 'mateIn1',
              rating: 1470,
              deviation: 74,
              volatility: 0.06,
              games: 21,
            },
            {
              kind: 'theme',
              tag: 'fork',
              rating: 1405,
              deviation: 157,
              volatility: 0.06,
              games: 5,
            },
          ],
        },
      }),
    );

    
    useProfileStore.getState().patchPuzzleTagRating('theme', 'mateIn1', 1482);

    
    expect(useProfileStore.getState().profile?.puzzles.tags).toEqual([
      { kind: 'theme', tag: 'mateIn1', rating: 1482, deviation: 74, volatility: 0.06, games: 21 },
      { kind: 'theme', tag: 'fork', rating: 1405, deviation: 157, volatility: 0.06, games: 5 },
    ]);
  });

  it('рейтинг неизвестной категории ничего не создаёт', () => {
    
    useProfileStore.getState().setProfile(
      profileWith({
        puzzles: {
          rating: 1500,
          ratingDeviation: 350,
          games: 3,
          tags: [
            {
              kind: 'theme',
              tag: 'mateIn1',
              rating: 1470,
              deviation: 74,
              volatility: 0.06,
              games: 21,
            },
          ],
        },
      }),
    );

    
    useProfileStore.getState().patchPuzzleTagRating('theme', 'promotion', 1482);
    useProfileStore.getState().patchPuzzleTagRating(null, 'promotion', 1490);

    
    expect(useProfileStore.getState().profile?.puzzles.tags).toHaveLength(1);
    expect(useProfileStore.getState().profile?.puzzles.tags[0].rating).toBe(1470);
  });

  it('выбор тем заменяет только `trackedThemeIds`', () => {
    
    useProfileStore.getState().setProfile(profileWith({ trackedThemeIds: ['a-1'] }));

    
    useProfileStore.getState().patchTrackedThemes(['a-2', 'a-3']);

    
    expect(useProfileStore.getState().profile).toMatchObject({
      trackedThemeIds: ['a-2', 'a-3'],
      trainingRating: 1500,
    });
  });

  it('статус различает «ещё не знаем», «готово» и «не смогли узнать»', () => {
    
    useProfileStore.getState().setProfile(profileWith());
    expect(useProfileStore.getState().status).toBe('ready');

    
    useProfileStore.getState().clear();

    
    expect(useProfileStore.getState().status).toBe('loading');
  });

  it('ошибка загрузки профиля запоминается отдельно от пустого профиля', async () => {
    
    const get = vi.spyOn(profileApi, 'get').mockRejectedValue(new Error('500'));

    
    await useProfileStore.getState().loadProfile();

    
    expect(useProfileStore.getState().status).toBe('error');
    expect(useProfileStore.getState().profile).toBeNull();

    
    get.mockResolvedValue(profileWith());
    await useProfileStore.getState().loadProfile();

    
    expect(useProfileStore.getState().status).toBe('ready');
    expect(useProfileStore.getState().profile?.tier).toBe('LITE');
    get.mockRestore();
  });

  it('вид без статистики в снимке — строка добавляется с серверными числами', () => {
    
    useProfileStore.getState().setProfile(profileWith());

    
    useProfileStore.getState().patchDrillStats('GUESS', {
      attempted: 1,
      correct: 1,
      percentCorrect: 100,
    });

    
    expect(useProfileStore.getState().profile?.drills).toEqual([
      { kind: 'INTUITION', attempted: 4, correct: 3, percentCorrect: 75 },
      { kind: 'GUESS', attempted: 1, correct: 1, percentCorrect: 100 },
    ]);
  });

  it('если статистики в снимке не было, вид создаётся с нуля', () => {
    
    useProfileStore.getState().setProfile(profileWith({ drills: undefined }));

    
    useProfileStore.getState().patchDrillStats('EVAL', {
      attempted: 2,
      correct: 1,
      percentCorrect: 50,
    });

    
    expect(useProfileStore.getState().profile?.drills).toEqual([
      { kind: 'EVAL', attempted: 2, correct: 1, percentCorrect: 50 },
    ]);
  });
});
