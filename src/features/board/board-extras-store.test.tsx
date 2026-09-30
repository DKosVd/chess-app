import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BOARD_EXTRAS_KEY,
  readStoredBoardExtras,
  sanitizeBoardExtras,
  useBoardExtrasStore,
  writeStoredBoardExtras,
} from './board-extras-store';



describe('Настройки доски на устройстве', () => {
  beforeEach(() => {
    localStorage.clear();
    useBoardExtrasStore.setState({ drawing: true, annotations: true });
  });

  it('умолчание продукта — всё включено: доска умеет рисовать и показывает значки', () => {
    
    expect(readStoredBoardExtras()).toEqual({ drawing: true, annotations: true });
  });

  it('мусор в хранилище читается как умолчание, а не выключает доску', () => {
    
    expect(sanitizeBoardExtras('{не json')).toEqual({ drawing: true, annotations: true });
    expect(sanitizeBoardExtras('null')).toEqual({ drawing: true, annotations: true });
    expect(sanitizeBoardExtras('{"drawing":"нет"}')).toEqual({
      drawing: true,
      annotations: true,
    });
    
    expect(sanitizeBoardExtras('{"annotations":false}')).toEqual({
      drawing: true,
      annotations: false,
    });
  });

  it('выключенное рисование и значки записываются, а возврат к умолчанию стирает запись', () => {
    
    writeStoredBoardExtras({ drawing: false, annotations: true });

    
    expect(localStorage.getItem(BOARD_EXTRAS_KEY)).toBe('{"drawing":false,"annotations":true}');
    expect(readStoredBoardExtras()).toEqual({ drawing: false, annotations: true });

    
    writeStoredBoardExtras({ drawing: true, annotations: true });

    
    expect(localStorage.getItem(BOARD_EXTRAS_KEY)).toBeNull();
  });

  it('переключатели пишут только своё поле и зовут остальных подписчиков', () => {
    
    const seen: boolean[] = [];
    const unsubscribe = useBoardExtrasStore.subscribe((state) => seen.push(state.drawing));

    
    useBoardExtrasStore.getState().setDrawing(false);

    
    expect(useBoardExtrasStore.getState().drawing).toBe(false);
    expect(useBoardExtrasStore.getState().annotations).toBe(true);
    expect(seen).toEqual([false]);

    
    useBoardExtrasStore.getState().setAnnotations(false);

    
    expect(localStorage.getItem(BOARD_EXTRAS_KEY)).toBe('{"drawing":false,"annotations":false}');
    unsubscribe();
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
      
      expect(() => writeStoredBoardExtras({ drawing: false, annotations: false })).not.toThrow();
      expect(readStoredBoardExtras()).toEqual({ drawing: true, annotations: true });
      useBoardExtrasStore.getState().setDrawing(false);
      expect(useBoardExtrasStore.getState().drawing).toBe(false);
    } finally {
      if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
      vi.restoreAllMocks();
    }
  });
});
