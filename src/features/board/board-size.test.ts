import { describe, expect, it } from 'vitest';
import {
  BOARD_SIZE_MAX_PX,
  BOARD_SIZE_MIN_PX,
  clampBoardSize,
  readStoredBoardSize,
  sanitizeBoardSize,
  useBoardSizeStore,
} from './board-size';



describe('Размер доски: шкала и значение из хранилища', () => {
  it('без сохранённого значения доска стоит по раскладке', () => {
    expect(sanitizeBoardSize(undefined)).toBeNull();
    
    expect(readStoredBoardSize()).toBeNull();
  });

  it('мусор в хранилище — размер раскладки, а не сломанный стиль', () => {
    
    for (const raw of ['700', Number.NaN, Number.POSITIVE_INFINITY, null, {}, [700]]) {
      expect(sanitizeBoardSize(raw)).toBeNull();
    }
  });

  it('значение вне шкалы прижимается к её границе, дробное — округляется', () => {
    expect(sanitizeBoardSize(10)).toBe(BOARD_SIZE_MIN_PX);
    expect(sanitizeBoardSize(5000)).toBe(BOARD_SIZE_MAX_PX);
    expect(sanitizeBoardSize(700.4)).toBe(700);
  });

  it('границы шкалы держит и сама запись', () => {
    
    useBoardSizeStore.getState().setSize(10);
    expect(useBoardSizeStore.getState().size).toBe(BOARD_SIZE_MIN_PX);
    useBoardSizeStore.getState().setSize(9000);
    expect(useBoardSizeStore.getState().size).toBe(BOARD_SIZE_MAX_PX);

    
    useBoardSizeStore.getState().setSize(null);
    expect(useBoardSizeStore.getState().size).toBeNull();
    expect(clampBoardSize(700.6)).toBe(701);
  });
});
