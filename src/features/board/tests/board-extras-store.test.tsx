import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BOARD_EXTRAS_KEY,
  readStoredBoardExtras,
  sanitizeBoardExtras,
  useBoardExtrasStore,
  writeStoredBoardExtras,
} from '@/features/board/hooks/board-extras-store';



describe('Настройки доски на устройстве', () => {
  beforeEach(() => {
    localStorage.clear();
    useBoardExtrasStore.setState({
      drawing: true,
      annotations: true,
      notation: 'short',
      listView: 'table',
    });
  });

  it('умолчание продукта — всё включено: доска умеет рисовать и показывает значки', () => {
    
    expect(readStoredBoardExtras()).toEqual({
      drawing: true,
      annotations: true,
      notation: 'short',
      listView: 'table',
    });
  });

  it('мусор в хранилище читается как умолчание, а не выключает доску', () => {
    
    expect(sanitizeBoardExtras('{не json')).toEqual({
      drawing: true,
      annotations: true,
      notation: 'short',
      listView: 'table',
    });
    expect(sanitizeBoardExtras('null')).toEqual({
      drawing: true,
      annotations: true,
      notation: 'short',
      listView: 'table',
    });
    expect(sanitizeBoardExtras('{"drawing":"нет"}')).toEqual({
      drawing: true,
      annotations: true,
      notation: 'short',
      listView: 'table',
    });
    
    expect(sanitizeBoardExtras('{"annotations":false}')).toEqual({
      drawing: true,
      annotations: false,
      notation: 'short',
      listView: 'table',
    });
    
    expect(sanitizeBoardExtras('{"notation":"long"}')).toMatchObject({ notation: 'long' });
    expect(sanitizeBoardExtras('{"notation":"монеты"}')).toMatchObject({ notation: 'short' });
  });

  it('выключенное рисование и значки записываются, а возврат к умолчанию стирает запись', () => {
    
    writeStoredBoardExtras({
      drawing: false,
      annotations: true,
      notation: 'short',
      listView: 'table',
    });

    
    expect(localStorage.getItem(BOARD_EXTRAS_KEY)).toBe('{"drawing":false}');
    expect(readStoredBoardExtras()).toEqual({
      drawing: false,
      annotations: true,
      notation: 'short',
      listView: 'table',
    });

    
    writeStoredBoardExtras({
      drawing: true,
      annotations: true,
      notation: 'short',
      listView: 'table',
    });

    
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

  it('выбор полной записи хода живёт в том же хранилище и не трогает другие настройки', () => {
    
    useBoardExtrasStore.getState().setNotation('long');

    
    expect(useBoardExtrasStore.getState()).toMatchObject({ notation: 'long', drawing: true });
    expect(localStorage.getItem(BOARD_EXTRAS_KEY)).toBe('{"notation":"long"}');
    expect(readStoredBoardExtras()).toMatchObject({ notation: 'long' });

    
    useBoardExtrasStore.getState().setNotation('short');

    
    expect(localStorage.getItem(BOARD_EXTRAS_KEY)).toBeNull();
  });

  it('выбор вида списка живёт в том же хранилище и не трогает другие настройки', () => {
    
    expect(readStoredBoardExtras()).toMatchObject({ listView: 'table' });
    
    expect(sanitizeBoardExtras('{"listView":"монеты"}')).toMatchObject({ listView: 'table' });

    
    useBoardExtrasStore.getState().setListView('inline');

    
    expect(useBoardExtrasStore.getState()).toMatchObject({ listView: 'inline', drawing: true });
    expect(localStorage.getItem(BOARD_EXTRAS_KEY)).toBe('{"listView":"inline"}');
    expect(readStoredBoardExtras()).toMatchObject({ listView: 'inline' });

    
    useBoardExtrasStore.getState().setListView('table');

    
    expect(localStorage.getItem(BOARD_EXTRAS_KEY)).toBeNull();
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
      
      expect(() =>
        writeStoredBoardExtras({
          drawing: false,
          annotations: false,
          notation: 'long',
          listView: 'inline',
        }),
      ).not.toThrow();
      expect(readStoredBoardExtras()).toEqual({
        drawing: true,
        annotations: true,
        notation: 'short',
        listView: 'table',
      });
      useBoardExtrasStore.getState().setDrawing(false);
      expect(useBoardExtrasStore.getState().drawing).toBe(false);
    } finally {
      if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
      vi.restoreAllMocks();
    }
  });
});
