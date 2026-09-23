import { beforeEach, describe, expect, it } from 'vitest';
import { FIGHT_MAX_PLIES } from './constants';
import {
  defeatedCount,
  emptyProgress,
  emptyRecord,
  isDefeated,
  isLadderComplete,
  isUnlocked,
  nextRecord,
  readStoredProgress,
  recordOf,
  sanitizeProgress,
  usePlaygroundStore,
  writeStoredProgress,
  type PlaygroundProgress,
} from './progress-store';


function withWins(wins: Record<string, number>): PlaygroundProgress {
  const progress = emptyProgress();
  for (const [bossId, count] of Object.entries(wins)) {
    progress.records[bossId as keyof typeof progress.records] = {
      wins: count,
      losses: 0,
      draws: 0,
      undoneWin: false,
      defeatedAt: '2026-09-23T10:00:00.000Z',
    };
  }
  return progress;
}

describe('Прогресс: счёт по боссам', () => {
  it('без записи счёт нулевой, а не пустое место в разметке', () => {
    
    expect(recordOf(emptyProgress(), 'gosha-gambit')).toEqual({
      wins: 0,
      losses: 0,
      draws: 0,
      undoneWin: false,
      defeatedAt: null,
    });
    expect(isDefeated(emptyProgress(), 'gosha-gambit')).toBe(false);
  });
});

describe('Прогресс: лестница', () => {
  it('открыт только первый босс, пока не повержен предыдущий', () => {
    
    expect(isUnlocked(emptyProgress(), 0)).toBe(true);
    expect(isUnlocked(emptyProgress(), 1)).toBe(false);
    expect(defeatedCount(emptyProgress())).toBe(0);
  });

  it('победа открывает следующего, и только по порядку', () => {
    
    const afterFirst = withWins({ 'gosha-gambit': 1 });

    
    expect(defeatedCount(afterFirst)).toBe(1);
    expect(isUnlocked(afterFirst, 1)).toBe(true);
    expect(isUnlocked(afterFirst, 2)).toBe(false);
  });

  it('победа «через голову» следующего не открывает: лестница последовательная', () => {
    
    const gap = withWins({ 'gosha-gambit': 1, 'uncle-pat': 1 });

    
    expect(defeatedCount(gap)).toBe(1);
    expect(isUnlocked(gap, 2)).toBe(false);
  });

  it('лестница считается пройденной только целиком', () => {
    
    const almost = withWins({
      'gosha-gambit': 1,
      'baba-zina': 1,
      'uncle-pat': 1,
      'larisa-rook': 1,
      'knight-in-vacuum': 1,
      'porcelain-queen': 1,
      'maestro-mate': 1,
      'endgame-edik': 1,
    });
    const full = withWins({
      'gosha-gambit': 1,
      'baba-zina': 1,
      'uncle-pat': 1,
      'larisa-rook': 1,
      'knight-in-vacuum': 1,
      'porcelain-queen': 1,
      'maestro-mate': 1,
      'endgame-edik': 1,
      'cyclop-22': 1,
    });

    
    expect(defeatedCount(almost)).toBe(8);
    expect(isUnlocked(almost, 8)).toBe(true);
    expect(isLadderComplete(almost)).toBe(false);
    expect(isLadderComplete(full)).toBe(true);
  });
});

describe('Прогресс: чтение из хранилища', () => {
  it('мусор вместо прогресса читается как пустой прогресс', () => {
    
    expect(sanitizeProgress(null)).toEqual(emptyProgress());
    expect(sanitizeProgress('nope')).toEqual(emptyProgress());
    expect(sanitizeProgress({ records: 'nope', fight: 42 })).toEqual(emptyProgress());
  });

  it('неизвестные боссы выбрасываются, счёт становится целым и неотрицательным', () => {
    
    const progress = sanitizeProgress({
      records: {
        'gosha-gambit': { wins: 2.7, losses: -5, draws: 'три', undoneWin: 'да', defeatedAt: 'x' },
        'boss-from-extension': { wins: 99 },
      },
    });

    
    expect(Object.keys(progress.records)).toEqual(['gosha-gambit']);
    expect(progress.records['gosha-gambit']).toMatchObject({
      wins: 2,
      losses: 0,
      draws: 0,
      undoneWin: false,
    });
  });

  it('пустой счёт без даты не храним: карточка и так показывает нули', () => {
    
    const progress = sanitizeProgress({ records: { 'gosha-gambit': { wins: 0, losses: 0 } } });

    
    expect(progress.records['gosha-gambit']).toBeUndefined();
  });

  it('счёт, который вообще не объект, читается как нули и не хранится', () => {
    
    const progress = sanitizeProgress({ records: { 'gosha-gambit': 'победа была' } });

    
    expect(progress.records['gosha-gambit']).toBeUndefined();
    expect(progress.fight).toBeNull();
  });

  it('бой без списка ходов восстанавливаем на старте партии', () => {
    
    const progress = sanitizeProgress({ fight: { bossId: 'gosha-gambit', side: 'w' } });

    
    expect(progress.fight).toEqual({ bossId: 'gosha-gambit', side: 'w', moves: [], undone: false });
  });

  it('незаконченный бой: босс из ростера, сторона `w`/`b`, ходы — строки', () => {
    
    const progress = sanitizeProgress({
      fight: {
        bossId: 'cyclop-22',
        side: 'b',
        moves: ['e2e4', 42, null, ...Array.from({ length: FIGHT_MAX_PLIES + 10 }, () => 'g1f3')],
        undone: 'yes',
      },
    });

    
    expect(progress.fight?.bossId).toBe('cyclop-22');
    expect(progress.fight?.side).toBe('b');
    expect(progress.fight?.moves[0]).toBe('e2e4');
    expect(progress.fight?.moves.length).toBe(FIGHT_MAX_PLIES);
    expect(progress.fight?.undone).toBe(false);
  });

  it('бой без босса из ростера или без стороны не восстанавливаем', () => {
    
    expect(sanitizeProgress({ fight: { bossId: 'nope', side: 'w', moves: [] } }).fight).toBeNull();
    expect(
      sanitizeProgress({ fight: { bossId: 'cyclop-22', side: 'x', moves: [] } }).fight,
    ).toBeNull();
  });
});

describe('Прогресс: счёт после боя', () => {
  it('победа, поражение и ничья копятся каждое в свою графу', () => {
    
    expect(
      nextRecord(emptyRecord(), { kind: 'win', reason: 'resign' }, false, '2026-09-23'),
    ).toMatchObject({
      wins: 1,
      losses: 0,
      draws: 0,
      defeatedAt: '2026-09-23',
    });
    expect(
      nextRecord(emptyRecord(), { kind: 'loss', reason: 'checkmate' }, false, '2026-09-23'),
    ).toMatchObject({
      wins: 0,
      losses: 1,
      draws: 0,
      defeatedAt: null,
    });
    expect(
      nextRecord(emptyRecord(), { kind: 'draw', reason: 'stalemate' }, false, '2026-09-23'),
    ).toMatchObject({
      draws: 1,
      defeatedAt: null,
    });
  });

  it('дата первой победы не переписывается, а пометка хода назад накапливается', () => {
    
    const first = nextRecord(emptyRecord(), { kind: 'win', reason: 'resign' }, true, '2026-09-23');

    
    const second = nextRecord(first, { kind: 'win', reason: 'checkmate' }, false, '2026-09-24');

    
    expect(second).toMatchObject({ wins: 2, defeatedAt: '2026-09-23', undoneWin: true });
  });
});

describe('Прогресс: без хранилища', () => {
  it('вне браузера прогресса нет и записывать некуда — без исключений', () => {
    
    expect(readStoredProgress()).toEqual(emptyProgress());
    expect(() => writeStoredProgress(emptyProgress())).not.toThrow();
  });
});

describe('Прогресс: запись исходов', () => {
  beforeEach(() => {
    usePlaygroundStore.getState().reset();
  });

  it('победа открывает следующего и запоминает дату первой победы', () => {
    
    usePlaygroundStore
      .getState()
      .recordFight('gosha-gambit', { kind: 'win', reason: 'checkmate' }, false, '2026-09-23');

    
    const { progress } = usePlaygroundStore.getState();
    expect(progress.records['gosha-gambit']?.wins).toBe(1);
    expect(progress.records['gosha-gambit']?.defeatedAt).toBe('2026-09-23');
    expect(isUnlocked(progress, 1)).toBe(true);
  });

  it('вторая победа дату не переписывает, а поражения и ничьи копятся отдельно', () => {
    
    const store = usePlaygroundStore.getState();
    store.recordFight('gosha-gambit', { kind: 'win', reason: 'checkmate' }, false, '2026-09-23');
    usePlaygroundStore
      .getState()
      .recordFight('gosha-gambit', { kind: 'draw', reason: 'stalemate' }, false, '2026-09-24');
    usePlaygroundStore
      .getState()
      .recordFight('gosha-gambit', { kind: 'loss', reason: 'checkmate' }, false, '2026-09-25');
    usePlaygroundStore
      .getState()
      .recordFight('gosha-gambit', { kind: 'win', reason: 'resign' }, false, '2026-09-26');

    
    const record = usePlaygroundStore.getState().progress.records['gosha-gambit'];
    expect(record).toMatchObject({ wins: 2, draws: 1, losses: 1, defeatedAt: '2026-09-23' });
  });

  it('победа с ходом назад помечается и остаётся помеченной', () => {
    
    const store = usePlaygroundStore.getState();
    store.recordFight('gosha-gambit', { kind: 'win', reason: 'resign' }, true, '2026-09-23');
    usePlaygroundStore
      .getState()
      .recordFight('gosha-gambit', { kind: 'win', reason: 'resign' }, false, '2026-09-24');

    
    expect(usePlaygroundStore.getState().progress.records['gosha-gambit']?.undoneWin).toBe(true);
  });

  it('записанный исход закрывает незаконченный бой', () => {
    
    usePlaygroundStore.getState().setFight({
      bossId: 'gosha-gambit',
      side: 'w',
      moves: ['e2e4'],
      undone: false,
    });

    
    usePlaygroundStore
      .getState()
      .recordFight('gosha-gambit', { kind: 'win', reason: 'checkmate' }, false, '2026-09-23');

    
    expect(usePlaygroundStore.getState().progress.fight).toBeNull();
  });

  it('сброс возвращает пустую лестницу и убирает незаконченный бой', () => {
    
    const store = usePlaygroundStore.getState();
    store.recordFight('gosha-gambit', { kind: 'win', reason: 'checkmate' }, false, '2026-09-23');
    usePlaygroundStore
      .getState()
      .setFight({ bossId: 'gosha-gambit', side: 'b', moves: [], undone: true });

    
    usePlaygroundStore.getState().reset();

    
    expect(usePlaygroundStore.getState().progress).toEqual(emptyProgress());
    expect(defeatedCount(usePlaygroundStore.getState().progress)).toBe(0);
  });
});
