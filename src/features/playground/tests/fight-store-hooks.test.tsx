import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FIGHT_KEY } from '@/features/playground/constants';
import {
  readStoredFight,
  useUnfinishedFight,
  writeStoredFight,
} from '@/features/playground/hooks/fight-store';



const FIGHT = {
  bossId: 'b4000000-0000-4000-8000-000000000009',
  fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  side: 'w' as const,
  moves: ['e2e4', 'e7e5'],
  undone: false,
};

describe('Бой в хранилище устройства', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('запись и чтение сходятся', () => {
    
    writeStoredFight(FIGHT);

    
    expect(readStoredFight()).toEqual(FIGHT);
    expect(localStorage.getItem(FIGHT_KEY)).toContain('b4000000-0000-4000-8000-000000000009');
  });

  it('`null` стирает бой из хранилища', () => {
    
    writeStoredFight(FIGHT);

    
    writeStoredFight(null);

    
    expect(readStoredFight()).toBeNull();
    expect(localStorage.getItem(FIGHT_KEY)).toBeNull();
  });

  it('битая запись читается как «боя нет», а не падением', () => {
    
    localStorage.setItem(FIGHT_KEY, '{ это не json');

    
    expect(readStoredFight()).toBeNull();
  });

  it('недоступное хранилище (приватный режим) не роняет игру', () => {
    
    const failing = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    
    expect(() => writeStoredFight(FIGHT)).not.toThrow();
    failing.mockRestore();
  });
});

describe('Неоконченный бой: хук', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('кладёт бой в хранилище и отдаёт его новой сессии', () => {
    
    const first = renderHook(() => useUnfinishedFight());
    expect(first.result.current.fight).toBeNull();

    
    act(() => first.result.current.setFight(FIGHT));

    
    const second = renderHook(() => useUnfinishedFight());
    expect(second.result.current.fight).toEqual(FIGHT);
  });

  it('отказ от боя возвращает хук в пустое состояние', () => {
    
    const hook = renderHook(() => useUnfinishedFight());
    act(() => hook.result.current.setFight(FIGHT));

    
    act(() => hook.result.current.setFight(null));

    
    expect(hook.result.current.fight).toBeNull();
    expect(readStoredFight()).toBeNull();
  });
});
