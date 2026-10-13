import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  PUZZLE_AUTO_NEXT_KEY,
  readStoredPuzzleAutoNext,
  sanitizePuzzleAutoNext,
  usePuzzleAutoNextStore,
  writeStoredPuzzleAutoNext,
} from '@/features/puzzles/hooks/puzzle-auto-next-store';



describe('Пазлы: автопереход на устройстве', () => {
  beforeEach(() => {
    localStorage.clear();
    usePuzzleAutoNextStore.setState({ autoNext: false });
  });

  it('умолчание продукта — выключено: прогон не меняет поведение за человека', () => {
    
    expect(readStoredPuzzleAutoNext()).toBe(false);
    expect(usePuzzleAutoNextStore.getState().autoNext).toBe(false);
  });

  it('включаем только по точному `true`: мусор и чужие значения читаются как выключено', () => {
    
    expect(sanitizePuzzleAutoNext('true')).toBe(true);
    expect(sanitizePuzzleAutoNext('{"autoNext":true}')).toBe(false);
    expect(sanitizePuzzleAutoNext('false')).toBe(false);
    expect(sanitizePuzzleAutoNext('1')).toBe(false);
    expect(sanitizePuzzleAutoNext(null)).toBe(false);
  });

  it('включение записывается, а возврат к умолчанию стирает запись', () => {
    
    writeStoredPuzzleAutoNext(true);

    
    expect(localStorage.getItem(PUZZLE_AUTO_NEXT_KEY)).toBe('true');
    expect(readStoredPuzzleAutoNext()).toBe(true);

    
    writeStoredPuzzleAutoNext(false);

    
    expect(localStorage.getItem(PUZZLE_AUTO_NEXT_KEY)).toBeNull();
  });

  it('переключатель пишет и в стор, и в хранилище', () => {
    
    const seen: boolean[] = [];
    const unsubscribe = usePuzzleAutoNextStore.subscribe((state) => seen.push(state.autoNext));

    
    usePuzzleAutoNextStore.getState().setAutoNext(true);

    
    expect(seen).toEqual([true]);
    expect(localStorage.getItem(PUZZLE_AUTO_NEXT_KEY)).toBe('true');
    unsubscribe();
  });

  it('другая вкладка меняет настройку — и она приезжает в стор', () => {
    
    localStorage.setItem(PUZZLE_AUTO_NEXT_KEY, 'true');

    
    window.dispatchEvent(new StorageEvent('storage', { key: PUZZLE_AUTO_NEXT_KEY }));

    
    expect(usePuzzleAutoNextStore.getState().autoNext).toBe(true);
  });

  it('недоступное хранилище не роняет настройку: значение остаётся в памяти сессии', () => {
    
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get: () => {
        throw new Error('storage disabled');
      },
    });

    try {
      
      expect(() => writeStoredPuzzleAutoNext(true)).not.toThrow();
      expect(readStoredPuzzleAutoNext()).toBe(false);
      usePuzzleAutoNextStore.getState().setAutoNext(true);
      expect(usePuzzleAutoNextStore.getState().autoNext).toBe(true);
    } finally {
      if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
      vi.restoreAllMocks();
    }
  });
});
