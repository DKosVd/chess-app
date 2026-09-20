import { beforeEach, describe, expect, it, vi } from 'vitest';
import { profileApi, type ProfileResponse } from '@/api/profile';
import { useProfileStore } from './profile-store';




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
    drills: [{ kind: 'INTUITION', rating: 1250, deviation: 350, volatility: 0.06, games: 4 }],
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
    useProfileStore.getState().patchDrillRating('QUIET', 1400);
    useProfileStore.getState().patchPuzzleRating(1520);
    useProfileStore.getState().patchTrackedThemes(['aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1']);

    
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

  it('попытка дрилла обновляет свою ось и считает игру', () => {
    
    useProfileStore.getState().setProfile(profileWith());

    
    useProfileStore.getState().patchDrillRating('INTUITION', 1262);

    
    expect(useProfileStore.getState().profile?.drills).toEqual([
      { kind: 'INTUITION', rating: 1262, deviation: 350, volatility: 0.06, games: 5 },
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

  it('новая ось появляется со стартовыми параметрами Glicko', () => {
    
    useProfileStore.getState().setProfile(profileWith());

    
    useProfileStore.getState().patchDrillRating('GUESS', 1310);

    
    expect(useProfileStore.getState().profile?.drills).toEqual([
      { kind: 'INTUITION', rating: 1250, deviation: 350, volatility: 0.06, games: 4 },
      { kind: 'GUESS', rating: 1310, deviation: 350, volatility: 0.06, games: 1 },
    ]);
  });

  it('если осей в снимке не было, они создаются с нуля', () => {
    
    useProfileStore.getState().setProfile(profileWith({ drills: undefined }));

    
    useProfileStore.getState().patchDrillRating('EVAL', 1400);

    
    expect(useProfileStore.getState().profile?.drills).toEqual([
      { kind: 'EVAL', rating: 1400, deviation: 350, volatility: 0.06, games: 1 },
    ]);
  });
});
