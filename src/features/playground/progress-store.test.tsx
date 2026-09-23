import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PLAYGROUND_KEY } from './constants';
import {
  emptyProgress,
  isUnlocked,
  readStoredProgress,
  usePlaygroundProgress,
  writeStoredProgress,
} from './progress-store';



describe('Прогресс площадки: хук', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('отдаёт пустой прогресс и действия над ним', () => {
    
    const { result } = renderHook(() => usePlaygroundProgress());

    
    expect(result.current.progress).toEqual(emptyProgress());
    expect(typeof result.current.recordFight).toBe('function');
    expect(typeof result.current.setFight).toBe('function');
    expect(typeof result.current.reset).toBe('function');
  });

  it('победа сохраняется в localStorage и читается оттуда как новая сессия', () => {
    
    const first = renderHook(() => usePlaygroundProgress());

    
    act(() => {
      first.result.current.recordFight(
        'gosha-gambit',
        { kind: 'win', reason: 'checkmate' },
        false,
        '2026-09-23',
      );
    });

    
    expect(localStorage.getItem(PLAYGROUND_KEY)).toContain('gosha-gambit');

    
    const second = renderHook(() => usePlaygroundProgress());

    
    expect(second.result.current.progress.records['gosha-gambit']?.wins).toBe(1);
    expect(isUnlocked(second.result.current.progress, 1)).toBe(true);
  });

  it('незаконченный бой переживает перезагрузку, а сброс его убирает', () => {
    
    const first = renderHook(() => usePlaygroundProgress());
    act(() => {
      first.result.current.setFight({
        bossId: 'cyclop-22',
        side: 'w',
        moves: ['e2e4', 'e7e5'],
        undone: false,
      });
    });

    
    const second = renderHook(() => usePlaygroundProgress());

    
    expect(second.result.current.progress.fight).toEqual({
      bossId: 'cyclop-22',
      side: 'w',
      moves: ['e2e4', 'e7e5'],
      undone: false,
    });

    
    act(() => {
      second.result.current.reset();
    });

    
    expect(second.result.current.progress).toEqual(emptyProgress());
  });
});

describe('Прогресс площадки: хранилище устройства', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('битая запись читается как пустой прогресс, а не падением', () => {
    
    localStorage.setItem(PLAYGROUND_KEY, '{ это не json');

    
    expect(readStoredProgress()).toEqual(emptyProgress());
  });

  it('запись и чтение сходятся: прогресс выглядит тем же объектом', () => {
    
    const progress = {
      records: {
        'gosha-gambit': {
          wins: 1,
          losses: 2,
          draws: 0,
          undoneWin: true,
          defeatedAt: '2026-09-23T10:00:00.000Z',
        },
      },
      fight: null,
    } as const;

    
    writeStoredProgress(progress);

    
    expect(readStoredProgress()).toEqual(progress);
  });

  it('недоступное хранилище (приватный режим) не роняет игру', () => {
    
    const failing = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    
    expect(() => writeStoredProgress(emptyProgress())).not.toThrow();
    failing.mockRestore();
  });
});
